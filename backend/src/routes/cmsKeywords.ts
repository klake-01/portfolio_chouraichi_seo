import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { prisma } from '../plugins/db.js';
import { KeywordTargetType, SearchIntent } from '@prisma/client';
import { requireAdminAuth } from '../middleware/authGuard.js';
import {
  normalizeKeyword,
  normalizeCountryCode,
  evaluateWorkspaceCannibalization,
  CannibalizationConflictItem
} from '../utils/keywordCannibalization.js';
import { buildKeywordInsights } from '../utils/keywordInsights.js';

const upsertKeywordSchema = z.object({
  keywordText: z.string().min(2).max(200),
  language: z.enum(['fr', 'en']).default('fr'),
  country: z.string().max(10).nullable().optional(),
  searchIntent: z.nativeEnum(SearchIntent).optional(),
  searchVolume: z.coerce.number().int().min(0).default(0),
  keywordDifficulty: z.coerce.number().int().min(0).max(100).default(0),
  cpcUsd: z.coerce.number().min(0).nullable().optional(),
  source: z.string().max(80).optional(),
  notes: z.string().max(2000).nullable().optional()
});

const importKeywordsSchema = z.object({
  rows: z.array(upsertKeywordSchema).min(1).max(250),
  source: z.string().max(80).default('CSV Import')
});

const assignKeywordSchema = z.object({
  keywordId: z.string().uuid(),
  targetType: z.nativeEnum(KeywordTargetType).default(KeywordTargetType.SECONDARY),
  priority: z.number().int().min(1).max(10).optional(),
  notes: z.string().max(255).nullable().optional()
});

const patchKeywordSchema = z
  .object({
    searchIntent: z.nativeEnum(SearchIntent).optional(),
    notes: z.string().max(2000).nullable().optional()
  })
  .refine((v) => v.searchIntent !== undefined || v.notes !== undefined, { message: 'Nothing to update' });

const idParamSchema = z.object({ id: z.string().uuid() });
const articleKeywordParamSchema = z.object({
  id: z.string().uuid(),
  keywordId: z.string().uuid()
});

async function loadWorkspaceAndEvaluate() {
  const [keywords, sitePages] = await Promise.all([
    prisma.keyword.findMany({
      include: {
        metrics: { orderBy: { recordedAt: 'desc' }, take: 25 },
        articles: {
          include: {
            article: {
              select: {
                id: true,
                title: true,
                slug: true,
                language: true,
                status: true,
                searchIntent: true,
                deletedAt: true
              }
            }
          },
          orderBy: { priority: 'asc' }
        }
      },
      orderBy: [{ searchVolume: 'desc' }, { updatedAt: 'desc' }]
    }),
    prisma.sitePage.findMany({
      select: {
        id: true,
        urlPath: true,
        title: true,
        language: true,
        pageType: true,
        primaryKeyword: true,
        articleId: true
      }
    })
  ]);

  const evaluation = evaluateWorkspaceCannibalization(
    keywords.map((kw) => ({
      id: kw.id,
      keywordText: kw.keywordText,
      normalizedKeyword: kw.normalizedKeyword,
      language: kw.language,
      articles: kw.articles.map((a) => ({
        articleId: a.articleId,
        targetType: a.targetType,
        article: a.article
      }))
    })),
    sitePages
  );

  return { keywords, evaluation };
}

/** Keep the article's inventory row (site_pages.primary_keyword) equal to its PRIMARY keyword. */
async function syncArticlePagePrimary(articleIds?: string[]) {
  const pages = await prisma.sitePage.findMany({
    where: { articleId: articleIds ? { in: articleIds } : { not: null } },
    select: { id: true, articleId: true, primaryKeyword: true }
  });
  let updated = 0;
  for (const p of pages) {
    const primary = await prisma.articleKeyword.findFirst({
      where: { articleId: p.articleId!, targetType: KeywordTargetType.PRIMARY },
      include: { keyword: { select: { keywordText: true } } }
    });
    const next = primary?.keyword.keywordText ?? null;
    if (next !== p.primaryKeyword) {
      await prisma.sitePage.update({ where: { id: p.id }, data: { primaryKeyword: next } });
      updated += 1;
    }
  }
  return updated;
}

