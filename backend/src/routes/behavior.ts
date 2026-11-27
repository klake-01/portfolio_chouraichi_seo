/**
 * Admin API for "Analytics & Behavior". Every route requires an authenticated admin.
 * Numbers come from the first-party event store (page_analytics_events, consent-gated);
 * recordings and click heatmaps stay in OpenReplay and are linked, never copied.
 */
import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { prisma } from '../plugins/db.js';
import { requireAdminAuth } from '../middleware/authGuard.js';
import {
  EVENT_KINDS,
  buildSessions,
  conversionStats,
  dailyTrend,
  delta,
  evaluateFunnel,
  eventStats,
  journeys,
  overview,
  pageStats,
  scrollDepth,
  topBy,
  transitions,
  type EventRow,
  type FunnelStep,
  type SessionSummary
} from '../utils/behaviorMetrics.js';
import { buildArticleUrlPath } from '../utils/articleUtils.js';

const SITE = 'https://www.yassinechouraichi.com';
const MAX_ROWS = 250_000;

const rangeSchema = z.object({
  from: z.string().optional(),
  to: z.string().optional(),
  source: z.string().max(20).optional(),
  pageType: z.string().max(30).optional(),
  device: z.string().max(10).optional(),
  compare: z.enum(['0', '1']).optional()
});

const parseRange = (q: unknown) => {
  const p = rangeSchema.parse(q || {});
  const to = p.to ? new Date(`${p.to}T23:59:59.999Z`) : new Date();
  const from = p.from ? new Date(`${p.from}T00:00:00.000Z`) : new Date(to.getTime() - 27 * 86400000);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || from > to) throw new Error('Période invalide');
  return { from, to, source: p.source, pageType: p.pageType, device: p.device, compare: p.compare !== '0' };
};

const SELECT = {
  eventName: true,
  sessionId: true,
  visitorId: true,
  path: true,
  pageType: true,
  source: true,
  sourceDetail: true,
  landingPage: true,
  device: true,
  browser: true,
  isConversion: true,
  replayUrl: true,
  properties: true,
  createdAt: true
} as const;

async function loadRows(from: Date, to: Date): Promise<EventRow[]> {
  return prisma.pageAnalyticsEvent.findMany({
    where: { createdAt: { gte: from, lte: to }, sessionId: { not: null } },
    orderBy: { createdAt: 'asc' },
    take: MAX_ROWS,
    select: SELECT
  });
}

async function settings() {
  const s = await prisma.analyticsSetting.findUnique({ where: { id: 1 } });
  return {
    retentionDays: s?.retentionDays ?? 395,
    engagedSeconds: s?.engagedSeconds ?? 10,
    openreplayUrl: s?.openreplayUrl || process.env.OPENREPLAY_DASHBOARD_URL || null,
    trackerConfigured: Boolean(process.env.OPENREPLAY_PROJECT_KEY)
  };
}

/** Rows + sessions for a period, with session-level filters (source, landing page type, device). */
async function loadPeriod(from: Date, to: Date, f: { source?: string; pageType?: string; device?: string }, engagedSeconds: number) {
  const all = await loadRows(from, to);
  let sessions = buildSessions(all, engagedSeconds);
  if (f.source) sessions = sessions.filter((s) => s.source === f.source);
  if (f.device) sessions = sessions.filter((s) => s.device === f.device);
  if (f.pageType) sessions = sessions.filter((s) => s.landingPageType === f.pageType);
  const keep = new Set(sessions.map((s) => s.id));
  const rows = f.source || f.device || f.pageType ? all.filter((r) => r.sessionId && keep.has(r.sessionId)) : all;
  return { rows, sessions, truncated: all.length >= MAX_ROWS };
}

