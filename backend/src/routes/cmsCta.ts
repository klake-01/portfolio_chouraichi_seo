import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { prisma } from '../plugins/db.js';
import { requireAdminAuth } from '../middleware/authGuard.js';
import { CTA_ASIDE_RE, CTA_STYLES, CTA_TYPES, isExternalHref, renderCtaAside } from '../utils/ctaRender.js';
import { normalizeSitePath } from '../utils/linkGraphSync.js';
import { buildArticleUrlPath } from '../utils/articleUtils.js';
import { flattenAndUpsertRedirect, normalizeRedirectPath } from '../utils/redirectChainFlattener.js';
// Generated from src/router/routeParser.ts by scripts/generateRouteAliases.ts (kept in sync by a unit test).
import ROUTE_ALIASES from '../data/routeAliases.json';
import { crawlSitePages, lastCrawlSummary, renderPagesSitemap } from '../utils/sitemapCrawler.js';

const routeAliases = ROUTE_ALIASES as Record<string, string>;

/**
 * CTA templates, 301 redirects and sitemap administration.
 *
 * - CTA templates are copied into articles as `ctaBlock` nodes (snapshot + ctaTemplateId). Editing a
 *   template never rewrites articles silently: the list shows which articles run an older copy and
 *   "sync" updates their JSON and HTML in one transaction per article.
 * - Redirects are served site-wide: nginx asks `/__redirect/<path>` before falling back to the SPA.
 */

const SITE = 'https://www.yassinechouraichi.com';
const FRONTEND = process.env.FRONTEND_INTERNAL_ORIGIN || 'http://frontend';
const CTA_FIELDS = ['ctaType', 'title', 'description', 'buttonText', 'destinationUrl', 'visualStyle'] as const;

// ---------------------------------------------------------------- helpers

type LivePaths = { pages: Set<string>; redirects: Map<string, string> };

async function loadLivePaths(): Promise<LivePaths> {
  const [pages, articles, redirects] = await Promise.all([
    prisma.sitePage.findMany({ where: { articleId: null }, select: { urlPath: true } }),
    prisma.article.findMany({ where: { status: 'PUBLISHED', deletedAt: null }, select: { slug: true, language: true } }),
    prisma.urlRedirect.findMany({ where: { isActive: true }, select: { sourcePath: true, targetPath: true } })
  ]);
  const set = new Set<string>();
  for (const p of pages) {
    const n = normalizeSitePath(p.urlPath);
    if (n) set.add(n);
  }
  for (const a of articles) set.add(buildArticleUrlPath(a.slug, a.language));
  for (const hub of ['/blog/', '/en/blog/']) set.add(hub);
  return { pages: set, redirects: new Map(redirects.map((r) => [normalizeRedirectPath(r.sourcePath), r.targetPath])) };
}

type DestinationStatus = { status: 'OK' | 'EXTERNAL' | 'REDIRECT' | 'UNKNOWN'; detail?: string };

function destinationStatus(url: string, live: LivePaths): DestinationStatus {
  if (isExternalHref(url)) return { status: 'EXTERNAL' };
  const path = normalizeSitePath(url);
  if (!path) return { status: 'UNKNOWN', detail: 'Adresse invalide' };
  if (live.pages.has(path)) return { status: 'OK' };
  if (live.redirects.has(path)) return { status: 'REDIRECT', detail: live.redirects.get(path) };
  return { status: 'UNKNOWN', detail: 'Page absente de l’inventaire du site' };
}

const ctaInput = z.object({
  name: z.string().trim().min(2, 'Nom de 2 caractères minimum').max(120),
  ctaType: z.enum(CTA_TYPES).default('CUSTOM'),
  title: z.string().trim().min(5, 'Titre de 5 caractères minimum').max(110, 'Titre de 110 caractères maximum'),
  description: z.string().trim().max(240, 'Description de 240 caractères maximum').default(''),
  buttonText: z.string().trim().min(2, 'Libellé du bouton requis').max(40, 'Libellé de 40 caractères maximum'),
  destinationUrl: z.string().trim().min(1, 'Destination requise').max(255),
  language: z.enum(['fr', 'en']).default('fr'),
  visualStyle: z.enum(CTA_STYLES).default('MINT_HIGHLIGHT'),
  trackingId: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]{3,80}$/, 'Identifiant de suivi : minuscules, chiffres et tirets')
    .optional()
});
type CtaInput = z.infer<typeof ctaInput>;

