import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSessions,
  conversionStats,
  delta,
  evaluateFunnel,
  eventStats,
  journeys,
  overview,
  pageStats,
  parseUserAgent,
  scrollDepth,
  transitions,
  type EventRow
} from '../utils/behaviorMetrics.js';

const T0 = Date.UTC(2026, 10, 20, 10, 0, 0);
let n = 0;
const ev = (sessionId: string, eventName: string, path: string, sec: number, extra: Partial<EventRow> = {}): EventRow => ({
  eventName,
  sessionId,
  visitorId: `v-${sessionId}`,
  path,
  pageType: path.startsWith('/blog/') ? 'blog_article' : 'service',
  source: 'organic',
  landingPage: null,
  device: 'desktop',
  browser: 'Chrome',
  isConversion: eventName === 'contact_form_success',
  replayUrl: null,
  properties: null,
  createdAt: new Date(T0 + sec * 1000 + n++),
  ...extra
});

// s1: organic, blog → service → book-a-call, converts, has replay.
// s2: direct, single page view, 3 s → bounce.
// s3: organic, service page, scrolls, clicks CTA, WhatsApp intent, no conversion, 40 s.
const rows: EventRow[] = [
  ev('s1', 'page_view', '/blog/delai-seo/', 0),
  ev('s1', 'blog_article_read', '/blog/delai-seo/', 50),
  ev('s1', 'cta_click', '/blog/delai-seo/', 55, { properties: { label: 'Réserver un appel' } }),
  ev('s1', 'page_view', '/seo/audit-seo/', 60),
  ev('s1', 'page_view', '/book-a-call/', 90),
  ev('s1', 'contact_form_start', '/book-a-call/', 100),
  ev('s1', 'contact_form_submit', '/book-a-call/', 160),
  ev('s1', 'contact_form_success', '/book-a-call/', 161, { replayUrl: 'https://replay.example.com/1/session/abc' }),
  ev('s2', 'page_view', '/seo/', 0, { source: 'direct', device: 'mobile' }),
  ev('s2', 'scroll_depth', '/seo/', 3, { source: 'direct', properties: { percent: 25 } }),
  ev('s3', 'page_view', '/seo/audit-seo/', 0),
  ev('s3', 'scroll_depth', '/seo/audit-seo/', 10, { properties: { percent: 25 } }),
  ev('s3', 'scroll_depth', '/seo/audit-seo/', 20, { properties: { percent: 50 } }),
  ev('s3', 'hero_cta_click', '/seo/audit-seo/', 30, { properties: { label: 'Demander un audit' } }),
  ev('s3', 'whatsapp_click', '/seo/audit-seo/', 40),
  { ...ev('legacy', 'page_view', '/', 0), sessionId: null }
];

test('sessions: duration, pages, entry/exit, engagement, conversion, replay', () => {
  const sessions = buildSessions(rows, 10);
  assert.equal(sessions.length, 3, 'legacy rows without a session are ignored');
  const s1 = sessions.find((s) => s.id === 's1')!;
  assert.deepEqual(s1.pages, ['/blog/delai-seo/', '/seo/audit-seo/', '/book-a-call/']);
  assert.equal(s1.entryPage, '/blog/delai-seo/');
  assert.equal(s1.exitPage, '/book-a-call/');
  assert.equal(s1.durationSec, 161);
  assert.equal(s1.converted, true);
  assert.equal(s1.replayUrl, 'https://replay.example.com/1/session/abc');
  const s2 = sessions.find((s) => s.id === 's2')!;
  assert.equal(s2.engaged, false, '3 s, one page, no conversion');
  const s3 = sessions.find((s) => s.id === 's3')!;
  assert.equal(s3.engaged, true, '40 s');
  assert.equal(s3.intents, 1, 'WhatsApp click is an intent');
  assert.equal(s3.converted, false, 'an intent is not a conversion');
});

test('overview: visitors, bounce, engagement, conversion rate, organic', () => {
  const sessions = buildSessions(rows, 10);
  const o = overview(rows, sessions);
  assert.equal(o.sessions, 3);
  assert.equal(o.visitors, 3);
  assert.equal(o.pageViews, 5, 'legacy page view without session excluded');
  assert.equal(o.bounceRate, 33.3);
  assert.equal(o.engagementRate, 66.7);
  assert.equal(o.conversions, 1);
  assert.equal(o.conversionRate, 33.3);
  assert.equal(o.intents, 1);
  assert.equal(o.organicSessions, 2);
  assert.equal(delta(120, 100), 20);
  assert.equal(delta(5, 0), null);
});

