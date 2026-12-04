/**
 * Single authoritative snapshot builder for Analytics & Behavior exports (PDF + Excel + ZIP).
 * Reuses behaviorMetrics.ts and behaviorQuery.ts so exported metrics always match the admin UI.
 */
import { z } from 'zod';
import { prisma } from '../plugins/db.js';
import {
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
  type Overview,
  type PageStat,
  type SessionSummary
} from '../utils/behaviorMetrics.js';
import {
  getBehaviorSettings,
  loadBehaviorPeriod,
  loadGscByUrl,
  loadPageCatalog,
  parseBehaviorRange,
  SITE_ORIGIN,
  toSessionRow,
  type CatalogPageMeta
} from './behaviorQuery.js';
import {
  DEVICE_LABEL,
  EVENT_LABEL,
  fmtPctFr,
  SOURCE_LABEL
} from '../utils/behaviorExportLabels.js';

export const EXPORT_SECTIONS = [
  'overview',
  'pages',
  'sessions',
  'heatmaps',
  'funnels',
  'journeys',
  'events',
  'conversions'
] as const;

export type ExportSection = (typeof EXPORT_SECTIONS)[number];
export type ExportScope = 'full' | 'current_view';

export const MAX_EXPORT_SESSIONS = 5000;

export const behaviorExportRequestSchema = z
  .object({
    from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date de début invalide (YYYY-MM-DD)').optional(),
    to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date de fin invalide (YYYY-MM-DD)').optional(),
    source: z.string().max(20).optional(),
    pageType: z.string().max(30).optional(),
    device: z.string().max(10).optional(),
    compare: z.boolean().default(true),
    scope: z.enum(['full', 'current_view']).default('full'),
    currentView: z.enum(EXPORT_SECTIONS).default('overview'),
    sections: z.array(z.enum(EXPORT_SECTIONS)).min(1).max(8).optional(),
    selectedHeatmapPath: z.string().startsWith('/').max(255).optional(),
    selectedFunnelId: z.string().uuid().optional()
  })
  .superRefine((val, ctx) => {
    if (val.from && val.to) {
      const f = new Date(`${val.from}T00:00:00.000Z`);
      const t = new Date(`${val.to}T23:59:59.999Z`);
      if (Number.isNaN(f.getTime()) || Number.isNaN(t.getTime()) || f > t) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Période invalide : la date de début doit précéder la date de fin.',
          path: ['from']
        });
      }
    }
  });

export type BehaviorExportRequest = z.infer<typeof behaviorExportRequestSchema>;

export interface ExportPageItem extends PageStat {
  title: string | null;
  pageType: string;
  cluster: string | null;
  keyword: string | null;
  language: string;
  indexable: boolean;
  inCatalog: boolean;
  gscClicks: number | null;
  gscImpressions: number | null;
}

export interface ExportHeatmapItem {
  path: string;
  title: string | null;
  views: number;
  scroll: { views: number; steps: Array<{ step: number; reached: number; rate: number }> };
  clickTargets: Array<{ event: string; label: string; clicks: number; perHundredViews: number }>;
  sectionsSeen: Array<{ section: string; views: number; rate: number }>;
  devices: Array<{ key: string; count: number }>;
}

export interface ExportFunnelItem {
  id: string;
  name: string;
  filters: { source?: string; pageType?: string } | null;
  sessions: number;
  overallRate: number;
  steps: Array<FunnelStep & { sessions: number; fromPrevious: number; dropOff: number; fromStart: number }>;
}

export interface ExportLeadItem {
  id: string;
  createdAt: Date;
  serviceInterest: string;
  landingPage: string | null;
  utmSource: string | null;
  referrer: string | null;
  status: string;
  analyticsSessionId: string | null;
  tracked: boolean;
}