const slugify = (v: string) =>
  v
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

/** Business rules on top of the schema: real destination, language-consistent, unique tracking id. */
async function checkCta(data: CtaInput, live: LivePaths, excludeId?: string): Promise<string | null> {
  const url = data.destinationUrl;
  if (/^http:\/\//i.test(url)) return 'Destination non sécurisée : utilisez https://.';
  if (!/^(https:\/\/|\/|mailto:|tel:)/i.test(url)) return 'Destination : chemin interne (/…), https://, mailto: ou tel:.';
  if (!isExternalHref(url)) {
    const st = destinationStatus(url, live);
    if (st.status === 'REDIRECT') return `Cette adresse redirige vers ${st.detail} : utilisez la destination finale.`;
    if (st.status === 'UNKNOWN') return `${url} n’est pas une page publiée du site (ajoutez-la dans Maillage interne).`;
    const path = normalizeSitePath(url) || '';
    if (data.language === 'en' && !path.startsWith('/en/')) return 'Un CTA anglais doit pointer vers une page /en/.';
    if (data.language === 'fr' && path.startsWith('/en/')) return 'Un CTA français ne doit pas pointer vers une page /en/.';
  }
  if (data.trackingId) {
    const dup = await prisma.ctaTemplate.findFirst({ where: { trackingId: data.trackingId, ...(excludeId ? { NOT: { id: excludeId } } : {}) }, select: { id: true } });
    if (dup) return `L’identifiant de suivi « ${data.trackingId} » est déjà utilisé.`;
  }
  return null;
}

async function uniqueTrackingId(base: string): Promise<string> {
  const root = slugify(base) || 'cta';
  let candidate = `cta-${root}`.slice(0, 80);
  for (let i = 2; await prisma.ctaTemplate.findUnique({ where: { trackingId: candidate }, select: { id: true } }); i++) {
    candidate = `cta-${root}-${i}`.slice(0, 80);
  }
  return candidate;
}

/** Articles using each template, and whether their copy is outdated. */
async function computeUsage() {
  const articles = await prisma.article.findMany({
    where: { deletedAt: null },
    select: { id: true, title: true, status: true, language: true, contentJson: true }
  });
  const usage = new Map<string, Array<{ articleId: string; title: string; status: string; blocks: number; outdated: boolean }>>();
  const templates = await prisma.ctaTemplate.findMany();
  const byId = new Map(templates.map((t) => [t.id, t]));
  for (const a of articles) {
    const blocks = Array.isArray((a.contentJson as any)?.content) ? ((a.contentJson as any).content as any[]) : [];
    const perTemplate = new Map<string, { blocks: number; outdated: boolean }>();
    for (const n of blocks) {
      if (n?.type !== 'ctaBlock' || !n.attrs?.ctaTemplateId) continue;
      const t = byId.get(n.attrs.ctaTemplateId);
      if (!t) continue;
      // A block customised in the editor is intentionally different: never reported as outdated.
      const outdated = !n.attrs.customized && CTA_FIELDS.some((f) => String(n.attrs[f] ?? '') !== String((t as any)[f] ?? ''));
      const prev = perTemplate.get(t.id) || { blocks: 0, outdated: false };
      perTemplate.set(t.id, { blocks: prev.blocks + 1, outdated: prev.outdated || outdated });
    }
    for (const [tid, u] of perTemplate) {
      usage.set(tid, [...(usage.get(tid) || []), { articleId: a.id, title: a.title, status: a.status, ...u }]);
    }
  }
  return usage;
}

// ---------------------------------------------------------------- redirects cache for the nginx resolver

let redirectCache: { at: number; map: Map<string, { target: string; status: number; id: string }> } | null = null;
const invalidateRedirects = () => {
  redirectCache = null;
};
async function redirectMap() {
  if (redirectCache && Date.now() - redirectCache.at < 30000) return redirectCache.map;
  const rows = await prisma.urlRedirect.findMany({ where: { isActive: true }, select: { id: true, sourcePath: true, targetPath: true, statusCode: true } });
  redirectCache = { at: Date.now(), map: new Map(rows.map((r) => [normalizeRedirectPath(r.sourcePath), { target: r.targetPath, status: r.statusCode, id: r.id }])) };
  return redirectCache.map;
}

export async function cmsCtaRoutes(server: FastifyInstance) {
  const admin = { preHandler: [requireAdminAuth] };

  // ================================================================= CTA templates

  server.get('/api/v1/admin/cta-templates', admin, async (request, reply) => {
    const includeArchived = (request.query as any)?.includeArchived === '1';
    const [templates, live, usage] = await Promise.all([
      prisma.ctaTemplate.findMany({
        where: includeArchived ? undefined : { isActive: true },
        orderBy: [{ isActive: 'desc' }, { language: 'asc' }, { name: 'asc' }]
      }),
      loadLivePaths(),
      computeUsage()
    ]);
    return reply.send({
      success: true,
      data: templates.map((t) => {
        const u = usage.get(t.id) || [];
        return {
          ...t,
          destination: destinationStatus(t.destinationUrl, live),
          usage: { articles: u.length, outdated: u.filter((x) => x.outdated).length, items: u }
        };
      })
    });
  });

  server.post('/api/v1/admin/cta-templates', admin, async (request, reply) => {
    const parsed = ctaInput.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message, issues: parsed.error.issues } });
    }
    const live = await loadLivePaths();
    const problem = await checkCta(parsed.data, live);
    if (problem) return reply.status(400).send({ success: false, error: { code: 'INVALID_CTA', message: problem } });
    const trackingId = parsed.data.trackingId || (await uniqueTrackingId(parsed.data.name));
    const created = await prisma.ctaTemplate.create({ data: { ...parsed.data, trackingId } });
    return reply.status(201).send({ success: true, data: created });
  });

  server.put('/api/v1/admin/cta-templates/:id', admin, async (request, reply) => {
    const id = z.string().uuid().safeParse((request.params as any).id);
    const parsed = ctaInput.safeParse(request.body);
    if (!id.success || !parsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'VALIDATION_ERROR', message: parsed.success ? 'ID invalide' : parsed.error.issues[0]?.message } });
    }
    const existing = await prisma.ctaTemplate.findUnique({ where: { id: id.data } });
    if (!existing) return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    const live = await loadLivePaths();
    const problem = await checkCta(parsed.data, live, existing.id);
    if (problem) return reply.status(400).send({ success: false, error: { code: 'INVALID_CTA', message: problem } });
    const updated = await prisma.ctaTemplate.update({
      where: { id: existing.id },
      data: { ...parsed.data, trackingId: parsed.data.trackingId || existing.trackingId }
    });
    const u = (await computeUsage()).get(updated.id) || [];
    return reply.send({ success: true, data: { ...updated, usage: { articles: u.length, outdated: u.filter((x) => x.outdated).length, items: u } } });
  });

  server.post('/api/v1/admin/cta-templates/:id/duplicate', admin, async (request, reply) => {
    const id = z.string().uuid().safeParse((request.params as any).id);
    if (!id.success) return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    const t = await prisma.ctaTemplate.findUnique({ where: { id: id.data } });
    if (!t) return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    const name = `${t.name} (copie)`.slice(0, 120);
    const copy = await prisma.ctaTemplate.create({
      data: {
        name,
        ctaType: t.ctaType,
        title: t.title,
        description: t.description,
        buttonText: t.buttonText,
        destinationUrl: t.destinationUrl,
        language: t.language,
        visualStyle: t.visualStyle,
        trackingId: await uniqueTrackingId(name)
      }
    });
    return reply.status(201).send({ success: true, data: copy });
  });

  // Archive (articles keep their copy; the template disappears from the editor picker).
  server.delete('/api/v1/admin/cta-templates/:id', admin, async (request, reply) => {
    const id = z.string().uuid().safeParse((request.params as any).id);
    if (!id.success) return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    const t = await prisma.ctaTemplate.findUnique({ where: { id: id.data }, select: { id: true } });
    if (!t) return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    await prisma.ctaTemplate.update({ where: { id: t.id }, data: { isActive: false } });
    const used = ((await computeUsage()).get(t.id) || []).length;
    return reply.send({ success: true, data: { id: t.id, usedInArticles: used } });
  });

  server.post('/api/v1/admin/cta-templates/:id/restore', admin, async (request, reply) => {
    const id = z.string().uuid().safeParse((request.params as any).id);
    if (!id.success) return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    const t = await prisma.ctaTemplate.update({ where: { id: id.data }, data: { isActive: true } }).catch(() => null);
    if (!t) return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    return reply.send({ success: true, data: t });
  });

  // JSON import: one object or an array; each item validated like the form.
  server.post('/api/v1/admin/cta-templates/import', admin, async (request, reply) => {
    const body = request.body as any;
    const items: unknown[] = Array.isArray(body?.templates) ? body.templates : Array.isArray(body) ? body : body?.templates ? [body.templates] : [];
    if (!items.length || items.length > 50) {
      return reply.status(400).send({ success: false, error: { code: 'VALIDATION_ERROR', message: '1 à 50 modèles attendus.' } });
    }
    const live = await loadLivePaths();
    const results: Array<{ name: string; ok: boolean; message?: string; id?: string }> = [];
    for (const raw of items) {
      const parsed = ctaInput.safeParse(raw);
      const name = String((raw as any)?.name || '(sans nom)');
      if (!parsed.success) {
        results.push({ name, ok: false, message: parsed.error.issues[0]?.message || 'Champs invalides' });
        continue;
      }
      const problem = await checkCta(parsed.data, live);
      if (problem) {
        results.push({ name, ok: false, message: problem });
        continue;
      }
      const created = await prisma.ctaTemplate.create({
        data: { ...parsed.data, trackingId: parsed.data.trackingId || (await uniqueTrackingId(parsed.data.name)) }
      });
      results.push({ name, ok: true, id: created.id });
    }
    return reply.send({ success: true, data: { created: results.filter((r) => r.ok).length, results } });
  });

  // Push the current template into every article that uses it (JSON + HTML, one transaction per article).
  server.post('/api/v1/admin/cta-templates/:id/sync', admin, async (request, reply) => {
    const id = z.string().uuid().safeParse((request.params as any).id);
    if (!id.success) return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    const t = await prisma.ctaTemplate.findUnique({ where: { id: id.data } });
    if (!t) return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    const articles = await prisma.article.findMany({
      where: { deletedAt: null },
      select: { id: true, contentJson: true, contentHtml: true, versionNumber: true }
    });
    let updated = 0;
    const skipped: string[] = [];
    for (const a of articles) {
      const doc = a.contentJson as any;
      const blocks: any[] = Array.isArray(doc?.content) ? doc.content : [];
      const ctaIdx = blocks.map((n, i) => (n?.type === 'ctaBlock' ? i : -1)).filter((i) => i >= 0);
      const mine = ctaIdx.filter((i) => blocks[i].attrs?.ctaTemplateId === t.id && !blocks[i].attrs?.customized);
      if (!mine.length) continue;
      const html = a.contentHtml || '';
      const asides = html.match(CTA_ASIDE_RE) || [];
      if (asides.length !== ctaIdx.length) {
        skipped.push(a.id); // HTML out of step with JSON: the editor will re-serialise on next save
        continue;
      }
      const nextBlocks = blocks.map((n, i) =>
        mine.includes(i)
          ? {
              ...n,
              attrs: {
                ...n.attrs,
                ctaType: t.ctaType,
                title: t.title,
                description: t.description,
                buttonText: t.buttonText,
                destinationUrl: t.destinationUrl,
                visualStyle: t.visualStyle,
                ctaTrackingId: t.trackingId
              }
            }
          : n
      );
      let k = -1;
      const nextHtml = html.replace(CTA_ASIDE_RE, (m) => {
        k++;
        const blockIndex = ctaIdx[k];
        return mine.includes(blockIndex) ? renderCtaAside(nextBlocks[blockIndex].attrs) : m;
      });
      await prisma.article.update({
        where: { id: a.id },
        data: { contentJson: { ...doc, content: nextBlocks }, contentHtml: nextHtml, versionNumber: a.versionNumber + 1 }
      });
      updated++;
    }
    return reply.send({ success: true, data: { updated, skipped: skipped.length } });
  });

  // Public click counter (sent with navigator.sendBeacon from article pages).
  server.post(
    '/api/v1/public/cta-click',
    { config: { rateLimit: { max: 60, timeWindow: '1 minute' } } },
    async (request: FastifyRequest, reply: FastifyReply) => {
      let body: any = request.body;
      if (typeof body === 'string') {
        try {
          body = JSON.parse(body);
        } catch {
          body = {};
        }
      }
      const parsed = z.object({ trackingId: z.string().regex(/^[a-z0-9-]{3,80}$/) }).safeParse(body);
      if (!parsed.success) return reply.status(400).send({ success: false });
      await prisma.ctaTemplate
        .update({ where: { trackingId: parsed.data.trackingId }, data: { clickCount: { increment: 1 }, lastClickAt: new Date() } })
        .catch(() => null);
      return reply.status(204).send();
    }
  );

  // ================================================================= 301 redirects

  server.get('/api/v1/admin/redirects', admin, async (request, reply) => {
    const q = String((request.query as any)?.search || '').trim();
    const [rows, live] = await Promise.all([
      prisma.urlRedirect.findMany({
        where: q ? { OR: [{ sourcePath: { contains: q, mode: 'insensitive' } }, { targetPath: { contains: q, mode: 'insensitive' } }] } : undefined,
        orderBy: { createdAt: 'desc' },
        include: { article: { select: { id: true, title: true, slug: true, language: true } } }
      }),
      loadLivePaths()
    ]);
    return reply.send({
      success: true,
      data: rows.map((r) => {
        const target = normalizeSitePath(r.targetPath) || r.targetPath;
        return {
          ...r,
          origin: r.articleId ? 'SLUG_CHANGE' : 'MANUAL',
          targetStatus: live.pages.has(target) ? 'OK' : live.redirects.has(target) ? 'CHAIN' : 'UNKNOWN'
        };
      })
    });
  });

  async function createRedirect(rawSource: string, rawTarget: string) {
    const source = normalizeRedirectPath(rawSource);
    const target = normalizeRedirectPath(rawTarget);
    if (/^https?:\/\//i.test(rawTarget.trim()) && !/^https?:\/\/(www\.)?yassinechouraichi\.com/i.test(rawTarget.trim())) {
      return { ok: false as const, message: 'Destination externe non prise en charge : une 301 doit rester sur le site.' };
    }
    if (source === '/' || /^\/(api|my-admin|__redirect|assets)\b/.test(source)) {
      return { ok: false as const, message: 'Cette adresse ne peut pas être redirigée.' };
    }
    if (source === target) return { ok: false as const, message: 'La source et la destination sont identiques.' };
    const live = await loadLivePaths();
    if (live.pages.has(source)) {
      return { ok: false as const, message: `${source} est une page en ligne : la rediriger la rendrait inaccessible. Retirez-la d’abord de l’inventaire ou dépubliez l’article.` };
    }
    if (!live.pages.has(target) && !live.redirects.has(target)) {
      return { ok: false as const, message: `${target} n’est pas une page publiée du site.` };
    }
    const result = await prisma.$transaction((tx) => flattenAndUpsertRedirect(tx, source, target, null));
    invalidateRedirects();
    return { ok: true as const, result };
  }

  server.post('/api/v1/admin/redirects', admin, async (request, reply) => {
    const parsed = z.object({ sourcePath: z.string().trim().min(1).max(255), targetPath: z.string().trim().min(1).max(255) }).safeParse(request.body);
    if (!parsed.success) return reply.status(400).send({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Source et destination requises.' } });
    const r = await createRedirect(parsed.data.sourcePath, parsed.data.targetPath);
    if (!r.ok) return reply.status(400).send({ success: false, error: { code: 'INVALID_REDIRECT', message: r.message } });
    return reply.status(201).send({ success: true, data: r.result });
  });

  server.post('/api/v1/admin/redirects/import', admin, async (request, reply) => {
    const parsed = z.object({ rules: z.array(z.object({ sourcePath: z.string(), targetPath: z.string() })).min(1).max(200) }).safeParse(request.body);
    if (!parsed.success) return reply.status(400).send({ success: false, error: { code: 'VALIDATION_ERROR', message: '1 à 200 règles attendues.' } });
    const results: Array<{ sourcePath: string; ok: boolean; message?: string }> = [];
    for (const rule of parsed.data.rules) {
      const r = await createRedirect(rule.sourcePath, rule.targetPath);
      results.push({ sourcePath: normalizeRedirectPath(rule.sourcePath), ok: r.ok, message: r.ok ? undefined : r.message });
    }
    return reply.send({ success: true, data: { created: results.filter((r) => r.ok).length, results } });
  });

  server.patch('/api/v1/admin/redirects/:id', admin, async (request, reply) => {
    const id = z.string().uuid().safeParse((request.params as any).id);
    const body = z.object({ isActive: z.boolean() }).safeParse(request.body);
    if (!id.success || !body.success) return reply.status(400).send({ success: false, error: { code: 'VALIDATION_ERROR' } });
    const r = await prisma.urlRedirect.update({ where: { id: id.data }, data: { isActive: body.data.isActive } }).catch(() => null);
    if (!r) return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    invalidateRedirects();
    return reply.send({ success: true, data: r });
  });

  server.delete('/api/v1/admin/redirects/:id', admin, async (request, reply) => {
    const id = z.string().uuid().safeParse((request.params as any).id);
    if (!id.success) return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    const r = await prisma.urlRedirect.delete({ where: { id: id.data } }).catch(() => null);
    if (!r) return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    invalidateRedirects();
    return reply.send({ success: true, data: { id: id.data } });
  });

  // nginx asks here before serving the SPA: 301 when a rule exists, 404 otherwise (nginx then serves index.html).
  server.get('/__redirect/*', async (request, reply) => {
    const full = request.url.replace(/^\/__redirect/, '') || '/';
    const [path, query] = full.split('?');
    // Router aliases (/seo/mots-cles, /reserver, /en/tarifs…): permanent redirect to the canonical page.
    let decoded = path;
    try {
      decoded = decodeURIComponent(path);
    } catch {
      /* malformed escapes: match the raw path */
    }
    const aliasKey = `${decoded.replace(/\/+$/, '')}/`;
    const alias = routeAliases[aliasKey];
    if (alias) {
      // Keep the visitor's query string, placed before any fragment (/pricing/?a=b#web).
      const [aliasPath, aliasHash] = alias.split('#');
      const withQuery = query && !aliasPath.includes('?') ? `${aliasPath}?${query}` : aliasPath;
      const location = aliasHash ? `${withQuery}#${aliasHash}` : withQuery;
      return reply.status(301).header('Cache-Control', 'public, max-age=86400').redirect(location);
    }
    const hit = (await redirectMap()).get(normalizeRedirectPath(path));
    if (!hit) return reply.status(404).send();
    prisma.urlRedirect.update({ where: { id: hit.id }, data: { hitCount: { increment: 1 }, lastHitAt: new Date() } }).catch(() => null);
    const location = query && !hit.target.includes('?') ? `${hit.target}?${query}` : hit.target;
    return reply.status(hit.status === 302 ? 302 : 301).header('Cache-Control', 'public, max-age=3600').redirect(location);
  });

  // ================================================================= sitemap

  // Sitemap index (robots.txt points here): curated pages + articles + pages added in the CMS.
  server.get('/sitemap.xml', async (_request, reply) => {
    const [lastArticle, lastCms, cmsCount, lastPage] = await Promise.all([
      prisma.article.findFirst({ where: { status: 'PUBLISHED', deletedAt: null }, orderBy: { updatedAt: 'desc' }, select: { updatedAt: true } }),
      prisma.sitePage.findFirst({ where: { origin: 'CMS', articleId: null }, orderBy: { updatedAt: 'desc' }, select: { updatedAt: true } }),
      prisma.sitePage.count({ where: { origin: 'CMS', articleId: null, isIndexable: true } }),
      prisma.sitePage.findFirst({ where: { articleId: null, inSitemap: true, contentModifiedAt: { not: null } }, orderBy: { contentModifiedAt: 'desc' }, select: { contentModifiedAt: true } })
    ]);
    const entries = [
      `  <sitemap>\n    <loc>${SITE}/sitemap-pages.xml</loc>${lastPage?.contentModifiedAt ? `\n    <lastmod>${lastPage.contentModifiedAt.toISOString()}</lastmod>` : ''}\n  </sitemap>`,
      `  <sitemap>\n    <loc>${SITE}/sitemap-articles.xml</loc>${lastArticle ? `\n    <lastmod>${lastArticle.updatedAt.toISOString()}</lastmod>` : ''}\n  </sitemap>`
    ];
    if (cmsCount > 0) {
      entries.push(`  <sitemap>\n    <loc>${SITE}/sitemap-cms.xml</loc>${lastCms ? `\n    <lastmod>${lastCms.updatedAt.toISOString()}</lastmod>` : ''}\n  </sitemap>`);
    }
    reply.header('Content-Type', 'application/xml; charset=utf-8').header('Cache-Control', 'public, max-age=900');
    return reply.send(`<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</sitemapindex>`);
  });

  // Site pages (services, hubs, legal…): only crawl-verified URLs (200, indexable, self-canonical).
  // Blog hubs live in sitemap-articles.xml; CMS-added pages in sitemap-cms.xml.
  server.get('/sitemap-pages.xml', async (_request, reply) => {
    const crawled = await prisma.sitePage.count({ where: { articleId: null, lastCrawledAt: { not: null } } });
    const pages = await prisma.sitePage.findMany({
      where: {
        articleId: null,
        origin: { not: 'CMS' },
        urlPath: { notIn: ['/blog/', '/en/blog/'] },
        // Before the first crawl (fresh database) fall back to the seeded flags.
        ...(crawled ? { inSitemap: true } : { isIndexable: true, httpStatus: 200 })
      },
      orderBy: { urlPath: 'asc' },
      select: { urlPath: true, alternates: true, contentModifiedAt: true, updatedAt: true }
    });
    reply.header('Content-Type', 'application/xml; charset=utf-8').header('Cache-Control', 'public, max-age=900');
    return reply.send(renderPagesSitemap(pages));
  });

  // Re-crawl now (after a deployment or a content change): returns what entered / left the sitemap.
  server.post('/api/v1/admin/sitemap/refresh', admin, async (_request, reply) => {
    const summary = await crawlSitePages(prisma);
    return reply.send({ success: true, data: summary });
  });

  server.get('/sitemap-cms.xml', async (_request, reply) => {
    const pages = await prisma.sitePage.findMany({
      where: { origin: 'CMS', articleId: null, isIndexable: true },
      orderBy: { urlPath: 'asc' },
      select: { urlPath: true, updatedAt: true }
    });
    const urls = pages.map((p) => `  <url>\n    <loc>${SITE}${p.urlPath}</loc>\n    <lastmod>${p.updatedAt.toISOString()}</lastmod>\n  </url>`);
    reply.header('Content-Type', 'application/xml; charset=utf-8').header('Cache-Control', 'public, max-age=900');
    return reply.send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`);
  });

  // Admin view: what is in the sitemaps, what is excluded and why, plus live checks of the public files.
  server.get('/api/v1/admin/sitemap/status', admin, async (_request, reply) => {
    const articles = await prisma.article.findMany({
      orderBy: [{ status: 'asc' }, { updatedAt: 'desc' }],
      select: { id: true, title: true, slug: true, language: true, status: true, deletedAt: true, robotsDirective: true, canonicalUrl: true, updatedAt: true, publishedAt: true, scheduledAt: true }
    });
    const rows = articles.map((a) => {
      const path = buildArticleUrlPath(a.slug, a.language);
      const self = `${SITE}${path}`;
      const robots = (a.robotsDirective || '').toLowerCase();
      let reason: string | null = null;
      if (a.deletedAt) reason = 'Dans la corbeille';
      else if (a.status === 'SCHEDULED') reason = a.scheduledAt ? `Programmé le ${a.scheduledAt.toISOString().slice(0, 10)}` : 'Programmé';
      else if (a.status !== 'PUBLISHED') reason = a.status === 'DRAFT' ? 'Brouillon' : a.status === 'ARCHIVED' ? 'Archivé' : 'Non publié';
      else if (/noindex|none/.test(robots)) reason = 'noindex';
      else if (a.canonicalUrl && a.canonicalUrl !== self) reason = `Canonique vers ${a.canonicalUrl}`;
      return { id: a.id, title: a.title, language: a.language, status: a.status, url: self, included: !reason, reason, lastmod: a.updatedAt };
    });

    const fetchText = async (path: string) => {
      try {
        const res = await fetch(`${FRONTEND}${path}`, { signal: AbortSignal.timeout(4000) });
        return { status: res.status, text: await res.text() };
      } catch {
        return { status: 0, text: '' };
      }
    };
    const [robots, index, pagesMap, articlesMap, cmsMap] = await Promise.all([
      fetchText('/robots.txt'),
      fetchText('/sitemap.xml'),
      fetchText('/sitemap-pages.xml'),
      fetchText('/sitemap-articles.xml'),
      fetchText('/sitemap-cms.xml')
    ]);
    const count = (xml: string) => (xml.match(/<url>/g) || []).length;
    const included = rows.filter((r) => r.included);

    // Site pages as seen by the last crawl.
    const sitePages = await prisma.sitePage.findMany({
      where: { articleId: null, urlPath: { notIn: ['/blog/', '/en/blog/'] } },
      orderBy: [{ inSitemap: 'desc' }, { urlPath: 'asc' }],
      select: { id: true, urlPath: true, title: true, language: true, origin: true, inSitemap: true, sitemapNote: true, httpStatus: true, lastCrawledAt: true, contentModifiedAt: true }
    });
    const lastCrawl = sitePages.reduce<Date | null>((acc, p) => (p.lastCrawledAt && (!acc || p.lastCrawledAt > acc) ? p.lastCrawledAt : acc), null);
    const pageRows = sitePages.map((p) => ({
      id: p.id,
      title: p.title,
      language: p.language,
      url: `${SITE}${p.urlPath}`,
      included: p.inSitemap,
      reason: p.inSitemap ? null : p.sitemapNote || (p.lastCrawledAt ? 'Exclue' : 'Pas encore vérifiée'),
      lastmod: p.contentModifiedAt,
      origin: p.origin
    }));
    const sitemapPageUrls = [...pagesMap.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    const sample = included.slice(0, 20);
    const pageChecks = await Promise.all(
      sample.map(async (r) => {
        const res = await fetchText(r.url.replace(SITE, ''));
        return { url: r.url, ok: res.status === 200 && res.text.includes(`rel="canonical" href="${r.url}"`) };
      })
    );
    const checks = [
      { id: 'robots', label: 'robots.txt déclare le sitemap principal', ok: /Sitemap:\s*https:\/\/www\.yassinechouraichi\.com\/sitemap\.xml/i.test(robots.text) },
      { id: 'index', label: 'sitemap.xml est un index servi par le site', ok: index.status === 200 && index.text.includes('<sitemapindex') },
      { id: 'pages', label: 'sitemap-pages.xml (pages du site) accessible', ok: pagesMap.status === 200 && count(pagesMap.text) > 0, detail: `${count(pagesMap.text)} URL` },
      { id: 'articles', label: 'sitemap-articles.xml liste tous les articles indexables', ok: articlesMap.status === 200 && included.every((r) => articlesMap.text.includes(`<loc>${r.url}</loc>`)), detail: `${count(articlesMap.text)} URL` },
      { id: 'excluded', label: 'Aucun article exclu n’apparaît dans le sitemap', ok: rows.filter((r) => !r.included).every((r) => !articlesMap.text.includes(`<loc>${r.url}</loc>`)) },
      { id: 'live', label: 'Les articles du sitemap répondent 200 avec la bonne canonique', ok: pageChecks.every((c) => c.ok), detail: `${pageChecks.filter((c) => c.ok).length}/${pageChecks.length}` },
      {
        id: 'pages-verified',
        label: 'Pages du site vérifiées (200, indexables, canonique propre)',
        ok: Boolean(lastCrawl) && pageRows.filter((p) => p.included).every((p) => sitemapPageUrls.includes(p.url)),
        detail: lastCrawl ? `${pageRows.filter((p) => p.included).length} incluses · vérifiées le ${lastCrawl.toISOString().slice(0, 16).replace('T', ' ')}` : 'Jamais vérifiées : lancez la mise à jour'
      },
      {
        id: 'pages-clean',
        label: 'Aucune page du sitemap ne redirige ni n’est exclue',
        ok: sitemapPageUrls.every((u) => pageRows.some((p) => p.url === u && p.included)),
        detail: `${sitemapPageUrls.length} URL`
      }
    ];
    return reply.send({
      success: true,
      data: {
        index: `${SITE}/sitemap.xml`,
        children: [
          { url: `${SITE}/sitemap-pages.xml`, label: 'Pages du site', count: count(pagesMap.text) },
          { url: `${SITE}/sitemap-articles.xml`, label: 'Articles et hubs du blog', count: count(articlesMap.text) },
          ...(cmsMap.status === 200 && count(cmsMap.text) > 0 ? [{ url: `${SITE}/sitemap-cms.xml`, label: 'Pages ajoutées dans le CMS', count: count(cmsMap.text) }] : [])
        ],
        articles: rows,
        pages: pageRows,
        lastCrawl,
        lastCrawlSummary: lastCrawlSummary(),
        checks
      }
    });
  });
}
