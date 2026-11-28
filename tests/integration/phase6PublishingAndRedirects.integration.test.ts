// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll } from 'vitest';

const API_BASE = process.env.E2E_API_URL || 'http://localhost:4000';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@yassinechouraichi.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminSecure2026!';

describe('Phase 6 Integration Gate: Publishing, 301 Redirect Chain Flattening, Public Blog & Sitemap', () => {
  let sessionCookie = '';
  const ts = Date.now();
  let testArticleId = '';
  let testRedirectId = '';
  let testTemplateId = '';

  const initialSlug = `guide-publishing-phase6-v1-${ts}`;
  const secondSlug = `guide-publishing-phase6-v2-${ts}`;
  const thirdSlug = `guide-publishing-phase6-v3-${ts}`;

  beforeAll(async () => {
    // 1. Authenticate as Admin
    const loginRes = await fetch(`${API_BASE}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD })
    });
    expect(loginRes.status).toBe(200);
    const setCookieHeader = loginRes.headers.get('set-cookie') || '';
    const match = setCookieHeader.match(/session_token=[^;]+/);
    expect(match).not.toBeNull();
    sessionCookie = match![0];

    // 2. Create and publish initial article
    const artRes = await fetch(`${API_BASE}/api/v1/admin/articles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        title: `Guide Publishing & SSR Phase 6 ${ts}`,
        slug: initialSlug,
        seoTitle: `Guide Publishing & SSR Phase 6 | Title ${ts}`,
        metaDescription: `Description complète pour valider la publication publique et les redirections 301 aplaties ${ts}.`,
        language: 'fr',
        status: 'PUBLISHED',
        searchIntent: 'INFORMATIONAL',
        contentHtml: '<h2>1. Rendu Server-Side</h2><p>Contenu crawlable initial.</p>'
      })
    });
    expect(artRes.status).toBe(201);
    const artData = await artRes.json();
    testArticleId = artData.data?.id;
    expect(testArticleId).toBeDefined();
  });

  afterAll(async () => {
    if (sessionCookie && testArticleId) {
      // Clean up test article permanently
      await fetch(`${API_BASE}/api/v1/admin/articles/${testArticleId}`, {
        method: 'DELETE',
        headers: { Cookie: sessionCookie }
      });
      await fetch(`${API_BASE}/api/v1/admin/articles/${testArticleId}/purge`, {
        method: 'DELETE',
        headers: { Cookie: sessionCookie }
      });
    }

    if (sessionCookie && testRedirectId) {
      await fetch(`${API_BASE}/api/v1/admin/redirects/${testRedirectId}`, {
        method: 'DELETE',
        headers: { Cookie: sessionCookie }
      });
    }

    if (sessionCookie && testTemplateId) {
      await fetch(`${API_BASE}/api/v1/admin/cta-templates/${testTemplateId}`, {
        method: 'DELETE',
        headers: { Cookie: sessionCookie }
      });
    }
  });

  it('1. GET /api/v1/public/articles lists published article with proper fields', async () => {
    const res = await fetch(`${API_BASE}/api/v1/public/articles?lang=fr&search=${encodeURIComponent(initialSlug)}`);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.articles.length).toBeGreaterThan(0);
    const item = json.data.articles.find((a: any) => a.slug === initialSlug);
    expect(item).toBeDefined();
    expect(item.title).toContain(`Guide Publishing & SSR Phase 6`);
    expect(item.urlPath).toBe(`/blog/${initialSlug}/`);
  });

  it('2. GET /api/v1/public/articles/:slug returns full article and valid Schema.org JSON-LD', async () => {
    const res = await fetch(`${API_BASE}/api/v1/public/articles/${initialSlug}?lang=fr`);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.id).toBe(testArticleId);
    expect(json.data.contentHtml).toContain('<h2>1. Rendu Server-Side</h2>');
    expect(json.data.schemaJsonLd).toBeDefined();
    expect(json.data.schemaJsonLd['@context']).toBe('https://schema.org');
  });

  it('3. Renaming published article slug creates 301 rule in url_redirects', async () => {
    const renameRes = await fetch(`${API_BASE}/api/v1/admin/articles/${testArticleId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        slug: secondSlug
      })
    });
    expect(renameRes.status).toBe(200);

    // Requesting the old slug must return redirect instructions
    const oldSlugRes = await fetch(`${API_BASE}/api/v1/public/articles/${initialSlug}?lang=fr`);
    expect(oldSlugRes.status).toBe(200);
    const oldSlugJson = await oldSlugRes.json();
    expect(oldSlugJson.success).toBe(true);
    expect(oldSlugJson.redirect).toBeDefined();
    expect(oldSlugJson.redirect.statusCode).toBe(301);
    expect(oldSlugJson.redirect.targetPath).toBe(`/blog/${secondSlug}/`);
  });

  it('4. Renaming slug a 2nd time flattens the redirect chain (A -> C and B -> C)', async () => {
    const renameRes2 = await fetch(`${API_BASE}/api/v1/admin/articles/${testArticleId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        slug: thirdSlug
      })
    });
    expect(renameRes2.status).toBe(200);

    // Initial slug (A) must point directly to thirdSlug (C) without intermediate hop!
    const oldSlugResA = await fetch(`${API_BASE}/api/v1/public/articles/${initialSlug}?lang=fr`);
    const jsonA = await oldSlugResA.json();
    expect(jsonA.redirect.targetPath).toBe(`/blog/${thirdSlug}/`);

    // Second slug (B) must also point to thirdSlug (C)
    const oldSlugResB = await fetch(`${API_BASE}/api/v1/public/articles/${secondSlug}?lang=fr`);
    const jsonB = await oldSlugResB.json();
    expect(jsonB.redirect.targetPath).toBe(`/blog/${thirdSlug}/`);
  });

  it('5. Dynamic XML Sitemap (/sitemap-articles.xml) serves valid XML with updated URL', async () => {
    const sitemapRes = await fetch(`${API_BASE}/sitemap-articles.xml`);
    expect(sitemapRes.status).toBe(200);
    expect(sitemapRes.headers.get('content-type')).toContain('application/xml');
    const xml = await sitemapRes.text();
    expect(xml).toContain('<urlset');
    expect(xml).toContain(`https://www.yassinechouraichi.com/blog/${thirdSlug}/`);
  });

  it('6. Admin /api/v1/admin/redirects CRUD allows manual redirect management', async () => {
    const manualSource = `/blog/legacy-manual-source-${ts}/`;
    const manualTarget = `/blog/${thirdSlug}/`;

    const createRes = await fetch(`${API_BASE}/api/v1/admin/redirects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        sourcePath: manualSource,
        targetPath: manualTarget,
        statusCode: 301
      })
    });
    expect([200, 201]).toContain(createRes.status);
    const createJson = await createRes.json();
    expect(createJson.success).toBe(true);

    // List
    const listRes = await fetch(`${API_BASE}/api/v1/admin/redirects?search=${encodeURIComponent(manualSource)}`, {
      headers: { Cookie: sessionCookie }
    });
    expect(listRes.status).toBe(200);
    const listJson = await listRes.json();
    expect(listJson.success).toBe(true);
    const found = listJson.data.find((r: any) => r.sourcePath === manualSource);
    expect(found).toBeDefined();
    testRedirectId = found.id;
  });

  it('7. Admin /api/v1/admin/cta-templates allows creating and listing CTA templates', async () => {
    const createRes = await fetch(`${API_BASE}/api/v1/admin/cta-templates`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        name: `Template Test Integration ${ts}`,
        ctaType: 'SEO_AUDIT',
        title: 'Diagnostic SEO Offert',
        description: 'Bénéficiez d’une revue technique personnalisée.',
        buttonText: 'Prendre Rendez-vous',
        destinationUrl: '/book-a-call/',
        language: 'fr',
        trackingId: `cta-test-phase6-${ts}`
      })
    });
    expect([200, 201]).toContain(createRes.status);
    const createJson = await createRes.json();
    expect(createJson.success).toBe(true);
    testTemplateId = createJson.data?.id;
    expect(testTemplateId).toBeDefined();

    // Verify it appears in active templates list
    const listRes = await fetch(`${API_BASE}/api/v1/admin/cta-templates`, {
      headers: { Cookie: sessionCookie }
    });
    expect(listRes.status).toBe(200);
    const listJson = await listRes.json();
    expect(listJson.success).toBe(true);
    const found = listJson.data.find((t: any) => t.id === testTemplateId);
    expect(found).toBeDefined();
  });
});