/** Every page we know about (site pages + published articles), with SEO attributes. */
async function pageCatalog() {
  const [pages, articles] = await Promise.all([
    prisma.sitePage.findMany({
      where: { articleId: null },
      select: { urlPath: true, title: true, pageType: true, topicCluster: true, primaryKeyword: true, language: true, isIndexable: true, inSitemap: true }
    }),
    prisma.article.findMany({
      where: { status: 'PUBLISHED', deletedAt: null },
      select: {
        slug: true,
        language: true,
        title: true,
        category: { select: { name: true } },
        keywords: { where: { targetType: 'PRIMARY' }, select: { keyword: { select: { keywordText: true } } }, take: 1 }
      }
    })
  ]);
  const typeOf = (t: string, path: string) =>
    t === 'HOME' ? 'home' : t === 'MOTHER_HUB' ? (/\/blog\/$/.test(path) ? 'blog_hub' : 'hub') : t === 'CONVERSION' ? (/pricing|tarifs/.test(path) ? 'pricing' : 'conversion') : t === 'LEGAL' ? 'legal' : /pricing|tarifs/.test(path) ? 'pricing' : 'service';
  const map = new Map<string, { title: string; pageType: string; cluster: string | null; keyword: string | null; language: string; indexable: boolean }>();
  for (const p of pages) map.set(p.urlPath, { title: p.title, pageType: typeOf(p.pageType, p.urlPath), cluster: p.topicCluster, keyword: p.primaryKeyword, language: p.language, indexable: p.isIndexable && p.inSitemap });
  for (const a of articles) {
    map.set(buildArticleUrlPath(a.slug, a.language), {
      title: a.title,
      pageType: 'blog_article',
      cluster: a.category?.name || null,
      keyword: a.keywords[0]?.keyword.keywordText || null,
      language: a.language,
      indexable: true
    });
  }
  return map;
}

/** Search Console clicks/impressions per URL, when data has been imported (never invented). */
async function gscByUrl(from: Date, to: Date) {
  const rows = await prisma.gscPerformance.groupBy({
    by: ['canonicalUrl'],
    where: { dateStart: { gte: from }, dateEnd: { lte: to } },
    _sum: { clicks: true, impressions: true }
  });
  return new Map(rows.map((r) => [r.canonicalUrl, { clicks: r._sum.clicks || 0, impressions: r._sum.impressions || 0 }]));
}

const sessionRow = (s: SessionSummary) => ({
  id: s.id,
  start: s.start,
  durationSec: s.durationSec,
  entryPage: s.entryPage,
  exitPage: s.exitPage,
  pageViews: s.pageViews,
  pages: s.pages,
  events: s.events,
  source: s.source,
  sourceDetail: s.sourceDetail,
  device: s.device,
  browser: s.browser,
  converted: s.converted,
  intents: s.intents,
  engaged: s.engaged,
  replayUrl: s.replayUrl
});

const funnelStepSchema = z.object({
  type: z.enum(['page', 'event']),
  value: z.string().min(1).max(255),
  match: z.enum(['exact', 'prefix']).optional(),
  label: z.string().max(80).optional()
});
const funnelSchema = z.object({
  name: z.string().trim().min(2).max(120),
  steps: z.array(funnelStepSchema).min(2).max(8),
  filters: z.object({ source: z.string().max(20).optional(), pageType: z.string().max(30).optional() }).optional()
});

const FUNNEL_TEMPLATES = [
  {
    name: 'SEO → demande de rendez-vous',
    steps: [
      { type: 'event', value: 'page_view', label: 'Visite' },
      { type: 'event', value: 'cta_click', label: 'Clic CTA' },
      { type: 'page', value: '/book-a-call/', match: 'exact', label: 'Page rendez-vous' },
      { type: 'event', value: 'contact_form_start', label: 'Formulaire commencé' },
      { type: 'event', value: 'contact_form_success', label: 'Demande reçue' }
    ],
    filters: { source: 'organic' }
  },
  {
    name: 'Article → service → contact',
    steps: [
      { type: 'page', value: '/blog/', match: 'prefix', label: 'Article de blog' },
      { type: 'page', value: '/seo/', match: 'prefix', label: 'Page service' },
      { type: 'event', value: 'contact_form_success', label: 'Demande reçue' }
    ]
  }
];

