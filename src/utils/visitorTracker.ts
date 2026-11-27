/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Visitor Journey Attribution Engine (CNDP & GDPR Compliant)
 * 
 * Lightweight client-side session tracker that records the initial acquisition
 * source (referrer, landing page, UTM tags) and local navigation breadcrumbs
 * without invasive third-party cookies or surveillance identifiers.
 */

export interface JourneyStep {
  path: string;
  timestamp: number;
}

export interface VisitorAttribution {
  sourcePage: string;
  referrer: string;
  landingPage: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  userJourney: JourneyStep[];
}

const STORAGE_KEY_LANDING = 'yc_attr_landing';
const STORAGE_KEY_REFERRER = 'yc_attr_referrer';
const STORAGE_KEY_UTM = 'yc_attr_utms';
const STORAGE_KEY_JOURNEY = 'yc_attr_journey';
const MAX_JOURNEY_STEPS = 10;

/**
 * Normalizes raw document.referrer to a clean provenance label.
 */
function normalizeReferrer(rawReferrer: string): string {
  if (!rawReferrer) return 'Direct / Accès direct';

  try {
    const refUrl = new URL(rawReferrer);
    const host = refUrl.hostname.toLowerCase();

    // Internal navigation
    if (typeof window !== 'undefined' && host === window.location.hostname.toLowerCase()) {
      return 'Direct / Accès direct';
    }

    if (host.includes('google.')) return 'Google Organic';
    if (host.includes('bing.')) return 'Bing Organic';
    if (host.includes('linkedin.') || host.includes('lnkd.in')) return 'LinkedIn';
    if (host.includes('twitter.') || host.includes('t.co') || host.includes('x.com')) return 'X / Twitter';
    if (host.includes('facebook.') || host.includes('fb.com')) return 'Facebook';
    if (host.includes('instagram.')) return 'Instagram';
    if (host.includes('youtube.')) return 'YouTube';
    if (host.includes('github.')) return 'GitHub';

    return refUrl.hostname;
  } catch {
    return rawReferrer.substring(0, 100);
  }
}

/**
 * Initializes session attribution on initial page load.
 */
export function initVisitorSession(): void {
  if (typeof window === 'undefined' || typeof sessionStorage === 'undefined') return;

  try {
    // 1. Initial Landing Page
    if (!sessionStorage.getItem(STORAGE_KEY_LANDING)) {
      const currentLanding = window.location.pathname + window.location.search;
      sessionStorage.setItem(STORAGE_KEY_LANDING, currentLanding);
    }

    // 2. Initial Referrer
    if (!sessionStorage.getItem(STORAGE_KEY_REFERRER)) {
      const normRef = normalizeReferrer(document.referrer);
      sessionStorage.setItem(STORAGE_KEY_REFERRER, normRef);
    }

    // 3. Campaign UTM Parameters
    if (!sessionStorage.getItem(STORAGE_KEY_UTM)) {
      const urlParams = new URLSearchParams(window.location.search);
      const utmObj: Record<string, string> = {};
      const utmSource = urlParams.get('utm_source');
      const utmMedium = urlParams.get('utm_medium');
      const utmCampaign = urlParams.get('utm_campaign');

      if (utmSource) utmObj.utmSource = utmSource;
      if (utmMedium) utmObj.utmMedium = utmMedium;
      if (utmCampaign) utmObj.utmCampaign = utmCampaign;

      sessionStorage.setItem(STORAGE_KEY_UTM, JSON.stringify(utmObj));
    }

    // 4. Record current page in journey
    recordPageView(window.location.pathname);
  } catch {
    // Silent fail if sessionStorage is blocked
  }
}

/**
 * Records a navigation step in the visitor's local journey breadcrumb list.
 */
export function recordPageView(pathname?: string): void {
  if (typeof window === 'undefined' || typeof sessionStorage === 'undefined') return;

  const currentPath = pathname || window.location.pathname;

  try {
    let journey: JourneyStep[] = [];
    const rawJourney = sessionStorage.getItem(STORAGE_KEY_JOURNEY);
    if (rawJourney) {
      try {
        journey = JSON.parse(rawJourney);
      } catch {
        journey = [];
      }
    }

    // Only append if different from the last visited step to prevent duplicates on re-render
    const lastStep = journey[journey.length - 1];
    if (!lastStep || lastStep.path !== currentPath) {
      journey.push({
        path: currentPath,
        timestamp: Date.now(),
      });

      // Keep only the most recent N steps
      if (journey.length > MAX_JOURNEY_STEPS) {
        journey = journey.slice(journey.length - MAX_JOURNEY_STEPS);
      }

      sessionStorage.setItem(STORAGE_KEY_JOURNEY, JSON.stringify(journey));
    }
    // Page views are no longer sent from here: src/analytics/analytics.ts records them, and only after
    // the visitor accepts analytics cookies. This breadcrumb stays in the tab and is only read when the
    // visitor submits a form.
  } catch {
    // Graceful degradation
  }
}

/**
 * Retrieves full attribution payload to attach to lead or audit form submissions.
 */
export function getVisitorAttribution(): VisitorAttribution {
  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';
  let landingPage = currentPath;
  let referrer = 'Direct / Accès direct';
  let utmSource: string | undefined;
  let utmMedium: string | undefined;
  let utmCampaign: string | undefined;
  let userJourney: JourneyStep[] = [{ path: currentPath, timestamp: Date.now() }];

  if (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined') {
    try {
      landingPage = sessionStorage.getItem(STORAGE_KEY_LANDING) || currentPath;
      referrer = sessionStorage.getItem(STORAGE_KEY_REFERRER) || referrer;

      const rawUtm = sessionStorage.getItem(STORAGE_KEY_UTM);
      if (rawUtm) {
        const parsedUtm = JSON.parse(rawUtm);
        utmSource = parsedUtm.utmSource;
        utmMedium = parsedUtm.utmMedium;
        utmCampaign = parsedUtm.utmCampaign;
      }

      const rawJourney = sessionStorage.getItem(STORAGE_KEY_JOURNEY);
      if (rawJourney) {
        userJourney = JSON.parse(rawJourney);
      }
    } catch {
      // Fallback
    }
  }

  return {
    sourcePage: currentPath,
    referrer,
    landingPage,
    utmSource,
    utmMedium,
    utmCampaign,
    userJourney,
  };
}
