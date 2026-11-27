/**
 * Auto-capture: a handful of delegated listeners give site-wide coverage without tracking calls in
 * every component. Explicit tagging wins over heuristics:
 *   data-track="<event_name>"  data-track-label="…"   on any clickable element
 *   data-track-section="<id>"  on a section to report section_view
 *   data-track-form="<name>"   on a form to report contact_form_start
 */
import { currentPage, onPageChange, track } from './analytics';
import { EVENTS, type AnalyticsEventName } from './events';

const SCROLL_STEPS = [25, 50, 75, 90];
const DOWNLOAD = /\.(pdf|zip|docx?|xlsx?|pptx?|csv)(\?|#|$)/i;

const label = (el: Element) =>
  ((el.getAttribute('data-track-label') || el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim()).slice(0, 80);

/** Pure classification of a click target (exported for tests). */
export function classifyClick(
  target: Element,
  ownHost: string
): { name: AnalyticsEventName; properties: Record<string, string> } | null {
  const el = target.closest('a, button, [data-track]');
  if (!el) return null;

  const explicit = el.getAttribute('data-track');
  if (explicit && explicit in EVENTS) return { name: explicit as AnalyticsEventName, properties: { label: label(el) } };

  const href = el.getAttribute('href') || '';
  const props: Record<string, string> = { label: label(el) };

  if (/^mailto:/i.test(href)) return { name: 'email_click', properties: props };
  if (/^tel:/i.test(href)) return { name: 'phone_click', properties: props };
  if (/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)/i.test(href)) return { name: 'whatsapp_click', properties: props };
  if (href && DOWNLOAD.test(href)) return { name: 'download_click', properties: { ...props, file: href.split('/').pop() || href } };

  // Article / page CTA blocks.
  const cta = el.closest('aside[data-cms-block="cta"]');
  if (cta) {
    return {
      name: 'cta_click',
      properties: { ...props, ctaId: cta.getAttribute('data-cta-id') || '', ctaType: cta.getAttribute('data-cta-type') || '', href }
    };
  }

  // First screen of the page: the hero is the first <section> inside <main>.
  const main = el.closest('main');
  const firstSection = main?.querySelector('section');
  if (firstSection && firstSection.contains(el) && (el.tagName === 'BUTTON' || href)) {
    return { name: 'hero_cta_click', properties: { ...props, href } };
  }

  if (el.closest('header, nav, footer')) return { name: 'navigation_click', properties: { ...props, href } };

  if (href && el.tagName === 'A') {
    if (/^https?:\/\//i.test(href)) {
      let host = '';
      try {
        host = new URL(href).hostname.toLowerCase();
      } catch {
        return null;
      }
      if (host !== ownHost && !host.endsWith(`.${ownHost}`)) return { name: 'outbound_link_click', properties: { ...props, host } };
      return { name: 'internal_link_click', properties: { ...props, href: new URL(href).pathname } };
    }
    if (href.startsWith('/')) return { name: 'internal_link_click', properties: { ...props, href: href.split('#')[0] } };
  }
  return null;
}

/** Installs listeners; returns teardown. */
export function installAutoCapture(): () => void {
  const host = window.location.hostname.toLowerCase();
  let reached = new Set<number>();
  let seenSections = new Set<string>();
  let startedForms = new Set<string>();
  let readSent = false;
  let readTimer: ReturnType<typeof setTimeout> | undefined;
  let observer: IntersectionObserver | null = null;

  const onClick = (e: MouseEvent) => {
    const hit = e.target instanceof Element ? classifyClick(e.target, host) : null;
    if (hit) track(hit.name, hit.properties);
  };

  const markRead = (how: 'scroll' | 'time') => {
    if (readSent || currentPage()?.pageType !== 'blog_article') return;
    readSent = true;
    track('blog_article_read', { trigger: how });
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.round((window.scrollY / max) * 100) : 100;
      for (const step of SCROLL_STEPS) {
        if (pct >= step && !reached.has(step)) {
          reached.add(step);
          track('scroll_depth', { percent: step });
        }
      }
      if (pct >= 75) markRead('scroll');
    });
  };

  const onFocus = (e: FocusEvent) => {
    const field = e.target instanceof Element ? e.target.closest('input, textarea, select') : null;
    const form = field?.closest('form');
    if (!form) return;
    const name = form.getAttribute('data-track-form') || form.getAttribute('name') || form.id || 'form';
    if (startedForms.has(name)) return;
    startedForms.add(name);
    track('contact_form_start', { form: name });
  };

  const observeSections = () => {
    observer?.disconnect();
    if (typeof IntersectionObserver === 'undefined') return;
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = (entry.target as HTMLElement).dataset.trackSection || entry.target.id;
          if (!id || seenSections.has(id)) continue;
          seenSections.add(id);
          track('section_view', { section: id });
        }
      },
      { threshold: 0.5 }
    );
    // Wait for the route to render its sections.
    setTimeout(() => document.querySelectorAll('[data-track-section], main section[id]').forEach((s) => observer?.observe(s)), 600);
  };

  const resetForPage = () => {
    reached = new Set();
    seenSections = new Set();
    startedForms = new Set();
    readSent = false;
    if (readTimer) clearTimeout(readTimer);
    if (currentPage()?.pageType === 'blog_article') readTimer = setTimeout(() => markRead('time'), 60_000);
    observeSections();
  };

  document.addEventListener('click', onClick, true);
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('focusin', onFocus);
  const offPage = onPageChange(resetForPage);
  resetForPage();

  return () => {
    document.removeEventListener('click', onClick, true);
    window.removeEventListener('scroll', onScroll);
    document.removeEventListener('focusin', onFocus);
    offPage();
    observer?.disconnect();
    if (readTimer) clearTimeout(readTimer);
  };
}
