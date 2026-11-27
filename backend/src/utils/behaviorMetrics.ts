/**
 * Analytics & Behavior metrics engine (pure functions, unit-tested in src/tests/behaviorMetrics.test.ts).
 *
 * Definitions (shown in the admin next to each metric):
 *  - Session: events sharing a session id (a new session starts after 30 min of inactivity, client-side).
 *  - Visitors: distinct visitor ids (random id stored after analytics consent; one per browser).
 *  - Duration: last event time minus first event time in the session (single-event sessions = 0 s).
 *  - Engaged session: ≥ engagedSeconds long, or ≥ 2 page views, or a conversion, or an article read.
 *  - Bounce: a session with one page view that is not engaged.
 *  - Conversion: an event of kind "conversion" (server-confirmed form success). Intents (WhatsApp,
 *    e-mail, phone clicks) are reported separately, never mixed into the conversion rate.
 */

// Mirrors src/analytics/events.ts (tests/unit/analytics.test.ts checks both lists match).
export const EVENT_KINDS = {
  page_view: ['navigation', 'view'],
  navigation_click: ['navigation', 'interaction'],
  internal_link_click: ['navigation', 'interaction'],
  outbound_link_click: ['navigation', 'interaction'],
  hero_cta_click: ['landing', 'interaction'],
  cta_click: ['landing', 'interaction'],
  section_view: ['landing', 'view'],
  scroll_depth: ['landing', 'view'],
  contact_form_start: ['conversion', 'interaction'],
  contact_form_submit: ['conversion', 'interaction'],
  contact_form_success: ['conversion', 'conversion'],
  audit_request_success: ['conversion', 'conversion'],
  whatsapp_click: ['conversion', 'intent'],
  email_click: ['conversion', 'intent'],
  phone_click: ['conversion', 'intent'],
  blog_article_read: ['content', 'view'],
  download_click: ['content', 'interaction'],
  portfolio_project_view: ['portfolio', 'view'],
  portfolio_project_click: ['portfolio', 'interaction'],
  case_study_view: ['portfolio', 'view'],
  case_study_open: ['portfolio', 'interaction']
} as const;

export type EventName = keyof typeof EVENT_KINDS;
export const isKnownEvent = (n: string): n is EventName => Object.prototype.hasOwnProperty.call(EVENT_KINDS, n);
export const eventCategory = (n: EventName) => EVENT_KINDS[n][0];
export const eventKind = (n: EventName) => EVENT_KINDS[n][1];
const CTA_EVENTS = new Set<string>(['cta_click', 'hero_cta_click']);

export interface EventRow {
  eventName: string;
  sessionId: string | null;
  visitorId: string | null;
  path: string;
  pageType: string | null;
  source: string | null;
  sourceDetail?: string | null;
  landingPage: string | null;
  device: string | null;
  browser: string | null;
  isConversion: boolean;
  replayUrl: string | null;
  properties: unknown;
  createdAt: Date;
}

// ------------------------------------------------------------------ user agent

const BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|headless|lighthouse|pagespeed|gtmetrix|python-requests|curl|wget|axios|node-fetch|go-http/i;

export function parseUserAgent(ua: string | null | undefined, viewport?: number | null): { device: 'mobile' | 'tablet' | 'desktop'; browser: string; isBot: boolean } {
  const s = ua || '';
  const isBot = !s || BOT.test(s);
  const tablet = /ipad|tablet|(android(?!.*mobile))/i.test(s) || (viewport != null && viewport >= 600 && viewport < 1024 && /mobile|android|iphone/i.test(s));
  const mobile = !tablet && (/mobi|iphone|ipod|android/i.test(s) || (viewport != null && viewport < 600));
  const browser = /edg\//i.test(s)
    ? 'Edge'
    : /opr\/|opera/i.test(s)
      ? 'Opera'
      : /samsungbrowser/i.test(s)
        ? 'Samsung Internet'
        : /firefox|fxios/i.test(s)
          ? 'Firefox'
          : /chrome|crios/i.test(s)
            ? 'Chrome'
            : /safari/i.test(s)
              ? 'Safari'
              : 'Autre';
  return { device: tablet ? 'tablet' : mobile ? 'mobile' : 'desktop', browser, isBot };
}

// ------------------------------------------------------------------ sessions