export interface BehaviorExportSnapshot {
  meta: {
    generatedAt: Date;
    from: string;
    to: string;
    days: number;
    compare: boolean;
    comparisonRange: { from: string; to: string } | null;
    filters: { source: string | null; device: string | null; pageType: string | null };
    scope: ExportScope;
    currentView: ExportSection;
    sections: ExportSection[];
    truncated: boolean;
    sessionsCapped: boolean;
    totalSessions: number;
    gscConnected: boolean;
    settings: {
      engagedSeconds: number;
      retentionDays: number;
      openreplayConfigured: boolean;
    };
    brand: {
      name: string;
      tagline: string;
      website: string;
    };
  };
  overview: {
    metrics: Overview;
    previous: Overview | null;
    deltas: Record<string, number | null> | null;
    leads: { clientLeads: number; auditRequests: number };
    trend: Array<{ date: string; pageViews: number; sessions: number; conversions: number }>;
    sources: Array<{ source: string; sessions: number; share: number; conversions: number; conversionRate: number }>;
    devices: Array<{ device: string; sessions: number; share: number; conversions: number; conversionRate: number }>;
    browsers: Array<{ browser: string; sessions: number; share: number }>;
    topLandingPages: Array<{ path: string; title: string | null; sessions: number; conversions: number; conversionRate: number }>;
    insights: string[];
  };
  pages: ExportPageItem[];
  sessions: ReturnType<typeof toSessionRow>[];
  heatmaps: ExportHeatmapItem[];
  funnels: ExportFunnelItem[];
  journeys: {
    sessions: number;
    paths: Array<{ pages: string[]; sessions: number; converted: number; conversionRate: number }>;
    transitions: Array<{ from: string; to: string; count: number }>;
    entries: Array<{ key: string; count: number; converted: number }>;
    exits: Array<{ key: string; count: number }>;
    convertingSessions: ReturnType<typeof toSessionRow>[];
  };
  events: ReturnType<typeof eventStats>;
  conversions: {
    byName: Array<{ name: string; count: number; kind: string }>;
    starts: number;
    attempts: number;
    successes: number;
    sessions: number;
    conversionRate: number;
    byLandingPage: Array<{ key: string; count: number }>;
    bySource: Array<{ key: string; count: number }>;
    leads: ExportLeadItem[];
    auditRequests: number;
  };
}

export function resolveExportSections(
  scope: ExportScope,
  currentView: ExportSection,
  requested?: ExportSection[]
): ExportSection[] {
  if (scope === 'current_view') {
    return currentView === 'overview' ? ['overview'] : ['overview', currentView];
  }
  if (requested && requested.length > 0) {
    const set = new Set(requested);
    return EXPORT_SECTIONS.filter((s) => set.has(s));
  }
  return [...EXPORT_SECTIONS];
}

/**
 * Produces 3–5 deterministic, evidence-backed French executive bullets (zero emojis).
 */
export function buildExecutiveInsights(input: {
  metrics: Overview;
  deltas: Record<string, number | null> | null;
  sources: Array<{ source: string; sessions: number; share: number; conversions: number; conversionRate: number }>;
  devices: Array<{ device: string; sessions: number; share: number; conversions: number; conversionRate: number }>;
  topLandingPages: Array<{ path: string; title: string | null; sessions: number; conversions: number; conversionRate: number }>;
  leads: { clientLeads: number; auditRequests: number };
}): string[] {
  const { metrics, deltas, sources, devices, topLandingPages, leads } = input;
  if (metrics.sessions === 0) {
    return [
      'Aucune session consentie enregistrée sur cette période et ces filtres.',
      'Les visites apparaissent uniquement après acceptation des cookies analytiques par le visiteur.',
      leads.clientLeads + leads.auditRequests > 0
        ? `${leads.clientLeads + leads.auditRequests} demande(s) CRM enregistrée(s) en base sans session analytique associée.`
        : 'Aucune demande CRM enregistrée en base sur cette période.'
    ];
  }

  const lines: string[] = [];
  const deltaText =
    deltas?.sessions !== null && deltas?.sessions !== undefined
      ? ` (${deltas.sessions > 0 ? '+' : ''}${deltas.sessions} % vs période précédente)`
      : '';
  lines.push(
    `Volume global : ${metrics.sessions} session(s) suivie(s) pour ${metrics.visitors} visiteur(s) unique(s) et ${metrics.pageViews} page(s) vue(s)${deltaText}.`
  );

  const topSource = sources[0];
  if (topSource) {
    lines.push(
      `Canal dominant : ${SOURCE_LABEL[topSource.source] || topSource.source} représente ${fmtPctFr(topSource.share)} du trafic (${topSource.sessions} session(s), ${topSource.conversions} conversion(s)).`
    );
  }

  const topConvertingLanding =
    [...topLandingPages].sort((a, b) => b.conversions - a.conversions || b.sessions - a.sessions)[0];
  if (topConvertingLanding && topConvertingLanding.conversions > 0) {
    lines.push(
      `Meilleure page d’entrée : ${topConvertingLanding.path} génère ${topConvertingLanding.conversions} conversion(s) sur ${topConvertingLanding.sessions} session(s) (${fmtPctFr(topConvertingLanding.conversionRate)}).`
    );
  } else if (topLandingPages[0]) {
    lines.push(
      `Principale porte d’entrée : ${topLandingPages[0].path} capte ${topLandingPages[0].sessions} session(s) sur la période.`
    );
  }

  lines.push(
    `Qualité d’engagement : ${fmtPctFr(metrics.engagementRate)} de sessions engagées et ${fmtPctFr(metrics.bounceRate)} de taux de rebond.`
  );

  if (metrics.intents > 0 || metrics.conversions > 0) {
    lines.push(
      `Signaux commerciaux : ${metrics.conversions} conversion(s) serveur confirmée(s) (${fmtPctFr(metrics.conversionRate)}) et ${metrics.intents} intention(s) de contact (WhatsApp, e-mail, téléphone).`
    );
  } else if (devices[0]) {
    lines.push(
      `Répartition appareil : ${DEVICE_LABEL[devices[0].device] || devices[0].device} concentre ${fmtPctFr(devices[0].share)} des sessions.`
    );
  }

  return lines.slice(0, 5);
}