export const behaviorRoutes: FastifyPluginAsync = async (server) => {
  const admin = { preHandler: [requireAdminAuth] };
  const bad = (reply: any, err: any) => reply.status(400).send({ success: false, error: { code: 'INVALID_INPUT', message: err?.message || 'Paramètres invalides' } });

  server.get('/api/v1/admin/behavior/overview', admin, async (request, reply) => {
    let r;
    try {
      r = parseRange(request.query);
    } catch (e) {
      return bad(reply, e);
    }
    const cfg = await settings();
    const cur = await loadPeriod(r.from, r.to, r, cfg.engagedSeconds);
    const span = r.to.getTime() - r.from.getTime();
    const prevTo = new Date(r.from.getTime() - 1);
    const prev = r.compare ? await loadPeriod(new Date(prevTo.getTime() - span), prevTo, r, cfg.engagedSeconds) : null;
    const curO = overview(cur.rows, cur.sessions);
    const prevO = prev ? overview(prev.rows, prev.sessions) : null;
    const [leads, audits, catalog] = await Promise.all([
      prisma.clientLead.count({ where: { deletedAt: null, createdAt: { gte: r.from, lte: r.to } } }),
      prisma.auditInquiry.count({ where: { deletedAt: null, createdAt: { gte: r.from, lte: r.to } } }),
      pageCatalog()
    ]);
    const pages = pageStats(cur.rows, cur.sessions);
    return reply.send({
      success: true,
      data: {
        range: { from: r.from, to: r.to },
        metrics: curO,
        previous: prevO,
        deltas: prevO ? Object.fromEntries(Object.entries(curO).map(([k, v]) => [k, delta(v as number, (prevO as any)[k])])) : null,
        leads: { clientLeads: leads, auditRequests: audits },
        trend: dailyTrend(cur.rows, cur.sessions, r.from, r.to),
        topLandingPages: topBy(cur.sessions, (s) => s.entryPage, 10).map((x) => ({
          path: x.key,
          title: catalog.get(x.key)?.title || null,
          sessions: x.count,
          conversions: cur.sessions.filter((s) => s.entryPage === x.key && s.converted).length
        })),
        topPages: pages.slice(0, 10).map((p) => ({ ...p, title: catalog.get(p.path)?.title || null })),
        sources: topBy(cur.sessions, (s) => s.source, 10).map((x) => ({
          source: x.key,
          sessions: x.count,
          conversions: cur.sessions.filter((s) => s.source === x.key && s.converted).length
        })),
        conversions: conversionStats(cur.rows, cur.sessions).byName,
        truncated: cur.truncated
      }
    });
  });

  server.get('/api/v1/admin/behavior/pages', admin, async (request, reply) => {
    let r;
    try {
      r = parseRange(request.query);
    } catch (e) {
      return bad(reply, e);
    }
    const cfg = await settings();
    const { rows, sessions } = await loadPeriod(r.from, r.to, { source: r.source, device: r.device }, cfg.engagedSeconds);
    const [catalog, gsc] = await Promise.all([pageCatalog(), gscByUrl(r.from, r.to)]);
    const stats = new Map(pageStats(rows, sessions).map((p) => [p.path, p]));
    const paths = new Set([...catalog.keys(), ...stats.keys()]);
    const empty = { pageViews: 0, visitors: 0, sessions: 0, entries: 0, engagementRate: 0, ctaClicks: 0, conversions: 0, conversionRate: 0, landingConversions: 0, organicEntries: 0 };
    const list = [...paths].map((path) => {
      const meta = catalog.get(path);
      const s = stats.get(path);
      const g = gsc.get(`${SITE}${path}`);
      return {
        title: meta?.title || null,
        pageType: meta?.pageType || (/^\/(en\/)?blog\/./.test(path) ? 'blog_article' : 'other'),
        cluster: meta?.cluster || null,
        keyword: meta?.keyword || null,
        language: meta?.language || (path.startsWith('/en/') ? 'en' : 'fr'),
        indexable: meta?.indexable ?? false,
        inCatalog: Boolean(meta),
        ...empty,
        ...(s || {}),
        path,
        gscClicks: g?.clicks ?? null,
        gscImpressions: g?.impressions ?? null
      };
    });
    const filtered = r.pageType ? list.filter((p) => p.pageType === r.pageType) : list;
    filtered.sort((a, b) => b.pageViews - a.pageViews || a.path.localeCompare(b.path));
    return reply.send({ success: true, data: { pages: filtered, gscConnected: gsc.size > 0 } });
  });

  server.get('/api/v1/admin/behavior/pages/detail', admin, async (request, reply) => {
    let r;
    let path = '';
    try {
      r = parseRange(request.query);
      path = z.string().startsWith('/').max(255).parse((request.query as any).path);
    } catch (e) {
      return bad(reply, e);
    }
    const cfg = await settings();
    const { rows, sessions } = await loadPeriod(r.from, r.to, r, cfg.engagedSeconds);
    const withPage = sessions.filter((s) => s.pages.includes(path));
    const pageRows = rows.filter((x) => x.path === path);
    return reply.send({
      success: true,
      data: {
        path,
        meta: (await pageCatalog()).get(path) || null,
        stats: pageStats(rows, sessions).find((p) => p.path === path) || null,
        scroll: scrollDepth(rows, path),
        events: eventStats(pageRows, sessions).filter((e) => e.name !== 'page_view'),
        sources: topBy(withPage, (s) => s.source, 8),
        devices: topBy(withPage, (s) => s.device, 3),
        nextPages: transitions(withPage, 50).filter((t) => t.from === path).slice(0, 8),
        previousPages: transitions(withPage, 50).filter((t) => t.to === path).slice(0, 8),
        sessions: withPage.slice(0, 20).map(sessionRow)
      }
    });
  });

  server.get('/api/v1/admin/behavior/sessions', admin, async (request, reply) => {
    let r;
    try {
      r = parseRange(request.query);
    } catch (e) {
      return bad(reply, e);
    }
    const q = request.query as { converted?: string; page?: string; path?: string };
    const cfg = await settings();
    let { sessions } = await loadPeriod(r.from, r.to, r, cfg.engagedSeconds);
    if (q.converted === '1') sessions = sessions.filter((s) => s.converted);
    if (q.path) sessions = sessions.filter((s) => s.pages.includes(q.path!));
    const page = Math.max(1, Number(q.page) || 1);
    return reply.send({
      success: true,
      data: { total: sessions.length, page, pageSize: 50, sessions: sessions.slice((page - 1) * 50, page * 50).map(sessionRow), openreplayUrl: cfg.openreplayUrl }
    });
  });

  server.get('/api/v1/admin/behavior/sessions/:id', admin, async (request, reply) => {
    const id = z.string().max(64).safeParse((request.params as any).id);
    if (!id.success) return bad(reply, null);
    const rows = await prisma.pageAnalyticsEvent.findMany({ where: { sessionId: id.data }, orderBy: { createdAt: 'asc' }, select: SELECT });
    if (!rows.length) return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    const cfg = await settings();
    const [s] = buildSessions(rows, cfg.engagedSeconds);
    const [lead, audit] = await Promise.all([
      prisma.clientLead.findFirst({ where: { analyticsSessionId: id.data }, select: { id: true, fullName: true, serviceInterest: true, status: true } }),
      prisma.auditInquiry.findFirst({ where: { analyticsSessionId: id.data }, select: { id: true, targetUrl: true, status: true } })
    ]);
    return reply.send({ success: true, data: { ...sessionRow(s), timeline: s.timeline, lead, audit, openreplayUrl: cfg.openreplayUrl } });
  });

  server.get('/api/v1/admin/behavior/journeys', admin, async (request, reply) => {
    let r;
    try {
      r = parseRange(request.query);
    } catch (e) {
      return bad(reply, e);
    }
    const cfg = await settings();
    const { sessions } = await loadPeriod(r.from, r.to, r, cfg.engagedSeconds);
    const exits = topBy(sessions, (s) => s.exitPage, 10);
    return reply.send({
      success: true,
      data: {
        sessions: sessions.length,
        paths: journeys(sessions, 4, 25),
        transitions: transitions(sessions, 30),
        entries: topBy(sessions, (s) => s.entryPage, 10).map((x) => ({ ...x, converted: sessions.filter((s) => s.entryPage === x.key && s.converted).length })),
        exits,
        converting: sessions.filter((s) => s.converted).slice(0, 15).map(sessionRow)
      }
    });
  });

  server.get('/api/v1/admin/behavior/events', admin, async (request, reply) => {
    let r;
    try {
      r = parseRange(request.query);
    } catch (e) {
      return bad(reply, e);
    }
    const q = request.query as { path?: string; name?: string };
    const cfg = await settings();
    const { rows, sessions } = await loadPeriod(r.from, r.to, r, cfg.engagedSeconds);
    let filtered = rows;
    if (q.path) filtered = filtered.filter((x) => x.path === q.path);
    if (q.name) filtered = filtered.filter((x) => x.eventName === q.name);
    return reply.send({
      success: true,
      data: {
        events: eventStats(filtered, sessions),
        catalog: Object.entries(EVENT_KINDS).map(([name, [category, kind]]) => ({ name, category, kind }))
      }
    });
  });

  server.get('/api/v1/admin/behavior/conversions', admin, async (request, reply) => {
    let r;
    try {
      r = parseRange(request.query);
    } catch (e) {
      return bad(reply, e);
    }
    const cfg = await settings();
    const { rows, sessions } = await loadPeriod(r.from, r.to, r, cfg.engagedSeconds);
    const [leads, audits] = await Promise.all([
      prisma.clientLead.findMany({
        where: { deletedAt: null, createdAt: { gte: r.from, lte: r.to } },
        orderBy: { createdAt: 'desc' },
        take: 50,
        select: { id: true, createdAt: true, serviceInterest: true, landingPage: true, utmSource: true, referrer: true, status: true, analyticsSessionId: true }
      }),
      prisma.auditInquiry.count({ where: { deletedAt: null, createdAt: { gte: r.from, lte: r.to } } })
    ]);
    return reply.send({
      success: true,
      data: {
        ...conversionStats(rows, sessions),
        sessions: sessions.length,
        conversionRate: overview(rows, sessions).conversionRate,
        leads: leads.map((l) => ({ ...l, tracked: Boolean(l.analyticsSessionId) })),
        leadsTotal: leads.length,
        auditRequests: audits
      }
    });
  });

  server.get('/api/v1/admin/behavior/heatmaps', admin, async (request, reply) => {
    let r;
    try {
      r = parseRange(request.query);
    } catch (e) {
      return bad(reply, e);
    }
    const path = (request.query as any).path as string | undefined;
    const cfg = await settings();
    const { rows, sessions } = await loadPeriod(r.from, r.to, r, cfg.engagedSeconds);
    const catalog = await pageCatalog();
    const candidates = pageStats(rows, sessions)
      .slice(0, 40)
      .map((p) => ({ path: p.path, title: catalog.get(p.path)?.title || null, pageType: catalog.get(p.path)?.pageType || null, pageViews: p.pageViews }));
    if (!path) return reply.send({ success: true, data: { candidates, openreplayUrl: cfg.openreplayUrl } });
    const pageRows = rows.filter((x) => x.path === path);
    const clicks = pageRows.filter((x) => /_click$/.test(x.eventName));
    const label = (x: EventRow) => String((x.properties as any)?.label || (x.properties as any)?.href || x.eventName).slice(0, 80);
    const views = pageRows.filter((x) => x.eventName === 'page_view').length;
    return reply.send({
      success: true,
      data: {
        candidates,
        openreplayUrl: cfg.openreplayUrl,
        path,
        views,
        scroll: scrollDepth(rows, path),
        clickTargets: topBy(clicks, (x) => `${x.eventName}\u0000${label(x)}`, 25).map((x) => {
          const [event, text] = x.key.split('\u0000');
          return { event, label: text, clicks: x.count, perHundredViews: views ? Math.round((x.count / views) * 1000) / 10 : 0 };
        }),
        sectionsSeen: topBy(pageRows.filter((x) => x.eventName === 'section_view'), (x) => String((x.properties as any)?.section || '?'), 20).map((x) => ({
          section: x.key,
          views: x.count,
          rate: views ? Math.round((x.count / views) * 1000) / 10 : 0
        })),
        devices: topBy(sessions.filter((s) => s.pages.includes(path)), (s) => s.device, 3)
      }
    });
  });

  // ---------------------------------------------------------------- funnels
  server.get('/api/v1/admin/behavior/funnels', admin, async (_request, reply) => {
    const funnels = await prisma.analyticsFunnel.findMany({ orderBy: { createdAt: 'asc' } });
    return reply.send({ success: true, data: { funnels, templates: FUNNEL_TEMPLATES } });
  });
  server.post('/api/v1/admin/behavior/funnels', admin, async (request, reply) => {
    const p = funnelSchema.safeParse(request.body);
    if (!p.success) return bad(reply, { message: p.error.issues[0]?.message });
    const f = await prisma.analyticsFunnel.create({ data: { name: p.data.name, steps: p.data.steps, filters: p.data.filters || {} } });
    return reply.status(201).send({ success: true, data: f });
  });
  server.put('/api/v1/admin/behavior/funnels/:id', admin, async (request, reply) => {
    const id = z.string().uuid().safeParse((request.params as any).id);
    const p = funnelSchema.safeParse(request.body);
    if (!id.success || !p.success) return bad(reply, { message: p.success ? 'id' : p.error.issues[0]?.message });
    const f = await prisma.analyticsFunnel.update({ where: { id: id.data }, data: { name: p.data.name, steps: p.data.steps, filters: p.data.filters || {} } }).catch(() => null);
    return f ? reply.send({ success: true, data: f }) : reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
  });
  server.delete('/api/v1/admin/behavior/funnels/:id', admin, async (request, reply) => {
    const id = z.string().uuid().safeParse((request.params as any).id);
    if (!id.success) return bad(reply, null);
    await prisma.analyticsFunnel.delete({ where: { id: id.data } }).catch(() => null);
    return reply.send({ success: true });
  });
  server.get('/api/v1/admin/behavior/funnels/:id/evaluate', admin, async (request, reply) => {
    let r;
    try {
      r = parseRange(request.query);
    } catch (e) {
      return bad(reply, e);
    }
    const id = z.string().uuid().safeParse((request.params as any).id);
    if (!id.success) return bad(reply, null);
    const f = await prisma.analyticsFunnel.findUnique({ where: { id: id.data } });
    if (!f) return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    const filters = (f.filters || {}) as { source?: string; pageType?: string };
    const cfg = await settings();
    const { sessions } = await loadPeriod(r.from, r.to, { source: r.source || filters.source, pageType: r.pageType || filters.pageType, device: r.device }, cfg.engagedSeconds);
    const steps = evaluateFunnel(sessions, f.steps as unknown as FunnelStep[]);
    const first = steps[0]?.sessions || 0;
    const last = steps[steps.length - 1]?.sessions || 0;
    return reply.send({ success: true, data: { funnel: f, steps, sessions: sessions.length, overallRate: first ? Math.round((last / first) * 1000) / 10 : 0 } });
  });

  // ---------------------------------------------------------------- settings
  server.get('/api/v1/admin/behavior/settings', admin, async (_request, reply) => {
    const [cfg, oldest, total, consents] = await Promise.all([
      settings(),
      prisma.pageAnalyticsEvent.findFirst({ orderBy: { createdAt: 'asc' }, select: { createdAt: true } }),
      prisma.pageAnalyticsEvent.count({ where: { sessionId: { not: null } } }),
      prisma.consentLog.count()
    ]);
    return reply.send({ success: true, data: { ...cfg, oldestEvent: oldest?.createdAt || null, trackedEvents: total, consentLogs: consents } });
  });
  server.put('/api/v1/admin/behavior/settings', admin, async (request, reply) => {
    const p = z
      .object({
        retentionDays: z.number().int().min(30).max(1095),
        engagedSeconds: z.number().int().min(5).max(120),
        openreplayUrl: z.union([z.literal(''), z.string().url().startsWith('https://').max(255)])
      })
      .safeParse(request.body);
    if (!p.success) return bad(reply, { message: p.error.issues[0]?.message });
    const data = { retentionDays: p.data.retentionDays, engagedSeconds: p.data.engagedSeconds, openreplayUrl: p.data.openreplayUrl || null };
    await prisma.analyticsSetting.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } });
    return reply.send({ success: true, data: await settings() });
  });
};

/** Daily purge of events older than the configured retention (privacy by default). */
export function scheduleAnalyticsRetention(log: (msg: string) => void) {
  const run = async () => {
    try {
      const days = (await prisma.analyticsSetting.findUnique({ where: { id: 1 } }))?.retentionDays ?? 395;
      const cutoff = new Date(Date.now() - days * 86400000);
      const res = await prisma.pageAnalyticsEvent.deleteMany({ where: { createdAt: { lt: cutoff } } });
      if (res.count) log(`analytics retention: ${res.count} event(s) older than ${days} days deleted`);
    } catch (e: any) {
      log(`analytics retention failed: ${e?.message || e}`);
    }
  };
  setTimeout(run, 60_000).unref();
  setInterval(run, 24 * 60 * 60 * 1000).unref();
}
