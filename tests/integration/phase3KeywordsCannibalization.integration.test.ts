// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll } from 'vitest';

const API_BASE = process.env.E2E_API_URL || 'http://localhost:4000';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@yassinechouraichi.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminSecure2026!';

describe('Keywords Deduplication, Snapshots & 2-Tier Cannibalization Integration Gate (Phase 3)', () => {
  let sessionCookie = '';
  const ts = Date.now();
  const createdArticleIds: string[] = [];
  const createdKeywordIds: string[] = [];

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
    for (const kwId of createdKeywordIds) {
      await fetch(`${API_BASE}/api/v1/admin/keywords/${kwId}`, {
        method: 'DELETE',
        headers: { Cookie: sessionCookie }
      }).catch(() => {});
    }
  });

  it('rejects unauthenticated requests to keyword endpoints with HTTP 401', async () => {
    const fakeId = '00000000-0000-4000-8000-000000000001';
    const checks = await Promise.all([
      fetch(`${API_BASE}/api/v1/admin/keywords`),
      fetch(`${API_BASE}/api/v1/admin/keywords/cannibalization`),
      fetch(`${API_BASE}/api/v1/admin/keywords`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keywordText: 'unauth kw' })
      }),
      fetch(`${API_BASE}/api/v1/admin/keywords/${fakeId}`, { method: 'DELETE' })
    ]);

    for (const res of checks) {
      expect(res.status).toBe(401);
    }
  });

  it('deduplicates keywords with omitted/null country to GLOBAL and preserves dated metric snapshots on re-upsert & bulk CSV import', async () => {
    // Wait: use unique non-conflicting commercial silo test text here? No — testing Tier 2 right after on "audit SEO Maroc" is even cleaner if isolated,
    // so first test country=GLOBAL deduplication with a timestamped keyword, then test "audit SEO Maroc" or delete cleanly!
    const kwPhrase = `Strategie Core Web Vitals ${ts}`;

    // 1. Insert with omitted country -> defaults to GLOBAL
    const res1 = await fetch(`${API_BASE}/api/v1/admin/keywords`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        keywordText: kwPhrase,
        language: 'fr',
        searchVolume: 720,
        keywordDifficulty: 28,
        searchIntent: 'INFORMATIONAL'
      })
    });
    expect(res1.status).toBe(201);
    const kw1 = (await res1.json()).data.keyword;
    createdKeywordIds.push(kw1.id);
    expect(kw1.country).toBe('GLOBAL');
    expect(kw1.metrics).toHaveLength(1);

    // 2. Re-upsert with whitespace/casing variation & explicit null country -> MUST reuse same Keyword.id and append 2nd snapshot!
    const res2 = await fetch(`${API_BASE}/api/v1/admin/keywords`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        keywordText: `  ${kwPhrase.toLowerCase()}  `,
        language: 'fr',
        country: null,
        searchVolume: 960,
        keywordDifficulty: 29
      })
    });
    expect(res2.status).toBe(200);
    const body2 = await res2.json();
    expect(body2.data.created).toBe(false);
    expect(body2.data.keyword.id).toBe(kw1.id);
    expect(body2.data.keyword.metrics).toHaveLength(2);

    // 3. Bulk CSV import creates 1 new keyword + updates existing with 3rd dated snapshot
    const impRes = await fetch(`${API_BASE}/api/v1/admin/keywords/import`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        source: 'Semrush Batch',
        rows: [
          {
            keywordText: kwPhrase,
            language: 'fr',
            country: '',
            searchVolume: 1120,
            keywordDifficulty: 30
          },
          {
            keywordText: `Audit E-commerce ${ts}`,
            language: 'fr',
            country: 'MA',
            searchVolume: 480,
            keywordDifficulty: 35,
            searchIntent: 'COMMERCIAL'
          }
        ]
      })
    });
    expect(impRes.status).toBe(201);
    const impBody = (await impRes.json()).data;
    expect(impBody.createdCount).toBe(1);
    expect(impBody.updatedCount).toBe(1);
    expect(impBody.snapshotsCreatedCount).toBe(2);

    const listJson = await (
      await fetch(`${API_BASE}/api/v1/admin/keywords`, { headers: { Cookie: sessionCookie } })
    ).json();
    const updatedKw = listJson.data.keywords.find((k: any) => k.id === kw1.id);
    expect(updatedKw.metrics).toHaveLength(3);
    const newBatchKw = listJson.data.keywords.find(
      (k: any) => k.normalizedKeyword === `audit e-commerce ${ts}`
    );
    expect(newBatchKw).toBeTruthy();
    expect(newBatchKw.country).toBe('MA');
    createdKeywordIds.push(newBatchKw.id);
  });

  it('triggers Tier-2 commercial silo conflict (/seo/audit-seo/), Tier-1 PRIMARY article collision, enforces 409 lock, and preserves shared keyword after article purge', async () => {
    // 1. Upsert canonical keyword owned by seeded child silo /seo/audit-seo/
    const siloKwRes = await fetch(`${API_BASE}/api/v1/admin/keywords`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        keywordText: 'audit SEO Maroc',
        language: 'fr',
        country: 'GLOBAL',
        searchVolume: 1300,
        keywordDifficulty: 38,
        searchIntent: 'COMMERCIAL'
      })
    });
    expect([200, 201]).toContain(siloKwRes.status);
    const siloKwData = (await siloKwRes.json()).data;
    const siloKwId = siloKwData.keyword.id as string;
    if (!createdKeywordIds.includes(siloKwId)) createdKeywordIds.push(siloKwId);

    // Must detect Tier-2 Silo match against /seo/audit-seo/ even before article assignment
    expect(
      siloKwData.cannibalizationAlerts.some(
        (a: any) =>
          a.code === 'TIER2_COMMERCIAL_SILO_CONFLICT' &&
          a.conflictingSitePage?.urlPath === '/seo/audit-seo/'
      )
    ).toBe(true);

    // 2. Create FR Article A and FR Article B
    const artARes = await fetch(`${API_BASE}/api/v1/admin/articles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        title: `Phase 3 Article A ${ts}`,
        slug: `phase3-art-a-${ts}`,
        language: 'fr',
        searchIntent: 'COMMERCIAL'
      })
    });
    const artA = (await artARes.json()).data;
    createdArticleIds.push(artA.id);

    const artBRes = await fetch(`${API_BASE}/api/v1/admin/articles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        title: `Phase 3 Article B ${ts}`,
        slug: `phase3-art-b-${ts}`,
        language: 'fr',
        searchIntent: 'COMMERCIAL'
      })
    });
    const artB = (await artBRes.json()).data;
    createdArticleIds.push(artB.id);

    // Assign "audit SEO Maroc" as PRIMARY on Article A -> CRITICAL Tier 2 conflict
    const assignARes = await fetch(`${API_BASE}/api/v1/admin/articles/${artA.id}/keywords`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ keywordId: siloKwId, targetType: 'PRIMARY' })
    });
    expect(assignARes.status).toBe(201);
    const assignABody = (await assignARes.json()).data;
    expect(
      assignABody.cannibalizationAlerts.some(
        (a: any) => a.code === 'TIER2_COMMERCIAL_SILO_CONFLICT' && a.severity === 'CRITICAL'
      )
    ).toBe(true);

    // Assign same keyword as PRIMARY on Article B -> triggers CRITICAL Tier 1 Article Conflict
    const assignBRes = await fetch(`${API_BASE}/api/v1/admin/articles/${artB.id}/keywords`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ keywordId: siloKwId, targetType: 'PRIMARY' })
    });
    expect(assignBRes.status).toBe(201);
    const assignBBody = (await assignBRes.json()).data;
    expect(
      assignBBody.cannibalizationAlerts.some(
        (a: any) => a.code === 'TIER1_PRIMARY_ARTICLE_CONFLICT' && a.conflictingArticles.length === 2
      )
    ).toBe(true);

    // 3. Delete protection: assigned keyword must reject DELETE with 409 KEYWORD_IN_USE
    const lockedDelRes = await fetch(`${API_BASE}/api/v1/admin/keywords/${siloKwId}`, {
      method: 'DELETE',
      headers: { Cookie: sessionCookie }
    });
    expect(lockedDelRes.status).toBe(409);
    expect((await lockedDelRes.json()).error.code).toBe('KEYWORD_IN_USE');

    // 4. Purging both articles removes ArticleKeyword links via Cascade, while preserving Keyword & snapshots!
    const purgeRes = await fetch(`${API_BASE}/api/v1/admin/articles/bulk-purge`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ ids: [artA.id, artB.id] })
    });
    expect(purgeRes.status).toBe(200);
    createdArticleIds.length = 0;

    // Keyword still exists in vault after article purge
    const listAfterPurge = await (
      await fetch(`${API_BASE}/api/v1/admin/keywords`, { headers: { Cookie: sessionCookie } })
    ).json();
    const preservedKw = listAfterPurge.data.keywords.find((k: any) => k.id === siloKwId);
    expect(preservedKw).toBeTruthy();
    expect(preservedKw.metrics.length).toBeGreaterThanOrEqual(1);

    // Now safe delete works cleanly with 200 OK
    const finalDelRes = await fetch(`${API_BASE}/api/v1/admin/keywords/${siloKwId}`, {
      method: 'DELETE',
      headers: { Cookie: sessionCookie }
    });
    expect(finalDelRes.status).toBe(200);
    const idx = createdKeywordIds.indexOf(siloKwId);
    if (idx !== -1) createdKeywordIds.splice(idx, 1);
  });
});
