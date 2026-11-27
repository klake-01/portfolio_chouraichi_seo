// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { execSync } from 'node:child_process';

const API_BASE = process.env.E2E_API_URL || 'http://localhost:4000';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@yassinechouraichi.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminSecure2026!';

describe('CMS Foundation, Articles, Bilingual Pairing & 301 Redirect Integration Gate (Phase 1)', () => {
  let sessionCookie = '';
  const ts = Date.now();
  const createdArticleIds: string[] = [];
  const createdCategoryIds: string[] = [];

  beforeAll(async () => {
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
  });

  afterAll(async () => {
    if (!sessionCookie) return;
    if (createdArticleIds.length > 0) {
      await fetch(`${API_BASE}/api/v1/admin/articles/bulk-purge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
        body: JSON.stringify({ ids: createdArticleIds })
      }).catch(() => {});
    }
    for (const catId of createdCategoryIds) {
      await fetch(`${API_BASE}/api/v1/admin/categories/${catId}`, {
        method: 'DELETE',
        headers: { Cookie: sessionCookie }
      }).catch(() => {});
    }
    try {
      execSync(
        `docker exec portfolio_postgres psql -U postgres -d portfolio_db -c "DELETE FROM url_redirects WHERE source_path LIKE '%${ts}%';"`,
        { stdio: 'pipe' }
      );
    } catch {
      // Non-fatal in containerized CI without local docker socket
    }
  });

  it('rejects unauthenticated requests to all CMS foundation routes with HTTP 401', async () => {
    const responses = await Promise.all([
      fetch(`${API_BASE}/api/v1/admin/cms/overview`),
      fetch(`${API_BASE}/api/v1/admin/categories`),
      fetch(`${API_BASE}/api/v1/admin/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Unauthorized Cat', language: 'fr' })
      }),
      fetch(`${API_BASE}/api/v1/admin/articles`),
      fetch(`${API_BASE}/api/v1/admin/articles`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Unauthorized Article', language: 'fr' })
      })
    ]);

    for (const res of responses) {
      expect(res.status).toBe(401);
    }
  });

  it('returns seeded inventory metrics (62 site_pages & 8 categories) from GET /api/v1/admin/cms/overview', async () => {
    const res = await fetch(`${API_BASE}/api/v1/admin/cms/overview`, {
      headers: { Cookie: sessionCookie }
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.metrics.sitePagesCount).toBeGreaterThanOrEqual(62);
    expect(body.data.metrics.categoriesCount).toBeGreaterThanOrEqual(8);
  });

  it('creates a category, enforces unique (slug, language) constraint with 409, and deletes cleanly', async () => {
    const catSlug = `phase1-cat-${ts}`;
    const createRes = await fetch(`${API_BASE}/api/v1/admin/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        name: `Catégorie Test ${ts}`,
        slug: catSlug,
        language: 'fr',
        siloPath: '/seo/'
      })
    });
    expect(createRes.status).toBe(201);
    const createBody = await createRes.json();
    expect(createBody.success).toBe(true);
    const catId = createBody.data.id as string;
    createdCategoryIds.push(catId);

    const dupRes = await fetch(`${API_BASE}/api/v1/admin/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        name: `Catégorie Test Dup ${ts}`,
        slug: catSlug,
        language: 'fr'
      })
    });
    expect(dupRes.status).toBe(409);

    const delRes = await fetch(`${API_BASE}/api/v1/admin/categories/${catId}`, {
      method: 'DELETE',
      headers: { Cookie: sessionCookie }
    });
    expect(delRes.status).toBe(200);
    const idx = createdCategoryIds.indexOf(catId);
    if (idx !== -1) createdCategoryIds.splice(idx, 1);
  });

  it('creates FR article with TranslationGroup & Version 1, couples EN sibling, enforces 409 duplicate language guard, and duplicates cleanly', async () => {
    // 1. Create FR article
    const createFrRes = await fetch(`${API_BASE}/api/v1/admin/articles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        title: `Article Intégration Phase 1 FR ${ts}`,
        slug: `article-integration-phase1-fr-${ts}`,
        language: 'fr',
        searchIntent: 'COMMERCIAL',
        status: 'DRAFT'
      })
    });
    expect(createFrRes.status).toBe(201);
    const frBody = await createFrRes.json();
    const frArticle = frBody.data;
    createdArticleIds.push(frArticle.id);
    expect(frArticle.translationGroupId).toBeTruthy();
    expect(frArticle.canonicalUrl).toBe(
      `https://www.yassinechouraichi.com/blog/article-integration-phase1-fr-${ts}/`
    );

    // 2. Verify Version 1 snapshot created
    const detailRes = await fetch(`${API_BASE}/api/v1/admin/articles/${frArticle.id}`, {
      headers: { Cookie: sessionCookie }
    });
    expect(detailRes.status).toBe(200);
    const detailBody = await detailRes.json();
    expect(detailBody.data.versions.length).toBeGreaterThanOrEqual(1);
    expect(detailBody.data.versions[0].versionNumber).toBe(1);

    // 3. Create paired EN sibling via 1-click translation endpoint
    const translateRes = await fetch(
      `${API_BASE}/api/v1/admin/articles/${frArticle.id}/create-translation`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
        body: JSON.stringify({
          targetLanguage: 'en',
          title: `Phase 1 Integration Article EN ${ts}`,
          slug: `phase1-integration-article-en-${ts}`
        })
      }
    );
    expect(translateRes.status).toBe(201);
    const enBody = await translateRes.json();
    const enArticle = enBody.data;
    createdArticleIds.push(enArticle.id);
    expect(enArticle.translationGroupId).toBe(frArticle.translationGroupId);
    expect(enArticle.canonicalUrl).toBe(
      `https://www.yassinechouraichi.com/en/blog/phase1-integration-article-en-${ts}/`
    );

    // 4. Reject creating a second EN sibling in the same TranslationGroup with 409 SIBLING_ALREADY_EXISTS
    const dupSiblingRes = await fetch(
      `${API_BASE}/api/v1/admin/articles/${frArticle.id}/create-translation`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
        body: JSON.stringify({
          targetLanguage: 'en',
          title: `Duplicate EN Sibling ${ts}`,
          slug: `duplicate-en-sibling-${ts}`
        })
      }
    );
    expect(dupSiblingRes.status).toBe(409);
    const dupSiblingBody = await dupSiblingRes.json();
    expect(dupSiblingBody.error.code).toBe('SIBLING_ALREADY_EXISTS');

    // 5. Duplicate article creates independent TranslationGroup & DRAFT status
    const dupRes = await fetch(`${API_BASE}/api/v1/admin/articles/${frArticle.id}/duplicate`, {
      method: 'POST',
      headers: { Cookie: sessionCookie }
    });
    expect(dupRes.status).toBe(201);
    const dupArticle = (await dupRes.json()).data;
    createdArticleIds.push(dupArticle.id);
    expect(dupArticle.translationGroupId).not.toBe(frArticle.translationGroupId);
    expect(dupArticle.status).toBe('DRAFT');
    expect(dupArticle.slug).toContain('-copie');
  });

  it('creates 301 redirect and flattens redirect chains when a PUBLISHED article slug is renamed twice, plus soft-delete/restore/purge lifecycle', async () => {
    const slugV1 = `redirect-v1-${ts}`;
    const slugV2 = `redirect-v2-${ts}`;
    const slugV3 = `redirect-v3-${ts}`;

    const createRes = await fetch(`${API_BASE}/api/v1/admin/articles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        title: `Redirect Chain Test ${ts}`,
        slug: slugV1,
        language: 'fr',
        status: 'PUBLISHED'
      })
    });
    expect(createRes.status).toBe(201);
    const created = (await createRes.json()).data;
    createdArticleIds.push(created.id);

    // Rename v1 -> v2
    const rename1 = await fetch(`${API_BASE}/api/v1/admin/articles/${created.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ slug: slugV2, changeSummary: 'Slug rename v1 -> v2' })
    });
    expect(rename1.status).toBe(200);

    // Rename v2 -> v3
    const rename2 = await fetch(`${API_BASE}/api/v1/admin/articles/${created.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ slug: slugV3, changeSummary: 'Slug rename v2 -> v3' })
    });
    expect(rename2.status).toBe(200);
    const updatedBody = (await rename2.json()).data;
    expect(updatedBody.canonicalUrl).toBe(`https://www.yassinechouraichi.com/blog/${slugV3}/`);

    // Verify 301 redirect rules in PostgreSQL are flattened directly to /blog/<slugV3>/
    const sqlOut = execSync(
      `docker exec portfolio_postgres psql -U postgres -d portfolio_db -t -A -c "SELECT source_path || '=>' || target_path || ':' || status_code FROM url_redirects WHERE source_path IN ('/blog/${slugV1}/', '/blog/${slugV2}/') ORDER BY source_path;"`,
      { encoding: 'utf8' }
    ).trim();

    expect(sqlOut).toContain(`/blog/${slugV1}/=>/blog/${slugV3}/:301`);
    expect(sqlOut).toContain(`/blog/${slugV2}/=>/blog/${slugV3}/:301`);

    // Verify soft-delete -> restore -> purge lifecycle
    const softDel = await fetch(`${API_BASE}/api/v1/admin/articles/${created.id}`, {
      method: 'DELETE',
      headers: { Cookie: sessionCookie }
    });
    expect(softDel.status).toBe(200);

    const listAfterDel = await (
      await fetch(`${API_BASE}/api/v1/admin/articles`, { headers: { Cookie: sessionCookie } })
    ).json();
    const deletedRow = listAfterDel.data.find((a: any) => a.id === created.id);
    expect(deletedRow.deletedAt).not.toBeNull();

    const restoreRes = await fetch(`${API_BASE}/api/v1/admin/articles/restore`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ ids: [created.id] })
    });
    expect(restoreRes.status).toBe(200);

    const purgeRes = await fetch(`${API_BASE}/api/v1/admin/articles/${created.id}/purge`, {
      method: 'DELETE',
      headers: { Cookie: sessionCookie }
    });
    expect(purgeRes.status).toBe(200);

    const idx = createdArticleIds.indexOf(created.id);
    if (idx !== -1) createdArticleIds.splice(idx, 1);
  });
});