test('pages: CTA clicks, assisted and landing conversions', () => {
  const sessions = buildSessions(rows, 10);
  const audit = pageStats(rows, sessions).find((p) => p.path === '/seo/audit-seo/')!;
  assert.equal(audit.pageViews, 2);
  assert.equal(audit.sessions, 2);
  assert.equal(audit.ctaClicks, 1);
  assert.equal(audit.conversions, 1, 's1 viewed it then converted (assisted)');
  assert.equal(audit.conversionRate, 50);
  assert.equal(audit.landingConversions, 0, 's3 landed there and did not convert');
  const blog = pageStats(rows, sessions).find((p) => p.path === '/blog/delai-seo/')!;
  assert.equal(blog.landingConversions, 1);
  assert.equal(blog.organicEntries, 1);
});

test('funnel: ordered steps within a session, drop-off and rates', () => {
  const sessions = buildSessions(rows, 10);
  const f = evaluateFunnel(sessions, [
    { type: 'event', value: 'page_view' },
    { type: 'page', value: '/seo/', match: 'prefix' },
    { type: 'event', value: 'contact_form_start' },
    { type: 'event', value: 'contact_form_success' }
  ]);
  // Each event satisfies one step only: in s2 and s3 the single page view is used by step 1, so the
  // "/seo/ page" step needs a later page view, which only s1 has.
  assert.deepEqual(f.map((s) => s.sessions), [3, 1, 1, 1]);
  assert.equal(f[1].dropOff, 2);
  assert.equal(f[1].fromPrevious, 33.3);
  assert.equal(f[3].fromStart, 33.3);
  // Order matters: success before start never counts.
  const reversed = evaluateFunnel(sessions, [
    { type: 'event', value: 'contact_form_success' },
    { type: 'event', value: 'contact_form_start' }
  ]);
  assert.deepEqual(reversed.map((s) => s.sessions), [1, 0]);
});

test('journeys and transitions', () => {
  const sessions = buildSessions(rows, 10);
  const j = journeys(sessions);
  assert.equal(j.length, 3);
  const converting = j.find((x) => x.converted === 1)!;
  assert.deepEqual(converting.pages, ['/blog/delai-seo/', '/seo/audit-seo/', '/book-a-call/']);
  assert.equal(converting.conversionRate, 100);
  const t = transitions(sessions);
  assert.ok(t.some((x) => x.from === '/blog/delai-seo/' && x.to === '/seo/audit-seo/' && x.count === 1));
});

test('events and conversions: intents never counted as conversions', () => {
  const sessions = buildSessions(rows, 10);
  const e = eventStats(rows, sessions);
  const cta = e.find((x) => x.name === 'cta_click')!;
  assert.equal(cta.conversionContribution, 100);
  assert.deepEqual(cta.topValues, [{ value: 'Réserver un appel', count: 1 }]);
  const c = conversionStats(rows, sessions);
  assert.equal(c.successes, 1);
  assert.equal(c.attempts, 1);
  assert.equal(c.starts, 1);
  assert.deepEqual(c.byName.find((x) => x.name === 'whatsapp_click'), { name: 'whatsapp_click', count: 1, kind: 'intent' });
  assert.deepEqual(c.bySource, [{ key: 'organic', count: 1 }]);
});

test('scroll depth per page', () => {
  const s = scrollDepth(rows, '/seo/audit-seo/');
  assert.equal(s.views, 2);
  assert.deepEqual(s.steps.map((x) => x.reached), [1, 1, 0, 0]);
  assert.equal(s.steps[0].rate, 50);
});

test('user agent: device, browser, bots', () => {
  assert.deepEqual(parseUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1'), {
    device: 'mobile',
    browser: 'Safari',
    isBot: false
  });
  assert.equal(parseUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36 Edg/131.0').browser, 'Edge');
  assert.equal(parseUserAgent('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)').isBot, true);
  assert.equal(parseUserAgent('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) Safari').device, 'tablet');
  assert.equal(parseUserAgent(null).isBot, true);
});
