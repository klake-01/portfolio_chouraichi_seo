import { test, expect, type Page } from '@playwright/test';

/**
 * Spec 10 — full static prerender + production resilience (plan 2026-11-27).
 * Needs the built stack (nginx frontend + backend) on E2E_BASE_URL (default http://localhost:3000).
 */

const SITE = 'https://www.yassinechouraichi.com';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36';

async function sitemapPaths(page: Page): Promise<string[]> {
  const xml = await (await page.request.get('/sitemap-static.xml')).text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, ''));
}

test.describe('Spec 10: static prerender, hydration and backend outage behaviour', () => {
  test.use({ userAgent: UA });

  test('10.1 server HTML carries the full page content and every sitemap URL is reachable by links', async ({ page }) => {
    const paths = await sitemapPaths(page);
    expect(paths.length).toBeGreaterThanOrEqual(56);

    const linked = new Set<string>(['/']);
    for (const path of paths) {
      const res = await page.request.get(path);
      expect(res.status(), path).toBe(200);
      const html = await res.text();
      expect(html, `${path} prerender marker`).toContain(`data-prerendered="${path.replace(/\/+$/, '') || '/'}"`);
      const main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? '';
      const words = main.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
      // Blog hubs list articles from the API at runtime (no database at build time): only their
      // intro is static. Server-side article list = follow-up in the 2026-11-27 plan.
      const isBlogHub = path === '/blog/' || path === '/en/blog/';
      expect(words, `${path} words in server HTML`).toBeGreaterThan(isBlogHub ? 40 : 150);
      expect((html.match(/<h1[\s>]/g) || []).length, `${path} single H1`).toBe(1);
      for (const m of html.matchAll(/href="(?:https:\/\/www\.yassinechouraichi\.com)?(\/[^"#?]*)"/g)) {
        const u = m[1].endsWith('/') ? m[1] : `${m[1]}/`;
        linked.add(u);
      }
    }
    expect(paths.filter((p) => !linked.has(p)), 'sitemap URLs without an internal link').toEqual([]);
  });

  test('10.2 every prerendered page hydrates without mismatch or script error', async ({ page }) => {
    test.setTimeout(240000);
    const paths = await sitemapPaths(page);
    for (const path of [...paths, '/book-a-call/', '/en/book-a-call/']) {
      const errors: string[] = [];
      const onError = (e: Error) => errors.push(e.message);
      page.on('pageerror', onError);
      await page.goto(path, { waitUntil: 'networkidle' });
      const hydration = await page.evaluate(() => (window as any).__ycHydrationErrors || []);
      page.off('pageerror', onError);
      expect([...errors, ...hydration], path).toEqual([]);
      await expect(page.locator('h1')).toHaveCount(1);
    }
  });

  test('10.3 hydrated page stays interactive: footer link navigates client-side', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.locator('footer a[href="/seo/tarifs-consultant-seo/"]').first().click();
    await page.waitForURL('**/seo/tarifs-consultant-seo/');
    await expect(page.locator('h1')).toHaveCount(1);
  });

  test('10.4 SEO fixes from the AuditScrape report', async ({ page }) => {
    const book = await (await page.request.get('/book-a-call/')).text();
    expect(book).toMatch(/<meta name="robots" content="index, follow, max-image-preview:large[^"]*" \/>/);
    const pricing = await (await page.request.get('/pricing/')).text();
    expect(pricing).toMatch(/"@type": "Product",\s*"image": \{\s*"@id": "https:\/\/www\.yassinechouraichi\.com\/pricing\/#primaryimage"\s*\}/);
    const head = await page.request.get('/seo/');
    expect(head.headers()['cache-control']).toBe('public, max-age=0, must-revalidate, s-maxage=600');
  });

  test('10.6 blog hubs: published articles are in the server HTML and shown without a loading state', async ({ page }) => {
    const api = await (await page.request.get('/api/v1/public/articles?lang=all&limit=50')).json();
    const expected: string[] = api.data.articles.map((a: { urlPath: string }) => a.urlPath);

    for (const lang of ['fr', 'en'] as const) {
      const hub = lang === 'en' ? '/en/blog/' : '/blog/';

      const html = await (await page.request.get(hub)).text();
      expect(html, `${hub} SSI processed`).not.toContain('include virtual');
      for (const urlPath of expected) expect(html, `${hub} links ${urlPath}`).toContain(`href="${urlPath}"`);

      let apiCalls = 0;
      const count = (url: string) => url.includes('/api/v1/public/articles?') && apiCalls++;
      page.on('request', (r) => count(r.url()));
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(hub, { waitUntil: 'networkidle' });
      expect(errors).toEqual([]);
      expect(apiCalls, `${hub} reuses the included list`).toBe(0);
      for (const urlPath of expected) await expect(page.locator(`main a[href="${urlPath}"]`).first()).toBeVisible();
      page.removeAllListeners('request');
      page.removeAllListeners('pageerror');
    }
    // Client navigation to the hub (no include on that path) still loads the unified list from the API.
    await page.goto('/seo/', { waitUntil: 'networkidle' });
    const apiResponse = page.waitForResponse((r) => r.url().includes('/api/v1/public/articles?lang=all'));
    await page.locator('footer a[href="/blog/"]').first().click();
    await page.waitForURL('**/blog/');
    expect((await apiResponse).status()).toBe(200);
  });

  test('10.7 every page has its FR and EN version: reciprocal hreflang, right language, switcher opens the twin', async ({ page }) => {
    test.setTimeout(300000);
    const paths = await sitemapPaths(page);
    expect(paths.filter((p) => p.startsWith('/en/')).length).toBe(paths.filter((p) => !p.startsWith('/en/')).length);

    for (const path of paths) {
      const isEn = path.startsWith('/en/');
      const html = await (await page.request.get(path)).text();
      const href = (lang: string) => html.match(new RegExp(`hreflang="${lang}" href="([^"]+)"`))?.[1] || '';
      const twin = href(isEn ? 'fr' : 'en').replace(SITE, '');
      expect(href(isEn ? 'en' : 'fr'), `${path} self hreflang`).toBe(SITE + path);
      expect(html, `${path} html lang`).toContain(`<html lang="${isEn ? 'en' : 'fr'}"`);
      const twinHtml = await (await page.request.get(twin)).text();
      expect(twinHtml, `${twin} points back to ${path}`).toContain(`hreflang="${isEn ? 'en' : 'fr'}" href="${SITE}${path}"`);
      const twinH1 = (twinHtml.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] || '')
        .replace(/<[^>]+>/g, '')
        .replace(/&amp;/g, '&')
        .replace(/&#x27;|&#39;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/\s+/g, ' ')
        .trim();

      await page.goto(path, { waitUntil: 'networkidle' });
      const switcher = page.getByRole('link', { name: isEn ? 'FR (Français)' : 'EN (English)' });
      await expect(switcher, `${path} switcher href`).toHaveAttribute('href', twin);
      await switcher.click();
      await page.waitForURL((u) => u.pathname === twin);
      await expect(page.locator('html'), `${twin} lang after switch`).toHaveAttribute('lang', isEn ? 'fr' : 'en');
      const shownH1 = (await page.locator('h1').innerText()).replace(/\s+/g, ' ').trim();
      expect(shownH1.toLowerCase(), `${path} -> ${twin} shows the twin page`).toBe(twinH1.toLowerCase());
    }
  });

  test('10.5 admin login explains an API outage (proxy 502) instead of a parse error', async ({ page }) => {
    await page.route('**/api/v1/auth/login', (route) => route.fulfill({ status: 502, contentType: 'text/plain', body: 'error code: 502' }));
    await page.goto('/my-admin-portfolio-dashboard', { waitUntil: 'networkidle' });
    await page.locator('input[type="email"]').fill('nobody@example.com');
    await page.locator('input[type="password"]').fill('wrong-password');
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText('Le serveur API ne répond pas (HTTP 502)')).toBeVisible();
  });
});
