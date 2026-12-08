import { test, expect } from '@playwright/test';
import { ArticlesCmsPage } from '../pages/ArticlesCmsPage';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@yassinechouraichi.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminSecure2026!';

test.describe('Final Release Gate: Complete Staging Multi-Device E2E Regression & No-JS Crawler Verification', () => {
  const testViewports = [
    { name: 'Mobile SE / Compact (360px)', width: 360, height: 740 },
    { name: 'Mobile iPhone (390px)', width: 390, height: 844 },
    { name: 'Tablet iPad (768px)', width: 768, height: 1024 },
    { name: 'Desktop Standard (1440px)', width: 1440, height: 900 }
  ];

  const keyPublicRoutes = [
    '/',
    '/en/',
    '/seo/',
    '/en/seo/',
    '/web-development/',
    '/pricing/',
    '/blog/',
    '/book-a-call/'
  ];

  test('07.1 Multi-Device Responsive Sweep: verifies 0px horizontal overflow across all key viewports', async ({ page }) => {
    for (const vp of testViewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of keyPublicRoutes) {
        await page.goto(route, { waitUntil: 'domcontentloaded' });
        const overflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth - window.innerWidth;
        });
        expect(overflow, `Overflow on ${route} at ${vp.name}`).toBeLessThanOrEqual(1);
      }
    }
  });

  test('07.2 Multi-Lingual Crawlability & Hreflang Integrity across FR and EN twin routes', async ({ page }) => {
    const twinPairs = [
      { fr: '/', en: '/en/' },
      { fr: '/seo/', en: '/en/seo/' },
      { fr: '/seo/audit-seo/', en: '/en/seo/seo-audit/' },
      { fr: '/web-development/', en: '/en/web-development/' },
      { fr: '/blog/', en: '/en/blog/' }
    ];

    for (const pair of twinPairs) {
      // Check FR page
      await page.goto(pair.fr, { waitUntil: 'domcontentloaded' });
      const frCanonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(frCanonical).toContain(pair.fr);

      const frAltEn = await page.locator('link[rel="alternate"][hreflang="en"]').getAttribute('href');
      expect(frAltEn).toContain(pair.en);

      const frAltXDefault = await page.locator('link[rel="alternate"][hreflang="x-default"]').getAttribute('href');
      expect(frAltXDefault).toContain(pair.fr);

      // Check EN page
      await page.goto(pair.en, { waitUntil: 'domcontentloaded' });
      const enCanonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(enCanonical).toContain(pair.en);

      const enAltFr = await page.locator('link[rel="alternate"][hreflang="fr"]').getAttribute('href');
      expect(enAltFr).toContain(pair.fr);

      const htmlLang = await page.locator('html').getAttribute('lang');
      expect(htmlLang).toBe('en');
    }
  });

  test('07.3 No-JS Server-Side Prerender Delivery & Word Count Verification', async ({ request }) => {
    for (const route of ['/', '/seo/', '/seo/audit-seo/', '/web-development/', '/pricing/']) {
      const res = await request.get(route);
      expect(res.status()).toBe(200);
      const html = await res.text();

      // Check SSR data-prerendered attribute
      expect(html).toContain('data-prerendered');

      // Check Schema.org JSON-LD
      expect(html).toContain('application/ld+json');
      expect(html).toContain('https://schema.org');

      // Strip markup and count words
      const textOnly = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ' ')
        .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      const wordCount = textOnly.split(/\s+/).length;
      expect(wordCount, `Word count on ${route}`).toBeGreaterThanOrEqual(400);
    }
  });

  test('07.4 User Conversion Funnel Navigation: Homepage -> Service Silo -> Pricing -> Booking', async ({ page }) => {
    // 1. Visit Home
    await page.goto('/', { waitUntil: 'networkidle' });
    expect(await page.title()).toContain('Consultant SEO Maroc');

    // 2. Navigate to SEO Hub
    await page.goto('/seo/', { waitUntil: 'networkidle' });
    const seoH1 = page.locator('h1');
    await expect(seoH1).toBeVisible();

    // 3. Navigate to Pricing
    await page.goto('/pricing/', { waitUntil: 'networkidle' });
    await expect(page.locator('h1')).toBeVisible();

    // 4. Navigate to Booking
    await page.goto('/book-a-call/', { waitUntil: 'networkidle' });
    await expect(page.locator('h1')).toBeVisible();

    // Verify robots meta is index, follow on booking (reconciled to eliminate IDX-005)
    const robots = await page.locator('meta[name="robots"]').getAttribute('content');
    expect(robots).toContain('index');
    expect(robots).toContain('follow');
    expect(robots).not.toContain('noindex');
  });

  test('07.5 Admin CMS Workspace, Overview KPIs & Sitemap HTTP 200 Verification', async ({ page, request }) => {
    const cms = new ArticlesCmsPage(page);
    await cms.gotoAdminAndLogin(ADMIN_EMAIL, ADMIN_PASSWORD);

    // Verify Content Overview KPIs
    await cms.openContentOverview();
    const sitePagesText = await page.getByTestId('cms-kpi-site-pages').innerText();
    expect(Number(sitePagesText.replace(/\D/g, ''))).toBeGreaterThanOrEqual(62);

    // Open Articles Library
    await cms.openArticlesLibrary();
    await expect(page.getByTestId('cms-articles-library-root')).toBeVisible();

    // Verify /sitemap.xml responds HTTP 200 with XML content (index or urlset)
    const sitemapRes = await request.get('/sitemap.xml');
    expect(sitemapRes.status()).toBe(200);
    const sitemapXml = await sitemapRes.text();
    expect(sitemapXml).toMatch(/<(?:sitemapindex|urlset)/);
  });
});
