import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../plugins/db.js';
import { requireAdminAuth, AuthenticatedRequest } from '../middleware/authGuard.js';
import { evaluateArticleSeo, SeoRuleDefinition, DEFAULT_SEO_RULES } from '../utils/seoScoringEngine.js';
import { buildArticleCanonicalUrl } from '../utils/articleUtils.js';
import { normalizeSitePath, rebuildLinkGraph } from '../utils/linkGraphSync.js';
import { generateArticleJsonLd, validateJsonLd } from '../utils/schemaGenerator.js';

export async function cmsSeoRoutes(server: FastifyInstance): Promise<void> {
  // 1. GET /api/v1/admin/seo/rules - List all active SEO rules
  server.get('/api/v1/admin/seo/rules', { preHandler: [requireAdminAuth] }, async (_request, reply) => {
    const rules = await prisma.seoRule.findMany({
      where: { enabled: true },
      orderBy: [{ category: 'asc' }, { weight: 'desc' }]
    });
    return reply.send({ success: true, data: rules });
  });

  // Keep rule labels/descriptions in the DB aligned with the engine (no admin UI edits them).
  (async () => {
    try {
      for (const r of DEFAULT_SEO_RULES) {
        await prisma.seoRule.updateMany({
          where: { id: r.id },
          data: { name: r.name, description: r.description, recommendationTemplate: r.recommendationTemplate }
        });
      }
    } catch (err) {
      server.log.warn(err, '[cmsSeo] rule label sync skipped');
    }
  })();

  const auditInclude = {
    results: {
      include: { rule: true },
      orderBy: [{ scoreEarned: 'asc' as const }, { maxScore: 'desc' as const }]
    }
  };

  /**
   * Facts only the server knows (other articles, commercial pages, link table, translations).
   * Shared by the persisted audit and the editor's live audit so both give the same verdicts.
   */
  async function loadSeoContext(article: {
    id: string;
    language: string;
    translationGroupId: string | null;
    keywords: Array<{ targetType: string; keyword: { normalizedKeyword: string } }>;
  }) {
    const primaryKw = article.keywords.find((k) => k.targetType === 'PRIMARY')?.keyword.normalizedKeyword;
    let otherArticlesWithSameKeyword: Array<{ id: string; title: string; slug: string; status: string }> = [];
    let conflictingCommercialPages: Array<{ urlPath: string; title: string }> = [];
    if (primaryKw) {
      const collisions = await prisma.articleKeyword.findMany({
        where: {
          keyword: { normalizedKeyword: primaryKw, language: article.language },
          targetType: 'PRIMARY',
          articleId: { not: article.id },
          article: { deletedAt: null }
        },
        include: { article: { select: { id: true, title: true, slug: true, status: true } } }
      });
      otherArticlesWithSameKeyword = collisions.map((c) => c.article);
      conflictingCommercialPages = await prisma.sitePage.findMany({
        where: { language: article.language, primaryKeyword: { equals: primaryKw, mode: 'insensitive' }, articleId: null },
        select: { urlPath: true, title: true }
      });
    }
    const siblings = await prisma.article.findMany({
      where: { language: article.language, deletedAt: null, id: { not: article.id } },
      select: { title: true, seoTitle: true, metaDescription: true, slug: true }
    });
    const hasTranslationSibling = article.translationGroupId
      ? (await prisma.article.count({
          where: { translationGroupId: article.translationGroupId, id: { not: article.id }, deletedAt: null }
        })) > 0
      : false;
    return { otherArticlesWithSameKeyword, conflictingCommercialPages, siblings, hasTranslationSibling };
  }

  /** Runs the 27-rule audit on one article and persists it. Returns null when the article does not exist. */
  async function auditArticle(articleId: string) {
    const article = await prisma.article.findUnique({
      where: { id: articleId },
      include: {
        category: true,
        featuredImage: { select: { id: true, altText: true } },
        keywords: { include: { keyword: true } },
        media: { include: { media: true } },
        outgoingLinks: {
          include: {
            targetPage: { select: { id: true, urlPath: true, title: true, siloPath: true } }
          }
        }
      }
    });
    if (!article) return null;

    const dbRules = await prisma.seoRule.findMany({ where: { enabled: true } });
    const ruleDefs: SeoRuleDefinition[] = dbRules.map((r) => ({
      id: r.id,
      name: r.name,
      category: r.category,
      description: r.description,
      severity: r.severity as any,
      weight: r.weight,
      isAdvisory: r.isAdvisory,
      recommendationTemplate: r.recommendationTemplate
    }));

    const ctx = await loadSeoContext(article);
    const norm = (v?: string | null) => (v || '').trim().toLowerCase().replace(/\s+/g, ' ');
    const myTitle = norm(article.seoTitle || article.title);
    const myDesc = norm(article.metaDescription);
    const duplicateTitleWith = myTitle
      ? ctx.siblings.filter((o) => norm(o.seoTitle || o.title) === myTitle).map((o) => ({ title: o.title, slug: o.slug }))
      : [];
    const duplicateDescriptionWith = myDesc
      ? ctx.siblings.filter((o) => norm(o.metaDescription) === myDesc).map((o) => ({ title: o.title, slug: o.slug }))
      : [];
    const { otherArticlesWithSameKeyword, conflictingCommercialPages, hasTranslationSibling } = ctx;

    const evaluation = evaluateArticleSeo(
      {
        id: article.id,
        title: article.title,
        slug: article.slug,
        excerpt: article.excerpt,
        contentHtml: article.contentHtml,
        contentJson: article.contentJson,
        wordCount: article.wordCount,
        seoTitle: article.seoTitle,
        metaDescription: article.metaDescription,
        canonicalUrl: article.canonicalUrl,
        robotsDirective: article.robotsDirective,
        language: article.language,
        category: article.category,
        keywords: article.keywords.map((k) => ({
          targetType: k.targetType,
          keyword: {
            id: k.keyword.id,
            keywordText: k.keyword.keywordText,
            normalizedKeyword: k.keyword.normalizedKeyword,
            language: k.keyword.language
          }
        })),
        media: article.media.map((m) => ({
          usageRole: m.usageRole,
          media: {
            id: m.media.id,
            altText: m.altTextOverride || m.media.altText,
            webpUrl: m.media.webpUrl,
            publicUrl: m.media.publicUrl
          }
        })),
        internalLinks: article.outgoingLinks.map((l) => ({
          id: l.id,
          targetPageId: l.targetPageId,
          anchorText: l.anchorText,
          targetPage: l.targetPage
        })),
        translationGroupId: article.translationGroupId,
        hasTranslationSibling,
        otherArticlesWithSameKeyword,
        conflictingCommercialPages,
        featuredImageId: article.featuredImageId,
        featuredImageAlt: article.featuredImage?.altText ?? null,
        selfCanonicalUrl: buildArticleCanonicalUrl(article.slug, article.language),
        duplicateTitleWith,
        duplicateDescriptionWith
      },
      ruleDefs.length > 0 ? ruleDefs : undefined
    );

    return prisma.$transaction(async (tx) => {
      await tx.article.update({
        where: { id: article.id },
        // Scores are not an edit: keep updatedAt so staleness compares against real content changes.
        data: { technicalSeoScore: evaluation.technicalScore, editorialQualityScore: evaluation.editorialScore, updatedAt: article.updatedAt }
      });
      return tx.seoAudit.create({
        data: {
          articleId: article.id,
          technicalScore: evaluation.technicalScore,
          editorialScore: evaluation.editorialScore,
          passedRulesCount: evaluation.passedRulesCount,
          failedRulesCount: evaluation.failedRulesCount,
          advisoryCount: evaluation.advisoryCount,
          categoryScoresJson: evaluation.categoryScoresJson as any,
          results: {
            create: evaluation.results.map((r) => ({
              ruleId: r.ruleId,
              passed: r.passed,
              isAdvisory: r.isAdvisory,
              scoreEarned: r.scoreEarned,
              maxScore: r.maxScore,
              findingDetails: r.findingDetails,
              recommendation: r.recommendation
            }))
          }
        },
        include: auditInclude
      });
    });
  }

  // 2. POST /api/v1/admin/articles/:id/seo-audit - Execute deterministic SEO audit
  server.post('/api/v1/admin/articles/:id/seo-audit', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const paramParsed = z.object({ id: z.string().uuid() }).safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID', message: 'Article ID must be a UUID.' } });
    }
    const savedAudit = await auditArticle(paramParsed.data.id);
    if (!savedAudit) {
      return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Article introuvable.' } });
    }
    return reply.send({ success: true, data: savedAudit });
  });

  // GET /api/v1/admin/articles/:id/seo-context - server-side facts for the editor's live audit
  server.get('/api/v1/admin/articles/:id/seo-context', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const paramParsed = z.object({ id: z.string().uuid() }).safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    }
    const article = await prisma.article.findUnique({
      where: { id: paramParsed.data.id },
      include: {
        category: true,
        keywords: { include: { keyword: true } },
        outgoingLinks: { include: { targetPage: { select: { id: true, urlPath: true, title: true, siloPath: true } } } }
      }
    });
    if (!article) {
      return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Article introuvable.' } });
    }
    const ctx = await loadSeoContext(article);
    return reply.send({
      success: true,
      data: {
        ...ctx,
        selfCanonicalUrl: buildArticleCanonicalUrl(article.slug, article.language),
        category: article.category
          ? { id: article.category.id, name: article.category.name, slug: article.category.slug, siloPath: article.category.siloPath }
          : null,
        internalLinks: article.outgoingLinks.map((l) => ({
          id: l.id,
          targetPageId: l.targetPageId,
          anchorText: l.anchorText,
          targetPage: l.targetPage
        }))
      }
    });
  });

  // GET /api/v1/admin/seo/overview - one row per active article with its latest audit summary
  server.get('/api/v1/admin/seo/overview', { preHandler: [requireAdminAuth] }, async (_request, reply) => {
    const articles = await prisma.article.findMany({
      where: { deletedAt: null },
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        title: true,
        slug: true,
        language: true,
        status: true,
        updatedAt: true,
        seoAudits: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: {
            id: true,
            createdAt: true,
            technicalScore: true,
            editorialScore: true,
            passedRulesCount: true,
            failedRulesCount: true,
            results: { where: { passed: false }, select: { ruleId: true, rule: { select: { severity: true } } } }
          }
        }
      }
    });
    const rows = articles.map((a) => {
      const last = a.seoAudits[0];
      const failing = last?.results || [];
      return {
        id: a.id,
        title: a.title,
        slug: a.slug,
        language: a.language,
        status: a.status,
        updatedAt: a.updatedAt,
        audit: last
          ? {
              id: last.id,
              createdAt: last.createdAt,
              technicalScore: last.technicalScore,
              editorialScore: last.editorialScore,
              overallScore: Math.round(last.technicalScore * 0.7 + (last.editorialScore ?? last.technicalScore) * 0.3),
              passedCount: last.passedRulesCount,
              failedCount: last.failedRulesCount,
              criticalCount: failing.filter((f) => f.rule?.severity === 'CRITICAL').length,
              // Content edited after the audit: the scores may be outdated.
              isStale: a.updatedAt.getTime() > last.createdAt.getTime()
            }
          : null
      };
    });
    return reply.send({ success: true, data: rows });
  });

  // POST /api/v1/admin/seo/audit-all - re-audit articles (all, or only outdated / never audited)
  server.post('/api/v1/admin/seo/audit-all', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const parsed = z.object({ scope: z.enum(['all', 'outdated']).default('outdated') }).safeParse(request.body || {});
    if (!parsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_BODY' } });
    }
    const articles = await prisma.article.findMany({
      where: { deletedAt: null },
      select: { id: true, updatedAt: true, seoAudits: { orderBy: { createdAt: 'desc' }, take: 1, select: { createdAt: true } } }
    });
    const targets = articles.filter(
      (a) => parsed.data.scope === 'all' || !a.seoAudits[0] || a.updatedAt.getTime() > a.seoAudits[0].createdAt.getTime()
    );
    let audited = 0;
    const failed: string[] = [];
    for (const a of targets) {
      try {
        if (await auditArticle(a.id)) audited++;
      } catch (err) {
        server.log.error(err, `[cmsSeo] audit failed for ${a.id}`);
        failed.push(a.id);
      }
    }
    return reply.send({ success: true, data: { audited, failed, total: targets.length } });
  });

  // 3. GET /api/v1/admin/articles/:id/seo-audit - Retrieve latest audit
  server.get('/api/v1/admin/articles/:id/seo-audit', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const paramParsed = z.object({ id: z.string().uuid() }).safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    }
    const articleId = paramParsed.data.id;

    const latestAudit = await prisma.seoAudit.findFirst({
      where: { articleId },
      orderBy: { createdAt: 'desc' },
      include: auditInclude
    });

    if (!latestAudit) {
      // Return 200 with null or trigger an audit dynamically
      return reply.send({ success: true, data: null });
    }

    return reply.send({ success: true, data: latestAudit });
  });

  // 4. GET /api/v1/admin/internal-links/graph
  // The graph is rebuilt from the published articles' bodies on every read, so it can never drift
  // from what is actually online. Static pages (services, legal…) are link targets only.
  server.get('/api/v1/admin/internal-links/graph', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const queryParsed = z.object({ language: z.enum(['fr', 'en']).optional() }).safeParse(request.query);
    if (!queryParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_QUERY' } });
    }
    const lang = queryParsed.data.language;

    const { brokenLinks } = await rebuildLinkGraph(prisma);

    const [pages, links] = await Promise.all([
      prisma.sitePage.findMany({
        where: lang ? { language: lang } : undefined,
        orderBy: [{ pageType: 'asc' }, { urlPath: 'asc' }],
        select: {
          id: true,
          urlPath: true,
          title: true,
          pageType: true,
          language: true,
          siloPath: true,
          primaryKeyword: true,
          articleId: true,
          isIndexable: true
        }
      }),
      prisma.internalLink.findMany({
        where: lang ? { sourcePage: { language: lang } } : undefined,
        orderBy: { createdAt: 'asc' },
        select: {
          id: true,
          sourcePageId: true,
          targetPageId: true,
          sourceArticleId: true,
          anchorText: true,
          anchorType: true,
          contextSnippet: true,
          isContextual: true,
          sourcePage: { select: { urlPath: true, title: true } },
          targetPage: { select: { urlPath: true, title: true, pageType: true } },
          sourceArticle: { select: { title: true } }
        }
      })
    ]);

    const inContextual = new Map<string, number>();
    const inCta = new Map<string, number>();
    const outContextual = new Map<string, number>();
    for (const l of links) {
      if (l.isContextual) {
        inContextual.set(l.targetPageId, (inContextual.get(l.targetPageId) || 0) + 1);
        outContextual.set(l.sourcePageId, (outContextual.get(l.sourcePageId) || 0) + 1);
      } else {
        inCta.set(l.targetPageId, (inCta.get(l.targetPageId) || 0) + 1);
      }
    }

    const MONEY = new Set(['CHILD_SILO', 'MOTHER_HUB', 'CONVERSION']);
    const pageRows = pages.map((p) => ({
      ...p,
      incoming: inContextual.get(p.id) || 0,
      incomingCta: inCta.get(p.id) || 0,
      outgoing: outContextual.get(p.id) || 0
    }));

    // Same exact anchor used for more than half of a page's (>= 3) contextual incoming links.
    const anchorAlerts: Array<{ targetPageId: string; targetTitle: string; targetPath: string; anchor: string; count: number; total: number }> = [];
    const byTarget = new Map<string, typeof links>();
    for (const l of links.filter((x) => x.isContextual)) {
      byTarget.set(l.targetPageId, [...(byTarget.get(l.targetPageId) || []), l]);
    }
    for (const [targetId, list] of byTarget) {
      if (list.length < 3) continue;
      const counts = new Map<string, number>();
      for (const l of list) counts.set(l.anchorText.toLowerCase(), (counts.get(l.anchorText.toLowerCase()) || 0) + 1);
      for (const [anchor, count] of counts) {
        if (count / list.length > 0.5) {
          anchorAlerts.push({
            targetPageId: targetId,
            targetTitle: list[0].targetPage.title,
            targetPath: list[0].targetPage.urlPath,
            anchor,
            count,
            total: list.length
          });
        }
      }
    }

    const articles = pageRows.filter((p) => p.articleId);
    const contextual = links.filter((l) => l.isContextual);
    const broken = lang ? brokenLinks.filter((b) => articles.some((a) => a.articleId === b.articleId)) : brokenLinks;
    const pageType = new Map(pageRows.map((p) => [p.id, p.pageType]));

    // Per-article linking score (0-100): 2+ linked pages 40, a business page 25, an incoming link 20, nothing to fix 15.
    const articleScores = articles.map((a) => {
      const out = contextual.filter((l) => l.sourcePageId === a.id);
      const targets = new Set(out.map((l) => l.targetPageId));
      const business = new Set(out.filter((l) => MONEY.has(pageType.get(l.targetPageId) || '')).map((l) => l.targetPageId));
      const toFix = broken.filter((b) => b.articleId === a.articleId).length;
      const generic = out.filter((l) => l.anchorType === 'GENERIC').length;
      const score =
        (targets.size >= 2 ? 40 : targets.size === 1 ? 20 : 0) +
        (business.size > 0 ? 25 : 0) +
        (a.incoming > 0 ? 20 : 0) +
        (toFix === 0 && generic === 0 ? 15 : 0);
      return {
        articleId: a.articleId as string,
        pageId: a.id,
        title: a.title,
        urlPath: a.urlPath,
        language: a.language,
        linkedPages: targets.size,
        businessPages: business.size,
        incoming: a.incoming,
        toFix,
        genericAnchors: generic,
        score
      };
    });

    return reply.send({
      success: true,
      data: {
        generatedAt: new Date().toISOString(),
        pages: pageRows,
        links: links.map((l) => ({
          id: l.id,
          sourceArticleId: l.sourceArticleId,
          sourceTitle: l.sourceArticle?.title || l.sourcePage.title,
          sourcePath: l.sourcePage.urlPath,
          targetPageId: l.targetPageId,
          targetTitle: l.targetPage.title,
          targetPath: l.targetPage.urlPath,
          targetType: l.targetPage.pageType,
          anchorText: l.anchorText,
          anchorType: l.anchorType,
          contextSnippet: l.contextSnippet,
          isContextual: l.isContextual
        })),
        brokenLinks: broken,
        anchorAlerts,
        articleScores,
        stats: {
          pages: pageRows.length,
          liveArticles: articles.length,
          contextualLinks: contextual.length,
          ctaLinks: links.length - contextual.length,
          articlesWithoutIncoming: articles.filter((a) => a.incoming === 0).length,
          articlesUnderLinked: articles.filter((a) => a.outgoing < 2).length,
          moneyPagesWithoutLinks: pageRows.filter((p) => MONEY.has(p.pageType) && p.incoming === 0).length,
          brokenLinks: broken.filter((b) => b.kind === 'NOT_FOUND').length,
          redirectedLinks: broken.filter((b) => b.kind === 'REDIRECT').length,
          avgOutgoingPerArticle: articles.length ? Math.round((contextual.length / articles.length) * 10) / 10 : 0,
          linkScore: articleScores.length ? Math.round(articleScores.reduce((n, x) => n + x.score, 0) / articleScores.length) : 0
        }
      }
    });
  });

  // 5. GET /api/v1/admin/internal-links/targets?articleId= - pages an article can link to, ranked for it
  server.get('/api/v1/admin/internal-links/targets', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const parsed = z.object({ articleId: z.string().uuid() }).safeParse(request.query);
    if (!parsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_QUERY' } });
    }
    const article = await prisma.article.findUnique({
      where: { id: parsed.data.articleId },
      select: {
        id: true,
        title: true,
        language: true,
        category: { select: { siloPath: true } },
        keywords: { select: { targetType: true, keyword: { select: { keywordText: true } } } }
      }
    });
    if (!article) {
      return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    }

    await rebuildLinkGraph(prisma);
    const pages = await prisma.sitePage.findMany({
      // NOT { articleId } would also drop static pages (NULL article_id): keep them explicitly.
      where: { language: article.language, isIndexable: true, OR: [{ articleId: null }, { articleId: { not: article.id } }] },
      select: { id: true, urlPath: true, title: true, pageType: true, siloPath: true, primaryKeyword: true, incomingLinksCount: true }
    });

    const tokens = (v: string) =>
      new Set(
        v
          .normalize('NFD')
          .replace(/[̀-ͯ]/g, '')
          .toLowerCase()
          .split(/[^a-z0-9]+/)
          .filter((w) => w.length > 3 && !['pour', 'avec', 'dans', 'votre', 'your', 'with', 'from', 'guide', 'chouraichi', 'yassine'].includes(w))
      );
    const articleTokens = tokens([article.title, ...article.keywords.map((k) => k.keyword.keywordText)].join(' '));
    const silo = article.category?.siloPath || '';
    const MONEY = new Set(['CHILD_SILO', 'MOTHER_HUB', 'CONVERSION']);

    const ranked = pages
      .map((p) => {
        let score = 0;
        const reasons: string[] = [];
        if (silo && (p.siloPath === silo || p.urlPath === silo)) {
          score += 40;
          reasons.push('Même silo');
        }
        const shared = [...tokens(`${p.title} ${p.primaryKeyword || ''}`)].filter((t) => articleTokens.has(t)).length;
        if (shared > 0) {
          score += Math.min(30, shared * 10);
          reasons.push('Sujet proche');
        }
        if (MONEY.has(p.pageType)) {
          score += 15;
          reasons.push(p.pageType === 'CONVERSION' ? 'Page de conversion' : p.pageType === 'MOTHER_HUB' ? 'Page pilier' : 'Page service');
        }
        if (p.incomingLinksCount === 0 && p.pageType !== 'LEGAL') {
          score += 10;
          reasons.push('Aucun lien entrant');
        }
        if (p.pageType === 'LEGAL' || p.pageType === 'HOME') score -= 50;
        return { ...p, score, reasons };
      })
      .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));

    return reply.send({ success: true, data: { language: article.language, targets: ranked } });
  });

  // ---------------- Site pages inventory (static pages: services, pillars, conversion, legal…)
  // Article pages are managed automatically from publication; only static pages are edited here.
  const STATIC_PAGE_TYPES = ['CHILD_SILO', 'MOTHER_HUB', 'CONVERSION', 'HOME', 'LEGAL', 'OTHER'] as const;
  const sitePageInput = z.object({
    urlPath: z.string().min(1).max(200),
    title: z.string().trim().min(3).max(255),
    pageType: z.enum(STATIC_PAGE_TYPES).default('CHILD_SILO'),
    language: z.enum(['fr', 'en']).default('fr'),
    siloPath: z.string().max(120).nullable().optional(),
    primaryKeyword: z.string().trim().max(200).nullable().optional()
  });

  const cleanPath = (raw: string): string | null => {
    const p = normalizeSitePath(raw.trim().startsWith('/') || /^https?:\/\//i.test(raw.trim()) ? raw.trim() : `/${raw.trim()}`);
    if (!p || !/^\/[a-z0-9\-/._]*$/.test(p)) return null;
    return p;
  };

  async function checkRedirect(path: string): Promise<string | null> {
    try {
      const res = await fetch(`${process.env.FRONTEND_INTERNAL_ORIGIN || 'http://frontend'}${path}`, {
        method: 'HEAD',
        redirect: 'manual',
        signal: AbortSignal.timeout(2500)
      });
      return res.status >= 300 && res.status < 400 ? res.headers.get('location') || '?' : null;
    } catch {
      return null;
    }
  }

  async function createStaticPage(input: z.infer<typeof sitePageInput>) {
    const urlPath = cleanPath(input.urlPath);
    if (!urlPath) return { ok: false as const, code: 'INVALID_PATH', message: 'Chemin invalide : minuscules, chiffres, tirets et « / » uniquement.' };
    if (/^\/(en\/)?blog\/[^/]+\/$/.test(urlPath)) {
      return { ok: false as const, code: 'ARTICLE_PATH', message: 'Les articles du blog sont ajoutés automatiquement à leur publication.' };
    }
    if (input.language === 'en' && !urlPath.startsWith('/en/')) {
      return { ok: false as const, code: 'LANGUAGE_MISMATCH', message: 'Une page anglaise doit commencer par /en/.' };
    }
    if (input.language === 'fr' && urlPath.startsWith('/en/')) {
      return { ok: false as const, code: 'LANGUAGE_MISMATCH', message: 'Un chemin /en/ correspond à une page anglaise.' };
    }
    const exists = await prisma.sitePage.findFirst({ where: { OR: [{ urlPath }, { urlPath: urlPath.replace(/\/$/, '') }] }, select: { id: true } });
    if (exists) return { ok: false as const, code: 'DUPLICATE', message: 'Cette URL est déjà dans l’inventaire.' };
    const redirect = await checkRedirect(urlPath);
    if (redirect) return { ok: false as const, code: 'REDIRECTS', message: `Cette URL redirige vers ${redirect} : ajoutez plutôt la destination.` };
    const page = await prisma.sitePage.create({
      data: {
        urlPath,
        canonicalUrl: `https://www.yassinechouraichi.com${urlPath}`,
        language: input.language,
        pageType: input.pageType,
        title: input.title,
        h1: input.title,
        siloPath: input.siloPath ? cleanPath(input.siloPath) : null,
        primaryKeyword: input.primaryKeyword || null,
        isIndexable: input.pageType !== 'LEGAL',
        origin: 'CMS'
      }
    });
    return { ok: true as const, page };
  }

  // POST /api/v1/admin/site-pages - register one static page
  server.post('/api/v1/admin/site-pages', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const parsed = sitePageInput.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Titre (3+ caractères) et chemin requis.', issues: parsed.error.issues } });
    }
    const result = await createStaticPage(parsed.data);
    if (!result.ok) {
      return reply.status(result.code === 'DUPLICATE' ? 409 : 400).send({ success: false, error: { code: result.code, message: result.message } });
    }
    return reply.status(201).send({ success: true, data: result.page });
  });

  // POST /api/v1/admin/site-pages/import - register several pages at once (each line validated)
  server.post('/api/v1/admin/site-pages/import', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const parsed = z.object({ pages: z.array(z.record(z.string(), z.any())).min(1).max(200) }).safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'VALIDATION_ERROR', message: '1 à 200 pages attendues.' } });
    }
    const results: Array<{ urlPath: string; ok: boolean; message?: string; id?: string }> = [];
    for (const raw of parsed.data.pages) {
      const one = sitePageInput.safeParse(raw);
      if (!one.success) {
        results.push({ urlPath: String(raw.urlPath || ''), ok: false, message: 'Titre ou chemin manquant.' });
        continue;
      }
      const r = await createStaticPage(one.data);
      results.push(r.ok ? { urlPath: r.page.urlPath, ok: true, id: r.page.id } : { urlPath: one.data.urlPath, ok: false, message: r.message });
    }
    return reply.send({ success: true, data: { created: results.filter((r) => r.ok).length, results } });
  });

  // PATCH /api/v1/admin/site-pages/:id - edit a static page (article pages follow their article)
  server.patch('/api/v1/admin/site-pages/:id', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const idParsed = z.object({ id: z.string().uuid() }).safeParse(request.params);
    const body = sitePageInput.omit({ urlPath: true, language: true }).partial().safeParse(request.body);
    if (!idParsed.success || !body.success) {
      return reply.status(400).send({ success: false, error: { code: 'VALIDATION_ERROR' } });
    }
    const page = await prisma.sitePage.findUnique({ where: { id: idParsed.data.id } });
    if (!page) return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    if (page.articleId) {
      return reply.status(409).send({ success: false, error: { code: 'ARTICLE_PAGE', message: 'Cette page suit son article : modifiez l’article.' } });
    }
    const d = body.data;
    const updated = await prisma.sitePage.update({
      where: { id: page.id },
      data: {
        ...(d.title ? { title: d.title, h1: d.title } : {}),
        ...(d.pageType ? { pageType: d.pageType, isIndexable: d.pageType !== 'LEGAL' } : {}),
        ...(d.siloPath !== undefined ? { siloPath: d.siloPath ? cleanPath(d.siloPath) : null } : {}),
        ...(d.primaryKeyword !== undefined ? { primaryKeyword: d.primaryKeyword || null } : {})
      }
    });
    return reply.send({ success: true, data: updated });
  });

  // DELETE /api/v1/admin/site-pages/:id - remove a static page from the inventory
  server.delete('/api/v1/admin/site-pages/:id', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const idParsed = z.object({ id: z.string().uuid() }).safeParse(request.params);
    if (!idParsed.success) return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    const page = await prisma.sitePage.findUnique({ where: { id: idParsed.data.id }, select: { id: true, articleId: true } });
    if (!page) return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    if (page.articleId) {
      return reply.status(409).send({ success: false, error: { code: 'ARTICLE_PAGE', message: 'Dépubliez l’article pour retirer sa page.' } });
    }
    await prisma.sitePage.delete({ where: { id: page.id } });
    return reply.send({ success: true, data: { id: page.id } });
  });

  // 8. GET /api/v1/admin/articles/:id/schema - Retrieve Schema.org JSON-LD for article
  server.get('/api/v1/admin/articles/:id/schema', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const paramParsed = z.object({ id: z.string().uuid() }).safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    }
    const articleId = paramParsed.data.id;

    const existingSchema = await prisma.articleSchema.findUnique({
      where: { articleId }
    });

    if (existingSchema) {
      return reply.send({ success: true, data: existingSchema });
    }

    // If not yet persisted, dynamically generate
    const article = await prisma.article.findUnique({
      where: { id: articleId },
      include: {
        category: true,
        author: { select: { fullName: true } },
        media: { include: { media: true } }
      }
    });

    if (!article) {
      return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    }

    const featuredMedia = article.media.find((m) => m.usageRole === 'FEATURED')?.media;
    const generated = generateArticleJsonLd({
      title: article.title,
      seoTitle: article.seoTitle,
      slug: article.slug,
      excerpt: article.excerpt,
      metaDescription: article.metaDescription,
      canonicalUrl: article.canonicalUrl,
      language: article.language,
      wordCount: article.wordCount,
      publishedAt: article.publishedAt,
      updatedAt: article.updatedAt,
      category: article.category,
      authorName: article.author?.fullName,
      featuredImageUrl: featuredMedia?.publicUrl
    });

    const saved = await prisma.articleSchema.create({
      data: {
        articleId: article.id,
        schemaTypes: generated.schemaTypes as any,
        generatedJsonLd: generated.jsonLd as any,
        isValid: generated.isValid,
        validationErrorsJson: generated.validationErrors as any
      }
    });

    return reply.send({ success: true, data: saved });
  });

  // 9. PUT /api/v1/admin/articles/:id/schema - Save custom override or regenerate Schema
  server.put('/api/v1/admin/articles/:id/schema', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const paramParsed = z.object({ id: z.string().uuid() }).safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    }
    const articleId = paramParsed.data.id;

    const bodySchema = z.object({
      customOverrideJsonLd: z.record(z.string(), z.unknown()).nullable().optional(),
      schemaTypes: z.array(z.string()).optional()
    });

    const parsed = bodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'VALIDATION_ERROR', errors: parsed.error.issues } });
    }

    const article = await prisma.article.findUnique({
      where: { id: articleId },
      include: {
        category: true,
        author: { select: { fullName: true } },
        media: { include: { media: true } }
      }
    });

    if (!article) {
      return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    }

    const featuredMedia = article.media.find((m) => m.usageRole === 'FEATURED')?.media;
    const generated = generateArticleJsonLd({
      title: article.title,
      seoTitle: article.seoTitle,
      slug: article.slug,
      excerpt: article.excerpt,
      metaDescription: article.metaDescription,
      canonicalUrl: article.canonicalUrl,
      language: article.language,
      wordCount: article.wordCount,
      publishedAt: article.publishedAt,
      updatedAt: article.updatedAt,
      category: article.category,
      authorName: article.author?.fullName,
      featuredImageUrl: featuredMedia?.publicUrl
    });

    let isValid = generated.isValid;
    let validationErrors = generated.validationErrors;

    if (parsed.data.customOverrideJsonLd) {
      const validation = validateJsonLd(parsed.data.customOverrideJsonLd);
      isValid = validation.isValid;
      validationErrors = validation.errors;
    }

    const updated = await prisma.articleSchema.upsert({
      where: { articleId: article.id },
      update: {
        schemaTypes: (parsed.data.schemaTypes || generated.schemaTypes) as any,
        generatedJsonLd: generated.jsonLd as any,
        customOverrideJsonLd: (parsed.data.customOverrideJsonLd || null) as any,
        isValid,
        validationErrorsJson: validationErrors as any
      },
      create: {
        articleId: article.id,
        schemaTypes: (parsed.data.schemaTypes || generated.schemaTypes) as any,
        generatedJsonLd: generated.jsonLd as any,
        customOverrideJsonLd: (parsed.data.customOverrideJsonLd || null) as any,
        isValid,
        validationErrorsJson: validationErrors as any
      }
    });

    return reply.send({ success: true, data: updated });
  });
}
