import { test, expect } from '@playwright/test';
import { ArticlesCmsPage } from '../pages/ArticlesCmsPage';
import { PublicBlogPage } from '../pages/PublicBlogPage';

test.describe('Phase 6 Quality Gate: Publishing, 301 Redirects, Public Blog SSR & Sitemap', () => {
  const ts = Date.now();
  const testArticleTitle = `Guide Prerender & SEO Casablanca ${ts}`;
  const testSlug = `guide-prerender-seo-casablanca-${ts}`;
  let createdArticleId = '';

  test.afterEach(async ({ request }) => {
    if (createdArticleId) {
      try {
        const loginRes = await request.post('http://localhost:4000/api/v1/auth/login', {
          data: { email: 'admin@yassinechouraichi.com', password: 'AdminSecure2026!' }
        });
        const cookies = loginRes.headers()['set-cookie'] || '';
        const tokenMatch = cookies.match(/session_token=[^;]+/);
        const cookieHeader = tokenMatch ? tokenMatch[0] : '';

        await request.delete(`http://localhost:4000/api/v1/admin/articles/${createdArticleId}`, {
          headers: { Cookie: cookieHeader }
        });
        await request.delete(`http://localhost:4000/api/v1/admin/articles/${createdArticleId}/purge`, {
          headers: { Cookie: cookieHeader }
        });
      } catch (err) {
        console.warn('Cleanup failed:', err);
      }
    }
  });

  test('Publishes article, verifies public /blog/ hub, reads full article, validates 301 redirects and sitemap-articles.xml', async ({
    page,
    request
  }) => {
    // 1. Create and Publish article via API
    const loginRes = await request.post('http://localhost:4000/api/v1/auth/login', {
      data: { email: 'admin@yassinechouraichi.com', password: 'AdminSecure2026!' }
    });
    expect(loginRes.status()).toBe(200);
    const cookies = loginRes.headers()['set-cookie'] || '';
    const tokenMatch = cookies.match(/session_token=[^;]+/);
    const cookieHeader = tokenMatch ? tokenMatch[0] : '';

    const createRes = await request.post('http://localhost:4000/api/v1/admin/articles', {
      headers: { Cookie: cookieHeader, 'Content-Type': 'application/json' },
      data: {
        title: testArticleTitle,
        slug: testSlug,
        seoTitle: `${testArticleTitle} | Yassine Chouraichi`,
        metaDescription: `Guide technique complet sur le prerendering et l'optimisation des performances SEO à Casablanca ${ts}.`,
        language: 'fr',
        status: 'PUBLISHED',
        searchIntent: 'INFORMATIONAL',
        contentHtml:
          '<h2 id="section-intro">1. Architecture du Crawl</h2><p>Le robot Googlebot analyse le code HTML initial avant toute execution JavaScript.</p><h2 id="section-perf">2. Optimisation Core Web Vitals</h2><p>Le temps de chargement LCP doit rester inférieur à 2.5 secondes.</p>'
      }
    });
    expect(createRes.status()).toBe(201);
    const createData = await createRes.json();
    createdArticleId = createData.data?.id;
    expect(createdArticleId).toBeDefined();

    // 2. Admin Login & Navigate to Templates & Redirections View
    const cmsPage = new ArticlesCmsPage(page);
    await cmsPage.gotoAdminAndLogin('admin@yassinechouraichi.com', 'AdminSecure2026!');

    await page.click('[data-testid="nav-cms-templates"]');
    await expect(page.locator('[data-testid="cta-section"]')).toBeVisible({ timeout: 8000 });

    // Switch to 301 Redirects tab
    await page.click('[data-testid="templates-tab-redirects"]');
    await expect(page.locator('[data-testid="redirects-section"]')).toBeVisible();

    // Capture screenshot of Admin Redirects & Templates
    await page.screenshot({
      path: 'C:/Users/HP/.gemini/antigravity/brain/c0285f0e-bf73-4555-ba8f-00d2394d41b9/phase6_admin_redirects_templates.png',
      fullPage: true
    });

    // 3. Switch to Sitemap XML tab & Verify dynamic sitemap link
    await page.click('[data-testid="templates-tab-sitemap"]');
    await expect(page.locator('[data-testid="sitemap-index-url"]')).toHaveText('https://www.yassinechouraichi.com/sitemap.xml', { timeout: 20000 });
    // Main sitemap is an index that references the articles sitemap
    const indexRes = await request.get('http://localhost:3000/sitemap.xml');
    expect(await indexRes.text()).toContain('/sitemap-articles.xml');

    // Check dynamic XML sitemap
    const sitemapRes = await request.get('http://localhost:4000/sitemap-articles.xml');
    expect(sitemapRes.status()).toBe(200);
    const xml = await sitemapRes.text();
    expect(xml).toContain('<urlset');
    expect(xml).toContain(testSlug);

    // 4. Navigate to Public Blog Hub (/blog/)
    const blogPage = new PublicBlogPage(page);
    await blogPage.gotoHub('fr');
    await blogPage.verifyHubLoaded();

    // Capture screenshot of Public Blog Hub
    await page.screenshot({
      path: 'C:/Users/HP/.gemini/antigravity/brain/c0285f0e-bf73-4555-ba8f-00d2394d41b9/phase6_public_blog_hub.png',
      fullPage: true
    });

    // 5. Click on the created article card
    await blogPage.clickArticleCard(testSlug);

    // 6. Verify Article Page loaded
    await blogPage.verifyArticleLoaded(testArticleTitle);
    await expect(page.locator('h2#section-intro')).toBeVisible();
    // The table of contents exists twice by design (mobile <details> + desktop sidebar).
    await expect(page.getByRole('navigation', { name: 'Sommaire' }).getByText('Sommaire de l’Article')).toBeVisible();

    // Capture screenshot of Public Blog Article
    await page.screenshot({
      path: 'C:/Users/HP/.gemini/antigravity/brain/c0285f0e-bf73-4555-ba8f-00d2394d41b9/phase6_public_blog_article.png',
      fullPage: true
    });

    // 7. Test 301 Redirect: Rename slug and verify browser redirection
    const newSlug = `guide-prerender-seo-nouveau-slug-${ts}`;
    const renameRes = await request.put(`http://localhost:4000/api/v1/admin/articles/${createdArticleId}`, {
      headers: { Cookie: cookieHeader, 'Content-Type': 'application/json' },
      data: { slug: newSlug }
    });
    expect(renameRes.status()).toBe(200);

    // Visit the old slug path
    await page.goto(`http://localhost:3000/blog/${testSlug}/`, { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(new RegExp(newSlug));
    await expect(page.locator('h1')).toContainText(testArticleTitle);
  });
});