export const cmsKeywordRoutes: FastifyPluginAsync = async (server) => {
  // Re-align every article's inventory row with its current PRIMARY keyword.
  server.post('/api/v1/admin/keywords/sync-inventory', { preHandler: [requireAdminAuth] }, async (_request, reply) => {
    const updated = await syncArticlePagePrimary();
    return reply.send({ success: true, data: { updated } });
  });

  // List all keywords with historical snapshots, article links, and 2-tier cannibalization alerts
  server.get('/api/v1/admin/keywords', { preHandler: [requireAdminAuth] }, async (_request, reply) => {
    const { keywords, evaluation } = await loadWorkspaceAndEvaluate();

    const enriched = keywords.map((kw) => ({
      ...kw,
      cpcUsd: kw.cpcUsd !== null ? Number(kw.cpcUsd) : null,
      metrics: kw.metrics.map((m) => ({
        ...m,
        cpcUsd: m.cpcUsd !== null ? Number(m.cpcUsd) : null
      })),
      cannibalizationAlerts: evaluation.alertsByKeywordId[kw.id] || []
    }));

    return reply.send({
      success: true,
      data: {
        keywords: enriched,
        summary: {
          totalKeywords: enriched.length,
          totalSnapshots: enriched.reduce((acc, k) => acc + k.metrics.length, 0),
          tier1Count: evaluation.tier1Conflicts.length,
          tier2Count: evaluation.tier2Conflicts.length,
          intentOverlapCount: evaluation.intentOverlapWarnings.length
        },
        cannibalization: {
          tier1Conflicts: evaluation.tier1Conflicts,
          tier2Conflicts: evaluation.tier2Conflicts,
          intentOverlapWarnings: evaluation.intentOverlapWarnings
        }
      }
    });
  });

  // Upsert Keyword by (normalizedKeyword, language, country='GLOBAL') & append dated KeywordMetric snapshot
  server.post('/api/v1/admin/keywords', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const parsed = upsertKeywordSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: { code: 'INVALID_INPUT', issues: parsed.error.issues }
      });
    }

    const data = parsed.data;
    const normalizedKeyword = normalizeKeyword(data.keywordText);
    const country = normalizeCountryCode(data.country);
    const source = data.source?.trim() || 'Manual';

    const existing = await prisma.keyword.findUnique({
      where: {
        normalizedKeyword_language_country: {
          normalizedKeyword,
          language: data.language,
          country
        }
      }
    });

    const record = await prisma.$transaction(async (tx) => {
      const kw = existing
        ? await tx.keyword.update({
            where: { id: existing.id },
            data: {
              keywordText: data.keywordText.replace(/\s+/g, ' ').trim(),
              searchIntent: data.searchIntent ?? existing.searchIntent,
              searchVolume: data.searchVolume,
              keywordDifficulty: data.keywordDifficulty,
              cpcUsd: data.cpcUsd !== undefined ? data.cpcUsd : existing.cpcUsd,
              source,
              notes: data.notes !== undefined ? data.notes : existing.notes
            }
          })
        : await tx.keyword.create({
            data: {
              keywordText: data.keywordText.replace(/\s+/g, ' ').trim(),
              normalizedKeyword,
              language: data.language,
              country,
              searchIntent: data.searchIntent || SearchIntent.INFORMATIONAL,
              searchVolume: data.searchVolume,
              keywordDifficulty: data.keywordDifficulty,
              cpcUsd: data.cpcUsd ?? null,
              source,
              notes: data.notes ?? null
            }
          });

      await tx.keywordMetric.create({
        data: {
          keywordId: kw.id,
          searchVolume: data.searchVolume,
          keywordDifficulty: data.keywordDifficulty,
          cpcUsd: data.cpcUsd ?? null,
          source
        }
      });

      return kw;
    });

    const { keywords, evaluation } = await loadWorkspaceAndEvaluate();
    const enriched = keywords.find((k) => k.id === record.id);
    const alerts: CannibalizationConflictItem[] = evaluation.alertsByKeywordId[record.id] || [];

    return reply.status(existing ? 200 : 201).send({
      success: true,
      data: {
        created: !existing,
        keyword: enriched
          ? {
              ...enriched,
              cpcUsd: enriched.cpcUsd !== null ? Number(enriched.cpcUsd) : null,
              metrics: enriched.metrics.map((m) => ({
                ...m,
                cpcUsd: m.cpcUsd !== null ? Number(m.cpcUsd) : null
              })),
              cannibalizationAlerts: alerts
            }
          : record,
        cannibalizationAlerts: alerts
      }
    });
  });

  // Bulk CSV / JSON Keyword Import with deduplication & dated snapshots
  server.post('/api/v1/admin/keywords/import', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const parsed = importKeywordsSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: { code: 'INVALID_INPUT', issues: parsed.error.issues }
      });
    }

    let createdCount = 0;
    let updatedCount = 0;
    let snapshotsCreatedCount = 0;

    await prisma.$transaction(async (tx) => {
      for (const row of parsed.data.rows) {
        const normalizedKeyword = normalizeKeyword(row.keywordText);
        const country = normalizeCountryCode(row.country);
        const source = row.source?.trim() || parsed.data.source;

        const existing = await tx.keyword.findUnique({
          where: {
            normalizedKeyword_language_country: {
              normalizedKeyword,
              language: row.language,
              country
            }
          }
        });

        const kw = existing
          ? await tx.keyword.update({
              where: { id: existing.id },
              data: {
                keywordText: row.keywordText.replace(/\s+/g, ' ').trim(),
                searchIntent: row.searchIntent ?? existing.searchIntent,
                searchVolume: row.searchVolume,
                keywordDifficulty: row.keywordDifficulty,
                cpcUsd: row.cpcUsd !== undefined ? row.cpcUsd : existing.cpcUsd,
                source
              }
            })
          : await tx.keyword.create({
              data: {
                keywordText: row.keywordText.replace(/\s+/g, ' ').trim(),
                normalizedKeyword,
                language: row.language,
                country,
                searchIntent: row.searchIntent || SearchIntent.INFORMATIONAL,
                searchVolume: row.searchVolume,
                keywordDifficulty: row.keywordDifficulty,
                cpcUsd: row.cpcUsd ?? null,
                source
              }
            });

        if (existing) updatedCount += 1;
        else createdCount += 1;

        await tx.keywordMetric.create({
          data: {
            keywordId: kw.id,
            searchVolume: row.searchVolume,
            keywordDifficulty: row.keywordDifficulty,
            cpcUsd: row.cpcUsd ?? null,
            source
          }
        });
        snapshotsCreatedCount += 1;
      }
    }, { timeout: 30000, maxWait: 10000 });

    return reply.status(201).send({
      success: true,
      data: {
        importedCount: parsed.data.rows.length,
        createdCount,
        updatedCount,
        snapshotsCreatedCount
      }
    });
  });

  // Clusters per article, full URL inventory, diagnostics with executable fixes, and Search Console aggregates.
  server.get('/api/v1/admin/keywords/insights', { preHandler: [requireAdminAuth] }, async (_request, reply) => {
    const [keywords, articles, pages, links, connection, property] = await Promise.all([
      prisma.keyword.findMany({
        include: {
          _count: { select: { metrics: true } },
          articles: { include: { article: { select: { id: true, language: true, status: true, deletedAt: true } } } },
          pageKeywords: { select: { sitePageId: true, targetType: true, source: true } }
        }
      }),
      prisma.article.findMany({
        where: { deletedAt: null },
        select: {
          id: true, title: true, seoTitle: true, metaDescription: true, slug: true, language: true, status: true,
          searchIntent: true, wordCount: true, publishedAt: true, updatedAt: true, category: { select: { name: true } }
        }
      }),
      prisma.sitePage.findMany(),
      prisma.internalLink.findMany({
        select: { id: true, sourcePageId: true, targetPageId: true, sourceArticleId: true, anchorText: true, isContextual: true }
      }),
      prisma.gscConnection.findFirst({
        where: { status: { not: 'DISCONNECTED' } },
        orderBy: { updatedAt: 'desc' }
      }),
      prisma.gscProperty.findFirst({
        where: { isDefault: true, connection: { status: { not: 'DISCONNECTED' } } }
      })
    ]);
    let gscRows: Array<{
      sitePageId: string | null;
      canonicalUrl: string;
      queryText: string | null;
      clicks: number;
      impressions: number;
      averagePosition: unknown;
    }> = [];
    if (property) {
      const latestSnap = await prisma.gscPerformance.findFirst({
        where: { propertyId: property.id },
        orderBy: { dateEnd: 'desc' },
        select: { dateStart: true, dateEnd: true }
      });
      if (latestSnap) {
        gscRows = await prisma.gscPerformance.findMany({
          where: { propertyId: property.id, dateStart: latestSnap.dateStart, dateEnd: latestSnap.dateEnd },
          select: { sitePageId: true, canonicalUrl: true, queryText: true, clicks: true, impressions: true, averagePosition: true }
        });
      }
    }

    const insights = buildKeywordInsights({
      keywords: keywords.map((k) => ({
        id: k.id,
        keywordText: k.keywordText,
        normalizedKeyword: k.normalizedKeyword,
        language: k.language,
        country: k.country,
        searchIntent: k.searchIntent,
        searchVolume: k.searchVolume,
        keywordDifficulty: k.keywordDifficulty,
        source: k.source,
        metricsCount: k._count.metrics,
        articles: k.articles.map((a) => ({ articleId: a.articleId, targetType: a.targetType, priority: a.priority, article: a.article })),
        pageKeywords: k.pageKeywords.map((pk) => ({ sitePageId: pk.sitePageId, targetType: pk.targetType, source: pk.source }))
      })),
      articles: articles.map((a) => ({ ...a, categoryName: a.category?.name || null })),
      pages,
      links,
      gsc: {
        connected: connection?.status === 'CONNECTED',
        propertyUri: property?.propertyUri || null,
        lastSyncedAt: property?.lastSyncedAt || null,
        rows: gscRows.map((r) => ({ ...r, averagePosition: Number(r.averagePosition) }))
      }
    });

    return reply.send({ success: true, data: insights });
  });

  // Track the primary keyword of inventory pages in the vault (commercial intent, one dated snapshot each).
  server.post('/api/v1/admin/keywords/track-pages', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const parsed = z.object({ pageIds: z.array(z.string().uuid()).min(1).max(200) }).safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_INPUT', issues: parsed.error.issues } });
    }
    const pages = await prisma.sitePage.findMany({ where: { id: { in: parsed.data.pageIds }, primaryKeyword: { not: null } } });
    let createdCount = 0;
    await prisma.$transaction(async (tx) => {
      for (const p of pages) {
        const text = (p.primaryKeyword || '').replace(/\s+/g, ' ').trim();
        if (text.length < 2) continue;
        const language = p.language === 'en' ? 'en' : 'fr';
        const normalizedKeyword = normalizeKeyword(text);
        const exists = await tx.keyword.findFirst({ where: { normalizedKeyword, language } });
        if (exists) continue;
        const kw = await tx.keyword.create({
          data: {
            keywordText: text,
            normalizedKeyword,
            language,
            country: 'GLOBAL',
            searchIntent: p.pageType === 'BLOG_ARTICLE' ? SearchIntent.INFORMATIONAL : SearchIntent.COMMERCIAL,
            source: 'Inventaire',
            notes: `Mot-clé principal de ${p.urlPath}`
          }
        });
        await tx.keywordMetric.create({ data: { keywordId: kw.id, searchVolume: 0, keywordDifficulty: 0, source: 'Inventaire' } });
        createdCount += 1;
      }
    }, { timeout: 30000, maxWait: 10000 });
    return reply.status(201).send({ success: true, data: { createdCount, skippedCount: pages.length - createdCount } });
  });

  // Workspace-wide 2-Tier Cannibalization Report
  server.get('/api/v1/admin/keywords/cannibalization', { preHandler: [requireAdminAuth] }, async (_request, reply) => {
    const { evaluation } = await loadWorkspaceAndEvaluate();
    return reply.send({
      success: true,
      data: {
        tier1Conflicts: evaluation.tier1Conflicts,
        tier2Conflicts: evaluation.tier2Conflicts,
        intentOverlapWarnings: evaluation.intentOverlapWarnings,
        summary: {
          tier1Count: evaluation.tier1Conflicts.length,
          tier2Count: evaluation.tier2Conflicts.length,
          intentOverlapCount: evaluation.intentOverlapWarnings.length
        }
      }
    });
  });

  // Assign or update a Keyword target relationship on an Article
  server.post('/api/v1/admin/articles/:id/keywords', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const paramParsed = idParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    }
    const parsed = assignKeywordSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: { code: 'INVALID_INPUT', issues: parsed.error.issues }
      });
    }

    const article = await prisma.article.findUnique({ where: { id: paramParsed.data.id } });
    if (!article) {
      return reply.status(404).send({ success: false, error: { code: 'ARTICLE_NOT_FOUND' } });
    }
    if (article.deletedAt) {
      return reply.status(409).send({
        success: false,
        error: {
          code: 'ARTICLE_IN_TRASH',
          message: "Cet article est dans la corbeille : restaurez-le avant de lui assigner un mot-clé."
        }
      });
    }
    const keyword = await prisma.keyword.findUnique({ where: { id: parsed.data.keywordId } });
    if (!keyword) {
      return reply.status(404).send({ success: false, error: { code: 'KEYWORD_NOT_FOUND' } });
    }

    const assignment = await prisma.$transaction(async (tx) => {
      // Ensure at most one PRIMARY keyword per article
      if (parsed.data.targetType === KeywordTargetType.PRIMARY) {
        await tx.articleKeyword.updateMany({
          where: {
            articleId: article.id,
            targetType: KeywordTargetType.PRIMARY,
            keywordId: { not: keyword.id }
          },
          data: { targetType: KeywordTargetType.SECONDARY }
        });
      }

      return tx.articleKeyword.upsert({
        where: {
          articleId_keywordId: {
            articleId: article.id,
            keywordId: keyword.id
          }
        },
        update: {
          targetType: parsed.data.targetType,
          priority: parsed.data.priority ?? (parsed.data.targetType === KeywordTargetType.PRIMARY ? 1 : 2),
          notes: parsed.data.notes !== undefined ? parsed.data.notes : undefined
        },
        create: {
          articleId: article.id,
          keywordId: keyword.id,
          targetType: parsed.data.targetType,
          priority: parsed.data.priority ?? (parsed.data.targetType === KeywordTargetType.PRIMARY ? 1 : 2),
          notes: parsed.data.notes ?? null
        },
        include: { keyword: true }
      });
    });

    await syncArticlePagePrimary([article.id]);
    const { evaluation } = await loadWorkspaceAndEvaluate();
    const alerts = evaluation.alertsByKeywordId[keyword.id] || [];

    return reply.status(201).send({
      success: true,
      data: {
        assignment,
        cannibalizationAlerts: alerts
      }
    });
  });

  // Detach a keyword from an article while preserving shared Keyword + KeywordMetric snapshots
  server.delete(
    '/api/v1/admin/articles/:id/keywords/:keywordId',
    { preHandler: [requireAdminAuth] },
    async (request, reply) => {
      const paramParsed = articleKeywordParamSchema.safeParse(request.params);
      if (!paramParsed.success) {
        return reply.status(400).send({ success: false, error: { code: 'INVALID_PARAMS' } });
      }

      const result = await prisma.articleKeyword.deleteMany({
        where: {
          articleId: paramParsed.data.id,
          keywordId: paramParsed.data.keywordId
        }
      });
      if (result.count === 0) {
        return reply.status(404).send({ success: false, error: { code: 'ASSIGNMENT_NOT_FOUND' } });
      }
      await syncArticlePagePrimary([paramParsed.data.id]);

      return reply.send({ success: true, data: { detached: true } });
    }
  );

  // Edit qualitative fields (intent, notes) without recording a new metric snapshot
  server.patch('/api/v1/admin/keywords/:id', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const paramParsed = idParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    }
    const parsed = patchKeywordSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_INPUT', issues: parsed.error.issues } });
    }
    const existing = await prisma.keyword.findUnique({ where: { id: paramParsed.data.id } });
    if (!existing) {
      return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    }
    const updated = await prisma.keyword.update({
      where: { id: existing.id },
      data: {
        ...(parsed.data.searchIntent !== undefined ? { searchIntent: parsed.data.searchIntent } : {}),
        ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {})
      }
    });
    return reply.send({
      success: true,
      data: { keyword: { ...updated, cpcUsd: updated.cpcUsd !== null ? Number(updated.cpcUsd) : null } }
    });
  });

  // Safe Delete Keyword: rejects with 409 KEYWORD_IN_USE if linked to any article
  server.delete('/api/v1/admin/keywords/:id', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const paramParsed = idParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    }

    const existing = await prisma.keyword.findUnique({
      where: { id: paramParsed.data.id },
      include: { _count: { select: { articles: true } } }
    });

    if (!existing) {
      return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    }

    if (existing._count.articles > 0) {
      return reply.status(409).send({
        success: false,
        error: {
          code: 'KEYWORD_IN_USE',
          message: `Ce mot-clé est assigné à ${existing._count.articles} article(s). Détachez-le d'abord avant de le supprimer.`,
          usageCount: existing._count.articles
        }
      });
    }

    await prisma.keyword.delete({ where: { id: existing.id } });
    return reply.send({ success: true, data: { deletedId: existing.id } });
  });
};
