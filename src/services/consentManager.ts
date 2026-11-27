// Consent Manager Service
// Supports GDPR (EU), UK GDPR, CCPA/CPRA (US), Federal Decree Law 45/2021 (UAE), and Loi 09-08 (Morocco / CNDP).
// Integrates Google Consent Mode v2 and Global Privacy Control (GPC).

export type ConsentCategory = 'necessary' | 'functional' | 'analytics' | 'marketing';

export interface ConsentPreferences {
  necessary: boolean; // Always true
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
  timestamp: string;
  version: string;
  gpcApplied?: boolean;
}

const CONSENT_STORAGE_KEY = 'yc_cookie_consent_v1';
const CONSENT_VERSION = '1.0.0';

// Global window extension for gtag
declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
    // Standard Global Privacy Control property
    globalPrivacyControl?: boolean;
    __ycConsentDefaults?: boolean;
  }
}

// Initial Google Consent Mode v2 default setup
export function initGoogleConsentModeDefaults(): void {
  if (typeof window === 'undefined') return;
  // index.html already set the defaults (and re-applied the stored choice) before GTM loaded.
  if (window.__ycConsentDefaults) return;

  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function (...args: unknown[]) {
      window.dataLayer.push(args);
    };
  }

  // Push default denied states before any scripts load
  window.gtag('consent', 'default', {
    ad_storage: 'denied',
    analytics_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    functionality_storage: 'denied',
    personalization_storage: 'denied',
    security_storage: 'granted',
    wait_for_update: 500,
  });
}

// Check if user has Global Privacy Control enabled
export function checkGpcSignal(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(
    window.globalPrivacyControl ||
    (navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl
  );
}

// Read current stored consent
export function getStoredConsent(): ConsentPreferences | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ConsentPreferences;
    if (parsed && typeof parsed.necessary === 'boolean') {
      return parsed;
    }
  } catch {
    // Corrupted storage fallback
  }
  return null;
}

// Dispatch event for UI reactivity
function dispatchConsentEvent(prefs: ConsentPreferences): void {
  if (typeof window === 'undefined') return;
  const event = new CustomEvent('yc-consent-updated', { detail: prefs });
  window.dispatchEvent(event);
}

// Apply Google Consent Mode v2 updates based on preferences
function updateGoogleConsentMode(prefs: ConsentPreferences): void {
  if (typeof window === 'undefined' || !window.gtag) return;

  window.gtag('consent', 'update', {
    ad_storage: prefs.marketing ? 'granted' : 'denied',
    analytics_storage: prefs.analytics ? 'granted' : 'denied',
    ad_user_data: prefs.marketing ? 'granted' : 'denied',
    ad_personalization: prefs.marketing ? 'granted' : 'denied',
    functionality_storage: prefs.functional ? 'granted' : 'denied',
    personalization_storage: prefs.functional ? 'granted' : 'denied',
    security_storage: 'granted',
  });
}

// Save consent preferences
export function saveConsentPreferences(
  prefs: Omit<ConsentPreferences, 'necessary' | 'timestamp' | 'version'>
): ConsentPreferences {
  const isGpc = checkGpcSignal();
  const fullPrefs: ConsentPreferences = {
    necessary: true,
    functional: isGpc ? false : Boolean(prefs.functional),
    analytics: isGpc ? false : Boolean(prefs.analytics),
    marketing: isGpc ? false : Boolean(prefs.marketing),
    timestamp: new Date().toISOString(),
    version: CONSENT_VERSION,
    gpcApplied: isGpc,
  };

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(fullPrefs));
    } catch {
      // Storage unavailable fallback
    }
  }

  updateGoogleConsentMode(fullPrefs);
  dispatchConsentEvent(fullPrefs);
  return fullPrefs;
}

// Helper: Accept All
export function acceptAllCookies(): ConsentPreferences {
  return saveConsentPreferences({
    functional: true,
    analytics: true,
    marketing: true,
  });
}

// Helper: Reject Non-Essential
export function rejectNonEssentialCookies(): ConsentPreferences {
  return saveConsentPreferences({
    functional: false,
    analytics: false,
    marketing: false,
  });
}

// Event listener helper
export function onConsentChange(callback: (prefs: ConsentPreferences) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => {
    const customEvent = e as CustomEvent<ConsentPreferences>;
    if (customEvent.detail) {
      callback(customEvent.detail);
    }
  };
  window.addEventListener('yc-consent-updated', handler);
  return () => window.removeEventListener('yc-consent-updated', handler);
}

