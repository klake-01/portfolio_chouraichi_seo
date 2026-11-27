// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll } from 'vitest';

const API_BASE = process.env.E2E_API_URL || 'http://localhost:4000';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@yassinechouraichi.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminSecure2026!';

// Valid 1x1 emerald PNG binary payload for sharp WebP & AVIF derivative testing
const TINY_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

describe('Editor Autosave Concurrency (409), Revisions & Sharp Media Pipeline Integration Gate (Phase 2)', () => {
  let sessionCookie = '';
  const ts = Date.now();
  const createdArticleIds: string[] = [];
  const createdMediaIds: string[] = [];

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
    for (const mediaId of createdMediaIds) {
      await fetch(`${API_BASE}/api/v1/admin/media/${mediaId}`, {
        method: 'DELETE',
        headers: { Cookie: sessionCookie }
      }).catch(() => {});
    }
  });

  it('rejects unauthenticated requests to autosave, cta-templates, and media endpoints with 401', async () => {
    const fakeId = '00000000-0000-4000-8000-000000000001';
    const checks = await Promise.all([
      fetch(`${API_BASE}/api/v1/admin/cta-templates`),
      fetch(`${API_BASE}/api/v1/admin/articles/${fakeId}/autosave`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ baseVersion: 1, title: 'Unauthorized' })
      }),
      fetch(`${API_BASE}/api/v1/admin/media`),
      fetch(`${API_BASE}/api/v1/admin/media/${fakeId}`, { method: 'DELETE' })
    ]);

    for (const res of checks) {
      expect(res.status).toBe(401);
    }
  });

  it('returns seeded CTA templates for Tiptap custom CTA block insertion', async () => {
    const res = await fetch(`${API_BASE}/api/v1/admin/cta-templates`, {
      headers: { Cookie: sessionCookie }
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.length).toBeGreaterThanOrEqual(6);
  });

  it('enforces optimistic concurrency lock (409 VERSION_CONFLICT), sanitizes XSS HTML, and restores revisions non-destructively', async () => {
    const createRes = await fetch(`${API_BASE}/api/v1/admin/articles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        title: `Version Initiale ${ts}`,
        slug: `phase2-autosave-${ts}`,
        language: 'fr'
      })
    });
    expect(createRes.status).toBe(201);
    const article = (await createRes.json()).data;
    createdArticleIds.push(article.id);
    expect(article.versionNumber).toBe(1);

    // 1. Valid autosave from baseVersion=1 -> advances to v2 and strips XSS script/onerror
    const autosaveRes = await fetch(`${API_BASE}/api/v1/admin/articles/${article.id}/autosave`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        baseVersion: 1,
        title: `Version Modifiée ${ts}`,
        contentHtml: '<p>Paragraphe sûr</p><script>alert(1)</script><img src="/ok.png" onerror="alert(2)">',
        contentJson: {
          type: 'doc',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Paragraphe sûr' }] }]
        },
        createCheckpoint: true
      })
    });
    expect(autosaveRes.status).toBe(200);
    const autosaveBody = await autosaveRes.json();
    expect(autosaveBody.data.versionNumber).toBe(2);
    expect(autosaveBody.data.article.contentHtml).not.toContain('<script');
    expect(autosaveBody.data.article.contentHtml).not.toContain('onerror=');
    expect(autosaveBody.data.article.contentHtml).toContain('<p>Paragraphe sûr</p>');

    // 2. Stale autosave with baseVersion=1 must be rejected with 409 VERSION_CONFLICT
    const staleRes = await fetch(`${API_BASE}/api/v1/admin/articles/${article.id}/autosave`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        baseVersion: 1,
        title: `Écrasement Périmé ${ts}`
      })
    });
    expect(staleRes.status).toBe(409);
    const staleBody = await staleRes.json();
    expect(staleBody.error.code).toBe('VERSION_CONFLICT');
    expect(staleBody.error.serverVersion).toBe(2);

    // 3. Non-destructive restore of v1 while currently at v2 -> creates backup v3 and restored v4
    const restoreRes = await fetch(
      `${API_BASE}/api/v1/admin/articles/${article.id}/versions/1/restore`,
      { method: 'POST', headers: { Cookie: sessionCookie } }
    );
    expect(restoreRes.status).toBe(200);
    const restoreBody = await restoreRes.json();
    expect(restoreBody.data.backupVersionNumber).toBe(3);
    expect(restoreBody.data.restoredVersionNumber).toBe(4);
    expect(restoreBody.data.article.versionNumber).toBe(4);
    expect(restoreBody.data.article.title).toBe(`Version Initiale ${ts}`);

    const versionsRes = await fetch(`${API_BASE}/api/v1/admin/articles/${article.id}/versions`, {
      headers: { Cookie: sessionCookie }
    });
    const versionsList = (await versionsRes.json()).data;
    expect(versionsList.map((v: any) => v.versionNumber)).toEqual([4, 3, 2, 1]);
  });

  it('uploads PNG via multipart creating WebP/AVIF derivatives, blocks delete when in use (409), and deletes after purge', async () => {
    const artRes = await fetch(`${API_BASE}/api/v1/admin/articles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        title: `Article Media Lock ${ts}`,
        slug: `phase2-media-lock-${ts}`,
        language: 'fr'
      })
    });
    const article = (await artRes.json()).data;
    createdArticleIds.push(article.id);

    // Reject disallowed MIME type with 400 INVALID_MEDIA_TYPE
    const badFd = new FormData();
    badFd.append('file', new Blob(['malicious'], { type: 'text/plain' }), 'evil.txt');
    const badRes = await fetch(`${API_BASE}/api/v1/admin/media/upload`, {
      method: 'POST',
      headers: { Cookie: sessionCookie },
      body: badFd
    });
    expect(badRes.status).toBe(400);
    expect((await badRes.json()).error.code).toBe('INVALID_MEDIA_TYPE');

    // Valid multipart PNG upload linked to articleId
    const pngBuf = Buffer.from(TINY_PNG_BASE64, 'base64');
    const fd = new FormData();
    fd.append('file', new Blob([pngBuf], { type: 'image/png' }), `seo-schema-diagram-${ts}.png`);
    fd.append('altText', 'Diagramme Architecture SEO');
    fd.append('articleId', article.id);

    const uploadRes = await fetch(`${API_BASE}/api/v1/admin/media/upload`, {
      method: 'POST',
      headers: { Cookie: sessionCookie },
      body: fd
    });
    expect(uploadRes.status).toBe(201);
    const asset = (await uploadRes.json()).data;
    createdMediaIds.push(asset.id);
    expect(asset.webpUrl).toMatch(/\.webp$/);
    expect(asset.avifUrl).toMatch(/\.avif$/);
    expect(asset._count.articleMedia).toBe(1);

    // Verify original, WebP, and AVIF files are served at /uploads/*
    const [origGet, webpGet, avifGet] = await Promise.all([
      fetch(`${API_BASE}${asset.publicUrl}`),
      fetch(`${API_BASE}${asset.webpUrl}`),
      fetch(`${API_BASE}${asset.avifUrl}`)
    ]);
    expect(origGet.status).toBe(200);
    expect(webpGet.status).toBe(200);
    expect(avifGet.status).toBe(200);

    // Attempt delete while linked -> must reject with 409 CONFLICT_IN_USE
    const lockedDelRes = await fetch(`${API_BASE}/api/v1/admin/media/${asset.id}`, {
      method: 'DELETE',
      headers: { Cookie: sessionCookie }
    });
    expect(lockedDelRes.status).toBe(409);
    const lockedBody = await lockedDelRes.json();
    expect(lockedBody.error.code).toBe('CONFLICT_IN_USE');

    // Purge article (cascades article_media join row), then media asset can be cleanly deleted
    const purgeArtRes = await fetch(`${API_BASE}/api/v1/admin/articles/${article.id}/purge`, {
      method: 'DELETE',
      headers: { Cookie: sessionCookie }
    });
    expect(purgeArtRes.status).toBe(200);
    const artIdx = createdArticleIds.indexOf(article.id);
    if (artIdx !== -1) createdArticleIds.splice(artIdx, 1);

    const unlockedDelRes = await fetch(`${API_BASE}/api/v1/admin/media/${asset.id}`, {
      method: 'DELETE',
      headers: { Cookie: sessionCookie }
    });
    expect(unlockedDelRes.status).toBe(200);
    const mIdx = createdMediaIds.indexOf(asset.id);
    if (mIdx !== -1) createdMediaIds.splice(mIdx, 1);
  });
});
