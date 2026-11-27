import { describe, it, expect, beforeEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { EVENTS, EVENT_NAMES } from '../../src/analytics/events';
import { __queue, __resetAnalyticsForTests, classifySource, flush, getAnalyticsSessionId, initAnalytics, track, trackPageView } from '../../src/analytics/analytics';
import { classifyClick } from '../../src/analytics/autoCapture';
import { saveConsentPreferences } from '../../src/services/consentManager';

const page = (p: string) => ({ path: p, pageType: 'service' as const, language: 'fr' as const });

describe('Analytics consent gating', () => {
  beforeEach(() => {
    __resetAnalyticsForTests();
    localStorage.clear();
    sessionStorage.clear();
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: true })));
    window.history.replaceState(null, '', '/seo/audit-seo/');
  });

  it('records nothing before analytics consent, then counts the current page once consent is given', () => {
    initAnalytics();
    trackPageView(page('/seo/audit-seo/'));
    track('cta_click', { label: 'x' });
    expect(__queue()).toHaveLength(0);
    expect(getAnalyticsSessionId()).toBeUndefined();
    expect(localStorage.getItem('yc_an_visitor')).toBeNull();

    saveConsentPreferences({ functional: false, analytics: true, marketing: false });
    expect(__queue().map((e) => e.name)).toEqual(['page_view']);
    expect(__queue()[0].path).toBe('/seo/audit-seo/');
    expect(getAnalyticsSessionId()).toMatch(/.{8,}/);
  });

  it('does not duplicate page views for the same URL, and records a new URL', () => {
    saveConsentPreferences({ functional: false, analytics: true, marketing: false });
    initAnalytics();
    trackPageView(page('/seo/audit-seo/'));
    trackPageView(page('/seo/audit-seo/'));
    trackPageView(page('/blog/a/'));
    expect(__queue().filter((e) => e.name === 'page_view').map((e) => e.path)).toEqual(['/seo/audit-seo/', '/blog/a/']);
  });

  it('stops and forgets identifiers when consent is withdrawn', () => {
    saveConsentPreferences({ functional: false, analytics: true, marketing: false });
    initAnalytics();
    trackPageView(page('/seo/'));
    expect(localStorage.getItem('yc_an_visitor')).not.toBeNull();
    saveConsentPreferences({ functional: false, analytics: false, marketing: false });
    expect(localStorage.getItem('yc_an_visitor')).toBeNull();
    track('cta_click');
    expect(__queue()).toHaveLength(0);
  });

  it('never tracks the admin dashboard', () => {
    window.history.replaceState(null, '', '/my-admin-portfolio-dashboard');
    saveConsentPreferences({ functional: false, analytics: true, marketing: false });
    initAnalytics();
    trackPageView(page('/my-admin-portfolio-dashboard'));
    expect(__queue()).toHaveLength(0);
  });

  it('sends conversions immediately with consent flag and session/visitor ids', () => {
    const fetchMock = vi.fn(() => Promise.resolve({ ok: true }));
    vi.stubGlobal('fetch', fetchMock);
    saveConsentPreferences({ functional: false, analytics: true, marketing: false });
    initAnalytics();
    trackPageView(page('/book-a-call/'));
    track('contact_form_success', { form: 'book_call' });
    expect(fetchMock).toHaveBeenCalled();
    const body = JSON.parse((fetchMock.mock.calls.at(-1) as any)[1].body);
    expect(body.consent).toBe(true);
    expect(body.events.map((e: any) => e.name)).toEqual(['page_view', 'contact_form_success']);
    expect(body.events[1].sessionId).toBe(body.events[0].sessionId);
    flush();
  });
});

describe('Google Tag Manager dataLayer', () => {
  beforeEach(() => {
    __resetAnalyticsForTests();
    localStorage.clear();
    sessionStorage.clear();
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: true })));
    window.history.replaceState(null, '', '/seo/audit-seo/');
    (window as any).dataLayer = [];
  });

  const gtmEvents = () => ((window as any).dataLayer as Record<string, unknown>[]).filter((e) => typeof e.event === 'string');

  it('pushes nothing before consent, then page views and events with GA4-style parameters', () => {
    initAnalytics();
    trackPageView({ ...page('/seo/audit-seo/'), title: 'Audit SEO' });
    track('cta_click', { label: 'x' });
    expect(gtmEvents()).toHaveLength(0);

    saveConsentPreferences({ functional: false, analytics: true, marketing: false });
    track('cta_click', { label: 'Book', ctaId: 'cta-1', ctaType: 'AUDIT' });
    track('scroll_depth', { percent: 50 });

    const [view, cta, scroll] = gtmEvents();
    expect(view).toMatchObject({ event: 'page_view', page_path: '/seo/audit-seo/', page_title: 'Audit SEO', page_type: 'service', page_language: 'fr' });
    expect(String(view.page_location)).toMatch(/\/seo\/audit-seo\/$/);
    expect(cta).toMatchObject({ event: 'cta_click', event_kind: 'interaction', label: 'Book', cta_id: 'cta-1', cta_type: 'AUDIT' });
    // Values from the previous event are cleared so GTM does not attach them to this one.
    expect(scroll).toMatchObject({ event: 'scroll_depth', percent: 50, label: undefined, cta_id: undefined });
  });
});

