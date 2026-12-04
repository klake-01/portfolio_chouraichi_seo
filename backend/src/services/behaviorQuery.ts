/**
 * Shared Prisma queries and filter parsers used by both the live behavior API routes
 * and the Analytics & Behavior ZIP/PDF/Excel export pipeline so UI and exports stay identical.
 */
import { z } from 'zod';
import { prisma } from '../plugins/db.js';
import { buildSessions, type EventRow, type SessionSummary } from '../utils/behaviorMetrics.js';
import { buildArticleUrlPath } from '../utils/articleUtils.js';
import { normalizeGscUrlToPath } from '../utils/gscUtils.js';

export const SITE_ORIGIN = 'https://www.yassinechouraichi.com';
export const MAX_BEHAVIOR_ROWS = 250_000;

export const rangeSchema = z.object({
  from: z.string().optional(),
  to: z.string().optional(),
  source: z.string().max(20).optional(),
  pageType: z.string().max(30).optional(),
  device: z.string().max(10).optional(),
  compare: z.union([z.enum(['0', '1']), z.boolean()]).optional()
});

export interface ParsedRange {
  from: Date;
  to: Date;
  fromIso: string;
  toIso: string;
  source?: string;
  pageType?: string;
  device?: string;
  compare: boolean;
}

export function parseBehaviorRange(q: unknown): ParsedRange {
  const p = rangeSchema.parse(q || {});
  const to = p.to ? new Date(`${p.to}T23:59:59.999Z`) : new Date();
  const from = p.from ? new Date(`${p.from}T00:00:00.000Z`) : new Date(to.getTime() - 27 * 86400000);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || from > to) {
    throw new Error('Période invalide');
  }
  const compare = typeof p.compare === 'boolean' ? p.compare : p.compare !== '0';
  return {
    from,
    to,
    fromIso: from.toISOString().slice(0, 10),
    toIso: to.toISOString().slice(0, 10),
    source: p.source || undefined,
    pageType: p.pageType || undefined,
    device: p.device || undefined,
    compare
  };
}

export const EVENT_SELECT = {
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

export async function loadBehaviorRows(from: Date, to: Date): Promise<EventRow[]> {
  return prisma.pageAnalyticsEvent.findMany({
    where: { createdAt: { gte: from, lte: to }, sessionId: { not: null } },
    orderBy: { createdAt: 'asc' },
    take: MAX_BEHAVIOR_ROWS,
    select: EVENT_SELECT
  });
}

export async function getBehaviorSettings() {
  const s = await prisma.analyticsSetting.findUnique({ where: { id: 1 } });
  return {
    retentionDays: s?.retentionDays ?? 395,
    engagedSeconds: s?.engagedSeconds ?? 10,
    openreplayUrl: s?.openreplayUrl || process.env.OPENREPLAY_DASHBOARD_URL || null,
    trackerConfigured: Boolean(process.env.OPENREPLAY_PROJECT_KEY)
  };
}

/** Rows + sessions for a period, with session-level filters (source, landing page type, device). */
export async function loadBehaviorPeriod(
  from: Date,
  to: Date,
  f: { source?: string; pageType?: string; device?: string },
  engagedSeconds: number
) {
  const all = await loadBehaviorRows(from, to);
  let sessions = buildSessions(all, engagedSeconds);
  if (f.source) sessions = sessions.filter((s) => s.source === f.source);
  if (f.device) sessions = sessions.filter((s) => s.device === f.device);
  if (f.pageType) sessions = sessions.filter((s) => s.landingPageType === f.pageType);
  const keep = new Set(sessions.map((s) => s.id));
  const rows = f.source || f.device || f.pageType ? all.filter((r) => r.sessionId && keep.has(r.sessionId)) : all;
  return { rows, sessions, truncated: all.length >= MAX_BEHAVIOR_ROWS };
}

export interface CatalogPageMeta {
  title: string;
  pageType: string;
  cluster: string | null;
  keyword: string | null;
  language: string;
  indexable: boolean;
}

/** Every page we know about (site pages + published articles), with SEO attributes. */
export async function loadPageCatalog(): Promise<Map<string, CatalogPageMeta>> {
  const [pages, articles] = await Promise.all([
    prisma.sitePage.findMany({
      where: { articleId: null },
      select: {
        urlPath: true,
        title: true,
        pageType: true,
        topicCluster: true,
        primaryKeyword: true,
        language: true,
        isIndexable: true,
        inSitemap: true
      }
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
    t === 'HOME'
      ? 'home'
      : t === 'MOTHER_HUB'
        ? /\/blog\/$/.test(path)
          ? 'blog_hub'
          : 'hub'
        : t === 'CONVERSION'
          ? /pricing|tarifs/.test(path)
            ? 'pricing'
            : 'conversion'
          : t === 'LEGAL'
            ? 'legal'
            : /pricing|tarifs/.test(path)
              ? 'pricing'
              : 'service';
  const map = new Map<string, CatalogPageMeta>();
  for (const p of pages) {
    map.set(p.urlPath, {
      title: p.title,
      pageType: typeOf(p.pageType, p.urlPath),
      cluster: p.topicCluster,
      keyword: p.primaryKeyword,
      language: p.language,
      indexable: p.isIndexable && p.inSitemap
    });
  }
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

/** Search Console clicks/impressions per URL, using page-level totals only (never double-counting page×query rows). */
export async function loadGscByUrl(from: Date, to: Date) {
  const defaultProp = await prisma.gscProperty.findFirst({
    where: { isDefault: true, connection: { status: 'CONNECTED' } },
    select: { id: true }
  });
  const baseWhere = {
    ...(defaultProp ? { propertyId: defaultProp.id } : {}),
    dateStart: { lte: to },
    dateEnd: { gte: from }
  };

  let rows = await prisma.gscPerformance.findMany({
    where: { ...baseWhere, queryText: null },
    select: { canonicalUrl: true, clicks: true, impressions: true, dateEnd: true },
    orderBy: { dateEnd: 'desc' }
  });
  if (!rows.length) {
    rows = await prisma.gscPerformance.findMany({
      where: baseWhere,
      select: { canonicalUrl: true, clicks: true, impressions: true, dateEnd: true },
      orderBy: { dateEnd: 'desc' }
    });
  }

  const latestEnd = rows[0]?.dateEnd?.getTime();
  const scoped = latestEnd ? rows.filter((r) => r.dateEnd.getTime() === latestEnd) : rows;
  const out = new Map<string, { clicks: number; impressions: number }>();

  for (const r of scoped) {
    const val = { clicks: r.clicks || 0, impressions: r.impressions || 0 };
    const prevExact = out.get(r.canonicalUrl);
    out.set(
      r.canonicalUrl,
      prevExact ? { clicks: prevExact.clicks + val.clicks, impressions: prevExact.impressions + val.impressions } : val
    );

    const normalizedUrl = `${SITE_ORIGIN}${normalizeGscUrlToPath(r.canonicalUrl)}`;
    if (normalizedUrl !== r.canonicalUrl) {
      const prevNorm = out.get(normalizedUrl);
      out.set(
        normalizedUrl,
        prevNorm ? { clicks: prevNorm.clicks + val.clicks, impressions: prevNorm.impressions + val.impressions } : val
      );
    }
  }
  return out;
}

export const toSessionRow = (s: SessionSummary) => ({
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
