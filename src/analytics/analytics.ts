/**
 * Analytics service: the only module that talks to OpenReplay or to the first-party event endpoint.
 *
 * Rules
 *  - Nothing is stored, sent or recorded before the visitor grants the "analytics" consent category.
 *    Withdrawing consent stops OpenReplay, drops the queue and forgets the ids.
 *  - One page_view per displayed URL (re-renders and duplicate calls are ignored).
 *  - The admin dashboard is never tracked.
 *  - Events are batched to POST /api/v1/analytics/collect (sendBeacon when the page is hidden).
 *  - OpenReplay is loaded lazily (dynamic import) only when configured AND consented.
 */
import { EVENTS, isConversion, type AnalyticsEventName, type PageType } from './events';
import { getStoredConsent, onConsentChange } from '../services/consentManager';

export type TrafficSource = 'organic' | 'direct' | 'referral' | 'social' | 'campaign' | 'email' | 'ai';

export interface PageContext {
  path: string;
  pageType: PageType;
  language: 'fr' | 'en';
  title?: string;
  canonical?: string;
}

export interface QueuedEvent {
  name: AnalyticsEventName;
  ts: number;
  sessionId: string;
  visitorId: string;
  path: string;
  pageType: PageType;
  language: string;
  title?: string;
  canonical?: string;
  source: TrafficSource;
  sourceDetail?: string;
  landingPage: string;
  utm?: { source?: string; medium?: string; campaign?: string; term?: string; content?: string };
  viewport?: number;
  replayUrl?: string;
  properties?: Record<string, string | number | boolean | null>;
}

const SESSION_KEY = 'yc_an_session';
const VISITOR_KEY = 'yc_an_visitor';
const SESSION_IDLE_MS = 30 * 60 * 1000;
const ENDPOINT = '/api/v1/analytics/collect';
const MAX_BATCH = 25;

interface SessionState {
  id: string;
  last: number;
  source: TrafficSource;
  sourceDetail?: string;
  landingPage: string;
  utm?: QueuedEvent['utm'];
}

type OpenReplayTracker = {
  start: (opts?: Record<string, unknown>) => Promise<{ success: boolean; sessionID?: string }>;
  stop: () => string | undefined;
  event: (key: string, payload?: unknown, issue?: boolean) => void;
  getSessionURL: (opts?: { withCurrentTime?: boolean }) => string | undefined;
  isActive: () => boolean;
};

const state = {
  initialized: false,
  enabled: false,
  page: null as PageContext | null,
  lastPageKey: '',
  lastPageAt: 0,
  queue: [] as QueuedEvent[],
  flushTimer: 0 as unknown as ReturnType<typeof setTimeout> | 0,
  session: null as SessionState | null,
  visitorId: '',
  tracker: null as OpenReplayTracker | null,
  replayUrl: undefined as string | undefined,
  pageListeners: [] as Array<(page: PageContext) => void>,
  teardown: [] as Array<() => void>,
  unsubscribeConsent: null as null | (() => void)
};

// ------------------------------------------------------------------ helpers (exported for tests)

const SEARCH = /(^|\.)(google|bing|yahoo|duckduckgo|qwant|ecosia|yandex|baidu|startpage|brave)\./i;
const SOCIAL = /(^|\.)(linkedin|lnkd|facebook|fb|instagram|t\.co|twitter|x|youtube|tiktok|pinterest|reddit|whatsapp)\./i;
const AI = /(^|\.)(chatgpt|openai|perplexity|claude|gemini|copilot)\./i;

/** Acquisition source from UTM tags first, then the referrer host. */
export function classifySource(referrer: string, search: string, ownHost: string): { source: TrafficSource; detail?: string; utm?: QueuedEvent['utm'] } {
  const params = new URLSearchParams(search);
  const utm = {
    source: params.get('utm_source') || undefined,
    medium: params.get('utm_medium') || undefined,
    campaign: params.get('utm_campaign') || undefined,
    term: params.get('utm_term') || undefined,
    content: params.get('utm_content') || undefined
  };
  const hasUtm = Object.values(utm).some(Boolean);
  if (hasUtm) {
    const medium = (utm.medium || '').toLowerCase();
    const source: TrafficSource = medium === 'email' ? 'email' : medium === 'organic' ? 'organic' : medium === 'social' ? 'social' : 'campaign';
    return { source, detail: utm.source, utm };
  }
  if (!referrer) return { source: 'direct' };
  let host = '';
  try {
    host = new URL(referrer).hostname.toLowerCase();
  } catch {
    return { source: 'direct' };
  }
  if (host === ownHost || host.endsWith(`.${ownHost}`)) return { source: 'direct' };
  if (AI.test(`${host}.`)) return { source: 'ai', detail: host };
  if (SEARCH.test(`${host}.`)) return { source: 'organic', detail: host };
  if (SOCIAL.test(`${host}.`)) return { source: 'social', detail: host };
  return { source: 'referral', detail: host };
}

