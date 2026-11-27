// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll } from 'vitest';

const API_BASE = process.env.E2E_API_URL || 'http://localhost:4000';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@chouraichi-seo.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminSecure2026!';

describe('AI Content Studio & 4-Layer Zero-Cost Model Enforcement Integration Gate (Phase 4)', () => {
  let sessionCookie = '';
  const ts = Date.now();
  let testArticleId = '';
  let testSuggestionId = '';

  beforeAll(async () => {
    // 1. Authenticate
    const loginRes = await fetch(`${API_BASE}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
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
        title: `Test Article IA Phase 4 ${ts}`,
        slug: `test-article-ia-phase4-${ts}`,
        language: 'fr',
        searchIntent: 'INFORMATIONAL',
      }),
    });
    expect(artRes.status).toBe(201);
    const artData = await artRes.json();
    testArticleId = artData.data?.id || artData.data?.article?.id || artData.article?.id;
  });

  afterAll(async () => {
    if (sessionCookie && testArticleId) {
      await fetch(`${API_BASE}/api/v1/admin/articles/bulk-purge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
        body: JSON.stringify({ ids: [testArticleId] }),
      }).catch(() => {});
    }
  });

  it('GET /api/v1/admin/ai/providers sanitizes keys and never exposes encrypted ciphertext', async () => {
    const res = await fetch(`${API_BASE}/api/v1/admin/ai/providers`, {
      headers: { Cookie: sessionCookie },
    });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(Array.isArray(data.providers)).toBe(true);

    for (const p of data.providers) {
      expect(p).not.toHaveProperty('encryptedApiKey');
      if (p.keyMask) {
        expect(p.keyMask).toMatch(/(\.\.\.|••••)/);
      }
    }
  });

  it('POST /api/v1/admin/ai/providers/:provider/configure rejects non-zero cost models with 403', async () => {
    const res = await fetch(`${API_BASE}/api/v1/admin/ai/providers/OPENROUTER/configure`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        defaultModelId: 'openai/gpt-4o', // Paid model!
      }),
    });

    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.error).toBe('PAID_MODEL_FORBIDDEN');
  });

  it('POST /api/v1/admin/ai/providers/:provider/configure encrypts API key and saves masked representation', async () => {
    const res = await fetch(`${API_BASE}/api/v1/admin/ai/providers/OPENROUTER/configure`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        apiKey: 'sk-or-v1-mock-test-key-phase4-1234',
        defaultModelId: 'meta-llama/llama-3.3-70b-instruct:free',
      }),
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.provider.keyMask).toBe('sk-or-v1-...1234');
    expect(data.provider.isConnected).toBe(true);
    expect(data.provider).not.toHaveProperty('encryptedApiKey');
  });

  it('GET /api/v1/admin/ai/models returns exclusively verified free models', async () => {
    const res = await fetch(`${API_BASE}/api/v1/admin/ai/models?provider=OPENROUTER`, {
      headers: { Cookie: sessionCookie },
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.models.length).toBeGreaterThan(0);
    for (const m of data.models) {
      expect(m.isFree).toBe(true);
      expect(m.id).toContain(':free');
    }
  });

  it('POST /api/v1/admin/ai/tasks strictly rejects paid models with 403 PAID_MODEL_FORBIDDEN', async () => {
    const res = await fetch(`${API_BASE}/api/v1/admin/ai/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        articleId: testArticleId,
        modelId: 'anthropic/claude-3.5-sonnet', // Paid model!
        operationType: 'METADATA_GEN',
        targetField: 'metaDescription',
      }),
    });

    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.error).toBe('PAID_MODEL_FORBIDDEN');
  });

  it('POST /api/v1/admin/ai/tasks executes verified zero-cost generation and creates pending suggestion', async () => {
    const res = await fetch(`${API_BASE}/api/v1/admin/ai/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        articleId: testArticleId,
        modelId: 'meta-llama/llama-3.3-70b-instruct:free',
        operationType: 'METADATA_GEN',
        targetField: 'metaDescription',
        context: {
          title: 'Audit SEO Expert Casablanca',
          targetKeyword: 'audit seo casablanca',
        },
      }),
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.task.status).toBe('COMPLETED');
    expect(data.task.verifiedZeroCost).toBe(true);
    expect(data.suggestion).not.toBeNull();
    expect(data.suggestion.status).toBe('PENDING');
    testSuggestionId = data.suggestion.id;
  });

  it('GET /api/v1/admin/articles/:id/ai-suggestions returns pending suggestions for article', async () => {
    const res = await fetch(`${API_BASE}/api/v1/admin/articles/${testArticleId}/ai-suggestions`, {
      headers: { Cookie: sessionCookie },
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.suggestions.some((s: any) => s.id === testSuggestionId)).toBe(true);
  });

  it('POST /api/v1/admin/ai-suggestions/:id/accept updates status to ACCEPTED and applies content to article', async () => {
    const res = await fetch(`${API_BASE}/api/v1/admin/ai-suggestions/${testSuggestionId}/accept`, {
      method: 'POST',
      headers: { Cookie: sessionCookie },
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.suggestion.status).toBe('ACCEPTED');
    expect(data.article.metaDescription).toBeTruthy();
  });

  it('POST /api/v1/admin/ai-suggestions/:id/reject updates status to REJECTED', async () => {
    // Generate a second suggestion to test rejection
    const genRes = await fetch(`${API_BASE}/api/v1/admin/ai/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        articleId: testArticleId,
        modelId: 'meta-llama/llama-3.3-70b-instruct:free',
        operationType: 'FAQ_GEN',
        targetField: 'contentHtml',
      }),
    });
    expect(genRes.status).toBe(200);
    const genData = await genRes.json();
    const rejSugId = genData.suggestion.id;

    const rejRes = await fetch(`${API_BASE}/api/v1/admin/ai-suggestions/${rejSugId}/reject`, {
      method: 'POST',
      headers: { Cookie: sessionCookie },
    });

    expect(rejRes.status).toBe(200);
    const rejData = await rejRes.json();
    expect(rejData.suggestion.status).toBe('REJECTED');
  });
});