const ratioPct = (part: number, total: number) => (total ? Math.round((part / total) * 1000) / 10 : 0);

function buildHeatmapForPath(rows: EventRow[], sessions: SessionSummary[], path: string, title: string | null): ExportHeatmapItem {
  const pageRows = rows.filter((x) => x.path === path);
  const views = pageRows.filter((x) => x.eventName === 'page_view').length;
  const clicks = pageRows.filter((x) => /_click$/.test(x.eventName));
  const labelOf = (x: EventRow) =>
    String((x.properties as Record<string, unknown> | null)?.label || (x.properties as Record<string, unknown> | null)?.href || x.eventName).slice(0, 80);

  return {
    path,
    title,
    views,
    scroll: scrollDepth(rows, path),
    clickTargets: topBy(clicks, (x) => `${x.eventName}\u0000${labelOf(x)}`, 15).map((x) => {
      const [event, text] = x.key.split('\u0000');
      return {
        event,
        label: text,
        clicks: x.count,
        perHundredViews: views ? Math.round((x.count / views) * 1000) / 10 : 0
      };
    }),
    sectionsSeen: topBy(
      pageRows.filter((x) => x.eventName === 'section_view'),
      (x) => String((x.properties as Record<string, unknown> | null)?.section || '?'),
      15
    ).map((x) => ({
      section: x.key,
      views: x.count,
      rate: views ? Math.round((x.count / views) * 1000) / 10 : 0
    })),
    devices: topBy(sessions.filter((s) => s.pages.includes(path)), (s) => s.device, 3)
  };
}