const randomId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

const safeStorage = (kind: 'local' | 'session'): Storage | null => {
  try {
    return kind === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
};

function loadSession(now: number): SessionState {
  const store = safeStorage('local');
  let session: SessionState | null = null;
  try {
    const raw = store?.getItem(SESSION_KEY);
    if (raw) session = JSON.parse(raw) as SessionState;
  } catch {
    session = null;
  }
  if (!session || now - session.last > SESSION_IDLE_MS) {
    const { source, detail, utm } = classifySource(document.referrer, window.location.search, window.location.hostname.toLowerCase());
    session = { id: randomId(), last: now, source, sourceDetail: detail, landingPage: window.location.pathname, utm };
  }
  session.last = now;
  try {
    store?.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    /* storage blocked: session lives in memory */
  }
  return session;
}

function loadVisitorId(): string {
  const store = safeStorage('local');
  let id = '';
  try {
    id = store?.getItem(VISITOR_KEY) || '';
    if (!id) {
      id = randomId();
      store?.setItem(VISITOR_KEY, id);
    }
  } catch {
    id = id || randomId();
  }
  return id;
}

// ------------------------------------------------------------------ transport

function send(events: QueuedEvent[], useBeacon: boolean) {
  if (!events.length) return;
  const body = JSON.stringify({ consent: true, events });
  try {
    if (useBeacon && typeof navigator !== 'undefined' && navigator.sendBeacon) {
      navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'application/json' }));
      return;
    }
    fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => undefined);
  } catch {
    /* analytics must never break the page */
  }
}

export function flush(useBeacon = false) {
  if (state.flushTimer) {
    clearTimeout(state.flushTimer);
    state.flushTimer = 0;
  }
  while (state.queue.length) send(state.queue.splice(0, MAX_BATCH), useBeacon);
}

function schedule(immediate: boolean) {
  if (immediate || state.queue.length >= MAX_BATCH) return flush();
  if (!state.flushTimer) state.flushTimer = setTimeout(() => flush(), 2000);
}

// ------------------------------------------------------------------ OpenReplay

async function startOpenReplay() {
  const projectKey = import.meta.env.VITE_OPENREPLAY_PROJECT_KEY as string | undefined;
  const ingestPoint = import.meta.env.VITE_OPENREPLAY_INGEST_POINT as string | undefined;
  if (!projectKey || !ingestPoint || state.tracker) return;
  try {
    const mod = await import('@openreplay/tracker');
    if (!state.enabled) return; // consent withdrawn while loading
    const Tracker = (mod as any).default;
    const tracker: OpenReplayTracker = new Tracker({
      projectKey,
      ingestPoint,
      // Privacy: inputs never recorded, e-mails and numbers masked in text, Do Not Track honoured,
      // request/response bodies never captured, query strings stripped from recorded URLs.
      defaultInputMode: 2,
      obscureTextEmails: true,
      obscureTextNumbers: true,
      obscureInputEmails: true,
      obscureInputNumbers: true,
      obscureInputDates: true,
      respectDoNotTrack: true,
      network: { capturePayload: false, failuresOnly: true, ignoreHeaders: true },
      urls: { urlSanitizer: (url: string) => url.split('?')[0] }
    });
    state.tracker = tracker;
    const res = await tracker.start({ userID: state.visitorId });
    if (res?.success) state.replayUrl = tracker.getSessionURL() || undefined;
  } catch {
    state.tracker = null; // OpenReplay unreachable: first-party analytics keep working
  }
}

// ------------------------------------------------------------------ public API

// Keys sent with the previous dataLayer event: GTM keeps pushed values, so stale ones are reset to undefined.
let gtmPreviousKeys: string[] = [];
const toSnake = (key: string) => key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

/** Mirrors a consented event into the Google Tag Manager dataLayer (GA4-style names). */
function pushToDataLayer(name: AnalyticsEventName, page: PageContext, properties?: QueuedEvent['properties']) {
  const dataLayer = (window as unknown as { dataLayer?: unknown[] }).dataLayer;
  if (!Array.isArray(dataLayer)) return;
  const params: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(properties || {})) params[toSnake(key)] = value;
  const payload: Record<string, unknown> = {};
  for (const key of gtmPreviousKeys) if (!(key in params)) payload[key] = undefined;
  gtmPreviousKeys = Object.keys(params);
  dataLayer.push({
    ...payload,
    event: name,
    event_category: EVENTS[name].category,
    event_kind: EVENTS[name].kind,
    page_location: window.location.href,
    page_path: page.path,
    page_title: page.title || document.title,
    page_type: page.pageType,
    page_language: page.language,
    ...params
  });
}