export interface SessionSummary {
  id: string;
  visitorId: string | null;
  start: Date;
  end: Date;
  durationSec: number;
  pages: string[];
  pageViews: number;
  entryPage: string;
  exitPage: string;
  landingPageType: string | null;
  events: number;
  eventNames: string[];
  conversions: number;
  intents: number;
  converted: boolean;
  engaged: boolean;
  source: string;
  sourceDetail: string | null;
  device: string;
  browser: string;
  replayUrl: string | null;
  timeline: Array<{ name: string; path: string; at: Date; properties: unknown }>;
}

export function buildSessions(rows: EventRow[], engagedSeconds = 10): SessionSummary[] {
  const groups = new Map<string, EventRow[]>();
  for (const r of rows) {
    if (!r.sessionId) continue;
    const g = groups.get(r.sessionId);
    if (g) g.push(r);
    else groups.set(r.sessionId, [r]);
  }
  const sessions: SessionSummary[] = [];
  for (const [id, list] of groups) {
    list.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    const views = list.filter((e) => e.eventName === 'page_view');
    const pages: string[] = [];
    for (const v of views) if (pages[pages.length - 1] !== v.path) pages.push(v.path);
    const conversions = list.filter((e) => e.isConversion).length;
    const intents = list.filter((e) => isKnownEvent(e.eventName) && eventKind(e.eventName) === 'intent').length;
    const start = list[0].createdAt;
    const end = list[list.length - 1].createdAt;
    const durationSec = Math.round((end.getTime() - start.getTime()) / 1000);
    const read = list.some((e) => e.eventName === 'blog_article_read');
    const first = views[0] || list[0];
    sessions.push({
      id,
      visitorId: list[0].visitorId,
      start,
      end,
      durationSec,
      pages,
      pageViews: views.length,
      entryPage: first.landingPage && views.length === 0 ? first.landingPage : first.path,
      exitPage: (views[views.length - 1] || list[list.length - 1]).path,
      landingPageType: first.pageType,
      events: list.length,
      eventNames: [...new Set(list.map((e) => e.eventName))],
      conversions,
      intents,
      converted: conversions > 0,
      engaged: durationSec >= engagedSeconds || views.length >= 2 || conversions > 0 || read,
      source: list[0].source || 'direct',
      sourceDetail: list[0].sourceDetail || null,
      device: list[0].device || 'desktop',
      browser: list[0].browser || 'Autre',
      replayUrl: list.find((e) => e.replayUrl)?.replayUrl || null,
      timeline: list.map((e) => ({ name: e.eventName, path: e.path, at: e.createdAt, properties: e.properties }))
    });
  }
  return sessions.sort((a, b) => b.start.getTime() - a.start.getTime());
}

// ------------------------------------------------------------------ overview

export interface Overview {
  visitors: number;
  sessions: number;
  pageViews: number;
  avgDurationSec: number;
  engagedSessions: number;
  engagementRate: number;
  bounceRate: number;
  conversions: number;
  convertedSessions: number;
  conversionRate: number;
  intents: number;
  organicSessions: number;
}

const ratio = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : 0);

export function overview(rows: EventRow[], sessions: SessionSummary[]): Overview {
  const visitors = new Set(sessions.map((s) => s.visitorId).filter(Boolean)).size;
  const pageViews = rows.filter((r) => r.eventName === 'page_view' && r.sessionId).length;
  const engaged = sessions.filter((s) => s.engaged).length;
  const bounces = sessions.filter((s) => s.pageViews <= 1 && !s.engaged).length;
  const converted = sessions.filter((s) => s.converted).length;
  const totalDuration = sessions.reduce((a, s) => a + s.durationSec, 0);
  return {
    visitors,
    sessions: sessions.length,
    pageViews,
    avgDurationSec: sessions.length ? Math.round(totalDuration / sessions.length) : 0,
    engagedSessions: engaged,
    engagementRate: ratio(engaged, sessions.length),
    bounceRate: ratio(bounces, sessions.length),
    conversions: sessions.reduce((a, s) => a + s.conversions, 0),
    convertedSessions: converted,
    conversionRate: ratio(converted, sessions.length),
    intents: sessions.reduce((a, s) => a + s.intents, 0),
    organicSessions: sessions.filter((s) => s.source === 'organic').length
  };
}

/** Delta in % between two values (null when there is no previous value to compare with). */
export const delta = (current: number, previous: number) => (previous ? Math.round(((current - previous) / previous) * 1000) / 10 : null);