export async function buildBehaviorExportSnapshot(rawInput: BehaviorExportRequest): Promise<BehaviorExportSnapshot> {
  const input = behaviorExportRequestSchema.parse(rawInput);
  const r = parseBehaviorRange(input);
  const cfg = await getBehaviorSettings();

  const cur = await loadBehaviorPeriod(r.from, r.to, r, cfg.engagedSeconds);
  const span = r.to.getTime() - r.from.getTime();
  const prevTo = new Date(r.from.getTime() - 1);
  const prevFrom = new Date(prevTo.getTime() - span);
  const prev = r.compare ? await loadBehaviorPeriod(prevFrom, prevTo, r, cfg.engagedSeconds) : null;

  const curMetrics = overview(cur.rows, cur.sessions);
  const prevMetrics = prev ? overview(prev.rows, prev.sessions) : null;
  const deltas = prevMetrics
    ? Object.fromEntries(
        Object.entries(curMetrics).map(([k, v]) => [k, delta(v as number, (prevMetrics as unknown as Record<string, number>)[k])])
      )
    : null;

  const [clientLeadsCount, auditRequestsCount, leadsRows, catalog, gsc, rawFunnels] = await Promise.all([
    prisma.clientLead.count({ where: { deletedAt: null, createdAt: { gte: r.from, lte: r.to } } }),
    prisma.auditInquiry.count({ where: { deletedAt: null, createdAt: { gte: r.from, lte: r.to } } }),
    prisma.clientLead.findMany({
      where: { deletedAt: null, createdAt: { gte: r.from, lte: r.to } },
      orderBy: { createdAt: 'desc' },
      take: 250,
      select: {
        id: true,
        createdAt: true,
        serviceInterest: true,
        landingPage: true,
        utmSource: true,
        referrer: true,
        status: true,
        analyticsSessionId: true
      }
    }),
    loadPageCatalog(),
    loadGscByUrl(r.from, r.to),
    prisma.analyticsFunnel.findMany({ orderBy: { createdAt: 'asc' } })
  ]);

  const sections = resolveExportSections(input.scope, input.currentView, input.sections);
  const days = Math.max(1, Math.round((r.to.getTime() - r.from.getTime() + 1) / 86400000));

  // Pages (respects source + device filters, and applies pageType filter consistently with UI)
  const pagePeriod =
    r.pageType ? await loadBehaviorPeriod(r.from, r.to, { source: r.source, device: r.device }, cfg.engagedSeconds) : cur;
  const statsMap = new Map(pageStats(pagePeriod.rows, pagePeriod.sessions).map((p) => [p.path, p]));
  const allPaths = new Set([...catalog.keys(), ...statsMap.keys()]);
  const emptyPageStats = {
    pageViews: 0,
    visitors: 0,
    sessions: 0,
    entries: 0,
    engagementRate: 0,
    ctaClicks: 0,
    conversions: 0,
    conversionRate: 0,
    landingConversions: 0,
    organicEntries: 0
  };
  const allPages: ExportPageItem[] = [...allPaths]
    .map((path) => {
      const meta: CatalogPageMeta | undefined = catalog.get(path);
      const s = statsMap.get(path);
      const g = gsc.get(`${SITE_ORIGIN}${path}`);
      return {
        title: meta?.title || null,
        pageType: meta?.pageType || (/^\/(en\/)?blog\/./.test(path) ? 'blog_article' : 'other'),
        cluster: meta?.cluster || null,
        keyword: meta?.keyword || null,
        language: meta?.language || (path.startsWith('/en/') ? 'en' : 'fr'),
        indexable: meta?.indexable ?? false,
        inCatalog: Boolean(meta),
        ...emptyPageStats,
        ...(s || {}),
        path,
        gscClicks: g?.clicks ?? null,
        gscImpressions: g?.impressions ?? null
      };
    })
    .filter((p) => !r.pageType || p.pageType === r.pageType)
    .sort((a, b) => b.pageViews - a.pageViews || a.path.localeCompare(b.path));

  // Sources, devices, browsers, top landing pages
  const totalSessions = cur.sessions.length;
  const sources = topBy(cur.sessions, (s) => s.source, 10).map((x) => {
    const conv = cur.sessions.filter((s) => s.source === x.key && s.converted).length;
    return {
      source: x.key,
      sessions: x.count,
      share: ratioPct(x.count, totalSessions),
      conversions: conv,
      conversionRate: ratioPct(conv, x.count)
    };
  });

  const devices = topBy(cur.sessions, (s) => s.device, 10).map((x) => {
    const conv = cur.sessions.filter((s) => s.device === x.key && s.converted).length;
    return {
      device: x.key,
      sessions: x.count,
      share: ratioPct(x.count, totalSessions),
      conversions: conv,
      conversionRate: ratioPct(conv, x.count)
    };
  });

  const browsers = topBy(cur.sessions, (s) => s.browser, 10).map((x) => ({
    browser: x.key,
    sessions: x.count,
    share: ratioPct(x.count, totalSessions)
  }));

  const topLandingPages = topBy(cur.sessions, (s) => s.entryPage, 10).map((x) => {
    const conv = cur.sessions.filter((s) => s.entryPage === x.key && s.converted).length;
    return {
      path: x.key,
      title: catalog.get(x.key)?.title || null,
      sessions: x.count,
      conversions: conv,
      conversionRate: ratioPct(conv, x.count)
    };
  });

  // Heatmaps: selected path first (if provided), then top viewed pages up to 5
  const rankedPaths = pageStats(cur.rows, cur.sessions).map((p) => p.path);
  const heatmapPaths: string[] = [];
  if (input.selectedHeatmapPath) heatmapPaths.push(input.selectedHeatmapPath);
  for (const p of rankedPaths) {
    if (heatmapPaths.length >= 5) break;
    if (!heatmapPaths.includes(p)) heatmapPaths.push(p);
  }
  const heatmaps = heatmapPaths.map((p) => buildHeatmapForPath(cur.rows, cur.sessions, p, catalog.get(p)?.title || null));

  // Funnels
  const orderedFunnels = [...rawFunnels].sort((a, b) => {
    if (input.selectedFunnelId) {
      if (a.id === input.selectedFunnelId) return -1;
      if (b.id === input.selectedFunnelId) return 1;
    }
    return 0;
  });
  const funnelsToEvaluate =
    input.scope === 'current_view' && input.currentView === 'funnels' && input.selectedFunnelId
      ? orderedFunnels.filter((f) => f.id === input.selectedFunnelId)
      : orderedFunnels;

  const funnels: ExportFunnelItem[] = [];
  for (const f of funnelsToEvaluate) {
    const ff = (f.filters || {}) as { source?: string; pageType?: string };
    const effectiveFilter = {
      source: r.source || ff.source,
      pageType: r.pageType || ff.pageType,
      device: r.device
    };
    const needSeparate =
      effectiveFilter.source !== r.source || effectiveFilter.pageType !== r.pageType || effectiveFilter.device !== r.device;
    const fPeriod = needSeparate ? await loadBehaviorPeriod(r.from, r.to, effectiveFilter, cfg.engagedSeconds) : cur;
    const steps = evaluateFunnel(fPeriod.sessions, f.steps as unknown as FunnelStep[]);
    const first = steps[0]?.sessions || 0;
    const last = steps[steps.length - 1]?.sessions || 0;
    funnels.push({
      id: f.id,
      name: f.name,
      filters: ff,
      sessions: fPeriod.sessions.length,
      overallRate: first ? Math.round((last / first) * 1000) / 10 : 0,
      steps
    });
  }

  const convStats = conversionStats(cur.rows, cur.sessions);
  const insights = buildExecutiveInsights({
    metrics: curMetrics,
    deltas,
    sources,
    devices,
    topLandingPages,
    leads: { clientLeads: clientLeadsCount, auditRequests: auditRequestsCount }
  });

  return {
    meta: {
      generatedAt: new Date(),
      from: r.fromIso,
      to: r.toIso,
      days,
      compare: r.compare,
      comparisonRange: r.compare
        ? { from: prevFrom.toISOString().slice(0, 10), to: prevTo.toISOString().slice(0, 10) }
        : null,
      filters: {
        source: r.source || null,
        device: r.device || null,
        pageType: r.pageType || null
      },
      scope: input.scope,
      currentView: input.currentView,
      sections,
      truncated: cur.truncated,
      sessionsCapped: totalSessions > MAX_EXPORT_SESSIONS,
      totalSessions,
      gscConnected: gsc.size > 0,
      settings: {
        engagedSeconds: cfg.engagedSeconds,
        retentionDays: cfg.retentionDays,
        openreplayConfigured: Boolean(cfg.openreplayUrl)
      },
      brand: {
        name: 'Y.CHOURAICHI',
        tagline: 'SEO & Web Engineering',
        website: SITE_ORIGIN
      }
    },
    overview: {
      metrics: curMetrics,
      previous: prevMetrics,
      deltas,
      leads: { clientLeads: clientLeadsCount, auditRequests: auditRequestsCount },
      trend: dailyTrend(cur.rows, cur.sessions, r.from, r.to),
      sources,
      devices,
      browsers,
      topLandingPages,
      insights
    },
    pages: allPages,
    sessions: cur.sessions.slice(0, MAX_EXPORT_SESSIONS).map(toSessionRow),
    heatmaps,
    funnels,
    journeys: {
      sessions: totalSessions,
      paths: journeys(cur.sessions, 4, 25),
      transitions: transitions(cur.sessions, 30),
      entries: topBy(cur.sessions, (s) => s.entryPage, 10).map((x) => ({
        ...x,
        converted: cur.sessions.filter((s) => s.entryPage === x.key && s.converted).length
      })),
      exits: topBy(cur.sessions, (s) => s.exitPage, 10),
      convertingSessions: cur.sessions.filter((s) => s.converted).slice(0, 15).map(toSessionRow)
    },
    events: eventStats(cur.rows, cur.sessions),
    conversions: {
      byName: convStats.byName,
      starts: convStats.starts,
      attempts: convStats.attempts,
      successes: convStats.successes,
      sessions: totalSessions,
      conversionRate: curMetrics.conversionRate,
      byLandingPage: convStats.byLandingPage,
      bySource: convStats.bySource,
      leads: leadsRows.map((l) => ({ ...l, tracked: Boolean(l.analyticsSessionId) })),
      auditRequests: auditRequestsCount
    }
  };
}

export { EVENT_LABEL };
