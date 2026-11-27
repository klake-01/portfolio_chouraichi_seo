// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll } from 'vitest';

const API_BASE = process.env.E2E_API_URL || 'http://localhost:4000';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@yassinechouraichi.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminSecure2026!';

describe('Deterministic SEO Scorer, site_pages vs internal_links Graph & Schema.org Integration Gate (Phase 5)', () => {
  let sessionCookie = '';
  const ts = Date.now();
  let testArticleId = '';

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

    // 2. Create test article
    const artRes = await fetch(`${API_BASE}/api/v1/admin/articles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        title: `Audit SEO Intégration Phase 5 ${ts}`,
        slug: `audit-seo-integration-phase-5-${ts}`,
        seoTitle: `Audit SEO Intégration Phase 5 | Guide Complet ${ts}`,
        metaDescription: `Découvrez notre guide d'audit SEO technique déterministe avec scoring en temps réel pour Casablanca et international ${ts}.`,
        language: 'fr',
        searchIntent: 'INFORMATIONAL'
      })
    });
    expect(artRes.status).toBe(201);
    const artData = await artRes.json();
    testArticleId = artData.data?.id;
    expect(testArticleId).toBeDefined();
  });

  afterAll(async () => {
    if (sessionCookie && testArticleId) {
      // Purge test article
      await fetch(`${API_BASE}/api/v1/admin/articles/bulk-purge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
        body: JSON.stringify({ ids: [testArticleId] })
      }).catch(() => {});
    }
  });

  it('rejects unauthenticated requests to SEO audit and link endpoints with HTTP 401', async () => {
    const unauthAudit = await fetch(`${API_BASE}/api/v1/admin/articles/${testArticleId}/seo-audit`, {
      method: 'POST'
    });
    expect(unauthAudit.status).toBe(401);

    const unauthGraph = await fetch(`${API_BASE}/api/v1/admin/internal-links/graph`);
    expect(unauthGraph.status).toBe(401);

    const unauthRules = await fetch(`${API_BASE}/api/v1/admin/seo/rules`);
    expect(unauthRules.status).toBe(401);
  });

  it('GET /api/v1/admin/seo/rules returns all 27 seeded deterministic SEO rules', async () => {
    const res = await fetch(`${API_BASE}/api/v1/admin/seo/rules`, {
      headers: { Cookie: sessionCookie }
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(Array.isArray(json.data)).toBe(true);
    expect(json.data.length).toBe(27);

    // Verify key rules are present
    const ruleIds = json.data.map((r: any) => r.id);
    expect(ruleIds).toContain('META_TITLE_PRESENT');
    expect(ruleIds).toContain('META_TITLE_DISPLAY');
    expect(ruleIds).toContain('META_DESC_PRESENT');
    expect(ruleIds).toContain('META_DESC_DISPLAY');
    expect(ruleIds).toContain('HDG_SINGLE_H1');
    expect(ruleIds).toContain('LNK_CONTEXTUAL_OUT');
    expect(ruleIds).toContain('SCH_BLOGPOSTING');
  });

  it('POST /api/v1/admin/articles/:id/seo-audit executes deterministic audit, saves SeoAudit record, and updates Article scores', async () => {
    const res = await fetch(`${API_BASE}/api/v1/admin/articles/${testArticleId}/seo-audit`, {
      method: 'POST',
      headers: { Cookie: sessionCookie }
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data).toBeDefined();
    expect(json.data.articleId).toBe(testArticleId);
    expect(typeof json.data.technicalScore).toBe('number');
    expect(typeof json.data.editorialScore).toBe('number');
    expect(json.data.results.length).toBe(27);

    // Verify Article record scores were updated in database
    const artRes = await fetch(`${API_BASE}/api/v1/admin/articles/${testArticleId}`, {
      headers: { Cookie: sessionCookie }
    });
    expect(artRes.status).toBe(200);
    const artJson = await artRes.json();
    expect(artJson.data.technicalSeoScore).toBe(json.data.technicalScore);
  });

  it('GET /api/v1/admin/articles/:id/seo-audit retrieves the latest audit with rule results', async () => {
    const res = await fetch(`${API_BASE}/api/v1/admin/articles/${testArticleId}/seo-audit`, {
      headers: { Cookie: sessionCookie }
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.articleId).toBe(testArticleId);
    expect(json.data.results.length).toBe(27);
  });

  it('GET /api/v1/admin/internal-links/graph returns pages, links, broken links and stats', async () => {
    const res = await fetch(`${API_BASE}/api/v1/admin/internal-links/graph`, {
      headers: { Cookie: sessionCookie }
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.pages.length).toBeGreaterThanOrEqual(62);
    expect(Array.isArray(json.data.links)).toBe(true);
    expect(Array.isArray(json.data.brokenLinks)).toBe(true);
    expect(typeof json.data.stats.contextualLinks).toBe('number');
    expect(typeof json.data.stats.moneyPagesWithoutLinks).toBe('number');
  });

  it('links written in a published article body appear in the graph (article body = source of truth)', async () => {
    const html = '<p>Voir <a href="/seo/">nos services SEO</a>.</p>';
    const put = await fetch(`${API_BASE}/api/v1/admin/articles/${testArticleId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        status: 'PUBLISHED',
        contentHtml: html,
        contentJson: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Voir [nos services SEO](/seo/).' }] }] }
      })
    });
    expect(put.status).toBe(200);
    const json = await (await fetch(`${API_BASE}/api/v1/admin/internal-links/graph`, { headers: { Cookie: sessionCookie } })).json();
    const link = json.data.links.find((l: any) => l.sourceArticleId === testArticleId);
    expect(link).toBeDefined();
    expect(link.targetPath).toBe('/seo/');
    expect(link.anchorText).toBe('nos services SEO');
  });

  it('GET /api/v1/admin/internal-links/targets ranks live same-language pages for the editor link picker', async () => {
    const res = await fetch(`${API_BASE}/api/v1/admin/internal-links/targets?articleId=${testArticleId}`, {
      headers: { Cookie: sessionCookie }
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.targets.length).toBeGreaterThan(0);
    expect(json.data.targets.every((t: any) => !t.urlPath.startsWith('/en/'))).toBe(true);
    expect(json.data.targets.some((t: any) => t.pageType === 'CHILD_SILO')).toBe(true);
  });

  it('GET /api/v1/admin/articles/:id/schema generates and returns valid Schema.org JSON-LD', async () => {
    const res = await fetch(`${API_BASE}/api/v1/admin/articles/${testArticleId}/schema`, {
      headers: { Cookie: sessionCookie }
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data).toBeDefined();
    expect(json.data.isValid).toBe(true);
    expect(json.data.generatedJsonLd['@context']).toBe('https://schema.org');
    expect(Array.isArray(json.data.generatedJsonLd['@graph'])).toBe(true);
  });

  it('manual link endpoints are gone: links are created in the article text only', async () => {
    const res = await fetch(`${API_BASE}/api/v1/admin/articles/${testArticleId}/internal-links`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({})
    });
    expect(res.status).toBe(404);
  });
});