export function dailyTrend(rows: EventRow[], sessions: SessionSummary[], from: Date, to: Date) {
  const days: Array<{ date: string; pageViews: number; sessions: number; conversions: number }> = [];
  const idx = new Map<string, number>();
  for (let d = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate())); d <= to; d = new Date(d.getTime() + 86400000)) {
    const key = d.toISOString().slice(0, 10);
    idx.set(key, days.length);
    days.push({ date: key, pageViews: 0, sessions: 0, conversions: 0 });
  }
  for (const r of rows) {
    if (r.eventName !== 'page_view' || !r.sessionId) continue;
    const i = idx.get(r.createdAt.toISOString().slice(0, 10));
    if (i !== undefined) days[i].pageViews++;
  }
  for (const s of sessions) {
    const i = idx.get(s.start.toISOString().slice(0, 10));
    if (i !== undefined) {
      days[i].sessions++;
      days[i].conversions += s.conversions;
    }
  }
  return days;
}

export function topBy<T>(items: T[], key: (t: T) => string, limit = 10) {
  const m = new Map<string, number>();
  for (const it of items) m.set(key(it), (m.get(key(it)) || 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([k, count]) => ({ key: k, count }));
}

// ------------------------------------------------------------------ pages

export interface PageStat {
  path: string;
  pageViews: number;
  visitors: number;
  sessions: number;
  entries: number;
  engagementRate: number;
  ctaClicks: number;
  conversions: number;
  conversionRate: number;
  landingConversions: number;
  organicEntries: number;
}

/**
 * Conversions per page: sessions that viewed the page and converted (assisted), and sessions that
 * landed on it and converted (landing conversions). Conversion rate = converted sessions / sessions.
 */
export function pageStats(rows: EventRow[], sessions: SessionSummary[]): PageStat[] {
  const byPath = new Map<string, { views: number; visitors: Set<string>; sessions: Set<string>; cta: number }>();
  for (const r of rows) {
    if (!r.sessionId) continue;
    let p = byPath.get(r.path);
    if (!p) byPath.set(r.path, (p = { views: 0, visitors: new Set(), sessions: new Set(), cta: 0 }));
    if (r.eventName === 'page_view') {
      p.views++;
      p.sessions.add(r.sessionId);
      if (r.visitorId) p.visitors.add(r.visitorId);
    }
    if (CTA_EVENTS.has(r.eventName)) p.cta++;
  }
  const sessionById = new Map(sessions.map((s) => [s.id, s]));
  return [...byPath.entries()]
    .filter(([, p]) => p.views > 0)
    .map(([path, p]) => {
      const sess = [...p.sessions].map((id) => sessionById.get(id)).filter(Boolean) as SessionSummary[];
      const converted = sess.filter((s) => s.converted).length;
      const entries = sessions.filter((s) => s.entryPage === path);
      return {
        path,
        pageViews: p.views,
        visitors: p.visitors.size,
        sessions: sess.length,
        entries: entries.length,
        engagementRate: ratio(sess.filter((s) => s.engaged).length, sess.length),
        ctaClicks: p.cta,
        conversions: converted,
        conversionRate: ratio(converted, sess.length),
        landingConversions: entries.filter((s) => s.converted).length,
        organicEntries: entries.filter((s) => s.source === 'organic').length
      };
    })
    .sort((a, b) => b.pageViews - a.pageViews);
}

/** Share of page views that reached each scroll step on a page. */
export function scrollDepth(rows: EventRow[], path: string) {
  const views = rows.filter((r) => r.path === path && r.eventName === 'page_view').length;
  const steps = [25, 50, 75, 90].map((step) => {
    const reached = rows.filter((r) => r.path === path && r.eventName === 'scroll_depth' && Number((r.properties as any)?.percent) === step).length;
    return { step, reached, rate: ratio(reached, views) };
  });
  return { views, steps };
}

// ------------------------------------------------------------------ funnels

export interface FunnelStep {
  type: 'page' | 'event';
  value: string;
  match?: 'exact' | 'prefix';
  label?: string;
}

const stepMatches = (step: FunnelStep, e: { name: string; path: string }) => {
  if (step.type === 'event') return e.name === step.value;
  if (e.name !== 'page_view') return false;
  return step.match === 'prefix' ? e.path.startsWith(step.value) : e.path === step.value;
};

/** Ordered funnel within a session: a step counts only after the previous one happened. */
export function evaluateFunnel(sessions: SessionSummary[], steps: FunnelStep[]) {
  const counts = steps.map(() => 0);
  for (const s of sessions) {
    let i = 0;
    for (const e of s.timeline) {
      if (i < steps.length && stepMatches(steps[i], e)) {
        counts[i]++;
        i++;
      }
    }
  }
  return steps.map((step, i) => ({
    ...step,
    sessions: counts[i],
    fromPrevious: i === 0 ? 100 : ratio(counts[i], counts[i - 1]),
    dropOff: i === 0 ? 0 : counts[i - 1] - counts[i],
    fromStart: ratio(counts[i], counts[0])
  }));
}

// ------------------------------------------------------------------ journeys

/** Most frequent page paths (first `depth` distinct pages of a session) with their conversion rate. */
export function journeys(sessions: SessionSummary[], depth = 4, limit = 20) {
  const m = new Map<string, { sessions: number; converted: number; pages: string[] }>();
  for (const s of sessions) {
    if (!s.pages.length) continue;
    const pages = s.pages.slice(0, depth);
    const key = pages.join(' → ');
    const entry = m.get(key) || { sessions: 0, converted: 0, pages };
    entry.sessions++;
    if (s.converted) entry.converted++;
    m.set(key, entry);
  }
  return [...m.values()]
    .sort((a, b) => b.sessions - a.sessions)
    .slice(0, limit)
    .map((j) => ({ ...j, conversionRate: ratio(j.converted, j.sessions) }));
}

/** Page → next page transitions (for "where do visitors go from here"). */
export function transitions(sessions: SessionSummary[], limit = 30) {
  const m = new Map<string, number>();
  for (const s of sessions) for (let i = 0; i + 1 < s.pages.length; i++) m.set(`${s.pages[i]}\u0000${s.pages[i + 1]}`, (m.get(`${s.pages[i]}\u0000${s.pages[i + 1]}`) || 0) + 1);
  return [...m.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([k, count]) => {
      const [from, to] = k.split('\u0000');
      return { from, to, count };
    });
}

// ------------------------------------------------------------------ events & conversions

export function eventStats(rows: EventRow[], sessions: SessionSummary[]) {
  const sessionById = new Map(sessions.map((s) => [s.id, s]));
  const m = new Map<string, { count: number; visitors: Set<string>; sessions: Set<string>; pages: Map<string, number>; props: Map<string, number> }>();
  for (const r of rows) {
    if (!r.sessionId) continue;
    let e = m.get(r.eventName);
    if (!e) m.set(r.eventName, (e = { count: 0, visitors: new Set(), sessions: new Set(), pages: new Map(), props: new Map() }));
    e.count++;
    e.sessions.add(r.sessionId);
    if (r.visitorId) e.visitors.add(r.visitorId);
    e.pages.set(r.path, (e.pages.get(r.path) || 0) + 1);
    const p = r.properties as Record<string, unknown> | null;
    const label = p && (p.label ?? p.form ?? p.section ?? p.percent ?? p.host);
    if (label !== undefined && label !== null && label !== '') e.props.set(String(label), (e.props.get(String(label)) || 0) + 1);
  }
  return [...m.entries()]
    .map(([name, e]) => {
      const converted = [...e.sessions].filter((id) => sessionById.get(id)?.converted).length;
      return {
        name,
        category: isKnownEvent(name) ? eventCategory(name) : 'other',
        kind: isKnownEvent(name) ? eventKind(name) : 'other',
        count: e.count,
        visitors: e.visitors.size,
        sessions: e.sessions.size,
        topPages: [...e.pages.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([path, count]) => ({ path, count })),
        topValues: [...e.props.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([value, count]) => ({ value, count })),
        conversionContribution: ratio(converted, e.sessions.size)
      };
    })
    .sort((a, b) => b.count - a.count);
}

export function conversionStats(rows: EventRow[], sessions: SessionSummary[]) {
  const kinds = rows.filter((r) => r.sessionId && isKnownEvent(r.eventName) && ['conversion', 'intent'].includes(eventKind(r.eventName as EventName)));
  const byName = topBy(kinds, (r) => r.eventName, 20).map((x) => ({ name: x.key, count: x.count, kind: eventKind(x.key as EventName) }));
  const converted = sessions.filter((s) => s.converted);
  return {
    byName,
    attempts: rows.filter((r) => r.eventName === 'contact_form_submit').length,
    starts: rows.filter((r) => r.eventName === 'contact_form_start').length,
    successes: rows.filter((r) => r.isConversion).length,
    byLandingPage: topBy(converted, (s) => s.entryPage, 10),
    bySource: topBy(converted, (s) => s.source, 10),
    recent: converted.slice(0, 20).map((s) => ({
      sessionId: s.id,
      at: s.end,
      entryPage: s.entryPage,
      source: s.source,
      events: s.timeline.filter((t) => isKnownEvent(t.name) && eventKind(t.name as EventName) === 'conversion').map((t) => t.name),
      replayUrl: s.replayUrl
    }))
  };
}