describe('Classification', () => {
  it('traffic source from UTM first, then referrer', () => {
    expect(classifySource('https://www.google.com/', '', 'www.yassinechouraichi.com').source).toBe('organic');
    expect(classifySource('https://chatgpt.com/', '', 'www.yassinechouraichi.com').source).toBe('ai');
    expect(classifySource('https://www.linkedin.com/feed/', '', 'www.yassinechouraichi.com').source).toBe('social');
    expect(classifySource('https://example.org/x', '', 'www.yassinechouraichi.com')).toMatchObject({ source: 'referral', detail: 'example.org' });
    expect(classifySource('https://www.yassinechouraichi.com/seo/', '', 'www.yassinechouraichi.com').source).toBe('direct');
    expect(classifySource('', '', 'www.yassinechouraichi.com').source).toBe('direct');
    expect(classifySource('https://www.google.com/', '?utm_source=newsletter&utm_medium=email', 'www.yassinechouraichi.com')).toMatchObject({ source: 'email', detail: 'newsletter' });
    expect(classifySource('', '?utm_source=linkedin&utm_medium=cpc&utm_campaign=q4', 'www.yassinechouraichi.com').utm).toMatchObject({ campaign: 'q4' });
  });

  it('click targets: contact intents, CTA blocks, hero, navigation, links', () => {
    document.body.innerHTML = `
      <header><nav><a id="nav" href="/pricing/">Tarifs</a></nav></header>
      <main>
        <section><a id="hero" href="/book-a-call/">Réserver un appel</a></section>
        <section>
          <a id="wa" href="https://wa.me/2126000000">WhatsApp</a>
          <a id="mail" href="mailto:contact@yassinechouraichi.com">Écrire</a>
          <a id="pdf" href="/files/guide.pdf">Guide</a>
          <aside data-cms-block="cta" data-cta-id="cta-call" data-cta-type="BOOK_CALL"><a id="cta" href="/book-a-call/"><span id="ctaspan">Go</span></a></aside>
          <a id="int" href="/seo/">Hub</a>
          <a id="ext" href="https://developers.google.com/search">Docs</a>
          <button id="tagged" data-track="case_study_open" data-track-label="Étude Atlas">Voir</button>
        </section>
      </main>`;
    const c = (id: string) => classifyClick(document.getElementById(id)!, 'www.yassinechouraichi.com');
    expect(c('wa')?.name).toBe('whatsapp_click');
    expect(c('mail')?.name).toBe('email_click');
    expect(c('pdf')?.name).toBe('download_click');
    expect(c('ctaspan')).toMatchObject({ name: 'cta_click', properties: { ctaId: 'cta-call', ctaType: 'BOOK_CALL' } });
    expect(c('hero')?.name).toBe('hero_cta_click');
    expect(c('nav')?.name).toBe('navigation_click');
    expect(c('int')).toMatchObject({ name: 'internal_link_click', properties: { href: '/seo/' } });
    expect(c('ext')).toMatchObject({ name: 'outbound_link_click', properties: { host: 'developers.google.com' } });
    expect(c('tagged')).toMatchObject({ name: 'case_study_open', properties: { label: 'Étude Atlas' } });
  });
});

describe('Taxonomy', () => {
  it('frontend and backend event lists are identical (same names, categories, kinds)', () => {
    const src = fs.readFileSync(path.resolve('backend/src/utils/behaviorMetrics.ts'), 'utf8');
    const block = src.slice(src.indexOf('export const EVENT_KINDS'), src.indexOf('} as const;'));
    const backend = Object.fromEntries([...block.matchAll(/^\s+(\w+): \['(\w+)', '(\w+)'\]/gm)].map((m) => [m[1], [m[2], m[3]]]));
    const frontend = Object.fromEntries(EVENT_NAMES.map((n) => [n, [EVENTS[n].category, EVENTS[n].kind]]));
    expect(backend).toEqual(frontend);
  });

  it('only server-confirmed successes are conversions', () => {
    const conversions = EVENT_NAMES.filter((n) => EVENTS[n].kind === 'conversion');
    expect(conversions.sort()).toEqual(['audit_request_success', 'contact_form_success']);
  });
});
