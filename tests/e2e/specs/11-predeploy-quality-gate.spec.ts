/**
 * Quality Gate 11 — pre-deploy runtime, accessibility and security checks.
 *
 * Encodes the 2026-12 audit findings as regressions tests (docs/audits/2026-12-full-audit):
 *  - every representative public template loads with HTTP 200, no uncaught JS error, no console
 *    error, no failed same-origin request and no hydration mismatch (P6-*),
 *  - zero critical/serious axe-core WCAG 2.2 AA violations, also with the mobile menu and the
 *    cookie-preference dialog open (P5-01…P5-05),
 *  - no horizontal overflow at 390 px, no image URL containing spaces (P2-04),
 *  - security headers on HTML responses, a CSP, no nginx version leak (P0-01, P0-02, P8-01),
 *  - the API never grants CORS to a foreign origin (P8-06).
 */
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const API_BASE = (process.env.E2E_API_URL || 'http://localhost:4000').replace(/\/+$/, '');

const ROUTES = [
  '/',
  '/en/',
  '/seo/',
  '/seo/referencement-technique/',
  '/en/seo/seo-audit/',
  '/web-development/',
  '/en/web-development/custom-development/',
  '/pricing/',
  '/book-a-call/',
  '/blog/',
  '/en/privacy-policy/',
  '/accessibility/',
];

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
// Console noise produced by third parties or by the test environment itself, never by our code.
const IGNORED_CONSOLE = [/Failed to load resource: net::ERR_BLOCKED_BY_CLIENT/, /googletagmanager|google-analytics|cloudflareinsights/i];

async function blockingViolations(page: Page) {
  // Scroll-reveal sections fade in (opacity transitions): measuring contrast mid-fade reports
  // semi-transparent text. Wait until finite CSS animations/transitions have settled first.
  await page
    .waitForFunction(
      () => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getTiming().iterations === Infinity),
      undefined,
      { timeout: 5000 }
    )
    .catch(() => undefined);
  const result = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  return result.violations
    .filter((v) => v.impact === 'critical' || v.impact === 'serious')
    .map((v) => `${v.id} (${v.impact}) x${v.nodes.length}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
}

test.describe('Quality Gate 11: pre-deploy runtime, accessibility & security', () => {
  for (const route of ROUTES) {
    test(`11.1 ${route} — clean runtime and WCAG 2.2 AA (desktop)`, async ({ page, baseURL }) => {
      const errors: string[] = [];
      const failed: string[] = [];
      const origin = new URL(baseURL || 'http://localhost:3000').origin;
      page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
      page.on('console', (m) => {
        if (m.type() === 'error' && !IGNORED_CONSOLE.some((re) => re.test(m.text()))) errors.push(`console: ${m.text()}`);
      });
      page.on('requestfailed', (r) => {
        if (r.url().startsWith(origin)) failed.push(`${r.failure()?.errorText} ${r.url()}`);
      });
      page.on('response', (r) => {
        if (r.url().startsWith(origin) && r.status() >= 400) failed.push(`${r.status()} ${r.url()}`);
      });

      const response = await page.goto(route, { waitUntil: 'networkidle' });
      expect(response?.status(), 'HTTP status').toBe(200);
      await page.waitForTimeout(500);

      const hydration = await page.evaluate(() => (window as Window & { __ycHydrationErrors?: string[] }).__ycHydrationErrors || []);
      expect(hydration, 'hydration mismatches').toEqual([]);
      expect(errors, 'JavaScript / console errors').toEqual([]);
      expect(failed, 'failed same-origin requests').toEqual([]);

      const spacedUrls = await page.evaluate(() =>
        [...document.querySelectorAll('img[src], source[srcset], img[srcset], link[rel="preload"]')]
          .flatMap((el) => [el.getAttribute('src'), el.getAttribute('srcset'), el.getAttribute('href'), el.getAttribute('imagesrcset')])
          .filter((v): v is string => Boolean(v))
          .flatMap((v) => v.split(',').map((c) => c.trim().split(/\s+(?=\d+[wx]$)/)[0]))
          .filter((url) => /\s/.test(url))
      );
      expect(spacedUrls, 'image URLs containing spaces').toEqual([]);

      expect(await blockingViolations(page), 'axe critical/serious violations').toEqual([]);
    });
  }

  test('11.2 Mobile (390 px): no overflow, menu and cookie dialog pass axe', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const route of ['/', '/en/', '/seo/']) {
      await page.goto(route, { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${route} horizontal overflow (px)`).toBeLessThanOrEqual(1);
      expect(await blockingViolations(page), `${route} initial`).toEqual([]);
    }

    await page.goto('/', { waitUntil: 'networkidle' });
    const menuButton = page.getByRole('button', { name: /Ouvrir le menu|Open menu/ });
    await menuButton.click();
    await expect(page.locator('#mobile-menu')).toBeVisible();
    expect(await blockingViolations(page), 'mobile menu open').toEqual([]);
    await page.getByRole('button', { name: /Fermer le menu|Close menu/ }).click();

    const customize = page.getByRole('button', { name: /Personnaliser|Customize/ }).first();
    if (await customize.isVisible().catch(() => false)) {
      await customize.click();
      // Each consent switch must have an accessible name.
      for (const name of [/Préférences fonctionnelles/, /Mesure d’audience/, /Marketing et conversion/]) {
        await expect(page.getByRole('switch', { name })).toBeVisible();
      }
      expect(await blockingViolations(page), 'cookie preferences open').toEqual([]);
    }
  });

  test('11.3 HTML responses carry the security headers and hide the server version', async ({ request }) => {
    for (const route of ['/', '/en/seo/', '/blog/', '/does-not-exist-e2e/']) {
      const res = await request.get(route, { maxRedirects: 0 });
      const h = res.headers();
      expect(h['x-frame-options'], `${route} X-Frame-Options`).toBeTruthy();
      expect(h['x-content-type-options'], `${route} nosniff`).toBe('nosniff');
      expect(h['referrer-policy'], `${route} Referrer-Policy`).toBeTruthy();
      expect(h['permissions-policy'], `${route} Permissions-Policy`).toBeTruthy();
      expect(h['content-security-policy'] || '', `${route} CSP`).toContain("frame-ancestors 'self'");
      expect(h['server'] || '', `${route} Server header`).not.toMatch(/\d+\.\d+/);
    }
  });

  test('11.4 API grants CORS only to the site itself', async ({ request }) => {
    const foreign = await request.get(`${API_BASE}/api/v1/health`, { headers: { Origin: 'https://evil.example' } });
    expect(foreign.headers()['access-control-allow-origin'], 'foreign origin').toBeUndefined();
    const lookalike = await request.get(`${API_BASE}/api/v1/health`, { headers: { Origin: 'https://yassinechouraichi.com.evil.example' } });
    expect(lookalike.headers()['access-control-allow-origin'], 'look-alike origin').toBeUndefined();
    const own = await request.get(`${API_BASE}/api/v1/health`, { headers: { Origin: 'https://www.yassinechouraichi.com' } });
    expect(own.headers()['access-control-allow-origin']).toBe('https://www.yassinechouraichi.com');
  });
});