/** Records an event (ignored without consent). Conversions are sent immediately. */
export function track(name: AnalyticsEventName, properties?: QueuedEvent['properties']) {
  if (!state.enabled || !state.page || !EVENTS[name]) return;
  const now = Date.now();
  state.session = loadSession(now);
  const s = state.session;
  const event: QueuedEvent = {
    name,
    ts: now,
    sessionId: s.id,
    visitorId: state.visitorId,
    path: state.page.path,
    pageType: state.page.pageType,
    language: state.page.language,
    title: state.page.title,
    canonical: state.page.canonical,
    source: s.source,
    sourceDetail: s.sourceDetail,
    landingPage: s.landingPage,
    utm: s.utm,
    viewport: typeof window !== 'undefined' ? window.innerWidth : undefined,
    replayUrl: state.replayUrl,
    properties
  };
  state.queue.push(event);
  try {
    state.tracker?.event(name, { ...properties, path: event.path, pageType: event.pageType });
  } catch {
    /* ignore */
  }
  try {
    pushToDataLayer(name, state.page, properties);
  } catch {
    /* ignore */
  }
  schedule(isConversion(name));
}

/** Call on every route render; only a new URL produces a page_view. */
const ADMIN_PATH = /^\/my-admin-portfolio-dashboard/;

export function trackPageView(page: PageContext) {
  // The admin is never tracked, even after an in-app navigation from a consented public page.
  if (ADMIN_PATH.test(page.path)) {
    state.page = null;
    return;
  }
  state.page = page;
  const key = page.path;
  const now = Date.now();
  if (key === state.lastPageKey && now - state.lastPageAt < 1500) return;
  if (!state.enabled) return;
  state.lastPageKey = key;
  state.lastPageAt = now;
  track('page_view');
  state.pageListeners.forEach((fn) => fn(page));
}

/** Session id to attach to a lead/audit so the admin can open the matching journey and replay. */
export const getAnalyticsSessionId = () => (state.enabled && state.session ? state.session.id : undefined);
export const isAnalyticsEnabled = () => state.enabled;
export const currentPage = () => state.page;
/** Auto-capture registers here to reset per-page state (scroll depth, sections). */
export const onPageChange = (fn: (page: PageContext) => void) => {
  state.pageListeners.push(fn);
  return () => {
    state.pageListeners = state.pageListeners.filter((f) => f !== fn);
  };
};

function enable(withAutoCapture?: () => () => void) {
  if (state.enabled) return;
  state.enabled = true;
  state.visitorId = loadVisitorId();
  state.session = loadSession(Date.now());
  if (withAutoCapture) state.teardown.push(withAutoCapture());
  const onHide = () => document.visibilityState === 'hidden' && flush(true);
  document.addEventListener('visibilitychange', onHide);
  window.addEventListener('pagehide', onHide as any);
  state.teardown.push(() => {
    document.removeEventListener('visibilitychange', onHide);
    window.removeEventListener('pagehide', onHide as any);
  });
  // The page on which consent was given counts as viewed.
  if (state.page) {
    state.lastPageKey = '';
    trackPageView(state.page);
  }
  startOpenReplay();
}

function disable() {
  if (!state.enabled) return;
  state.enabled = false;
  state.queue = [];
  state.teardown.splice(0).forEach((fn) => fn());
  try {
    state.tracker?.stop();
  } catch {
    /* ignore */
  }
  state.tracker = null;
  state.replayUrl = undefined;
  state.session = null;
  // Withdrawal: forget the identifiers.
  try {
    safeStorage('local')?.removeItem(SESSION_KEY);
    safeStorage('local')?.removeItem(VISITOR_KEY);
  } catch {
    /* ignore */
  }
}

/**
 * Initialise once at app start. `autoCapture` installs DOM listeners and returns their teardown.
 * Tracking starts only when (and if) the analytics consent is granted.
 */
export function initAnalytics(options: { autoCapture?: () => () => void } = {}) {
  if (state.initialized || typeof window === 'undefined') return;
  if (window.location.pathname.startsWith('/my-admin-portfolio-dashboard')) return;
  state.initialized = true;
  if (getStoredConsent()?.analytics) enable(options.autoCapture);
  state.unsubscribeConsent = onConsentChange((prefs) => (prefs.analytics ? enable(options.autoCapture) : disable()));
}

/** Test helper: reset module state. */
export function __resetAnalyticsForTests() {
  disable();
  state.unsubscribeConsent?.();
  state.unsubscribeConsent = null;
  state.initialized = false;
  state.page = null;
  state.lastPageKey = '';
  state.lastPageAt = 0;
  state.pageListeners = [];
}
export const __queue = () => state.queue;
