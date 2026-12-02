/**
 * Global teardown: permanently removes the articles the E2E suite creates, so test content never
 * stays published in the staging/local database (it used to leak into /blog/ and the sitemap).
 * Only slugs with the prefixes below are touched — real articles are never matched.
 */
import { request } from '@playwright/test';

const API_BASE = (process.env.E2E_API_URL || process.env.API_BASE || 'http://localhost:4000').replace(/\/+$/, '');
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@yassinechouraichi.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminSecure2026!';

export const E2E_SLUG_PREFIXES = ['spec09-fullframe-', 'titre-importe-depuis-json-', 'e2e-'];

export default async function globalTeardown(): Promise<void> {
  const ctx = await request.newContext({ baseURL: API_BASE });
  try {
    const login = await ctx.post('/api/v1/auth/login', { data: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD } });
    if (!login.ok()) {
      console.warn(`[e2e teardown] admin login failed (${login.status()}): test articles not cleaned`);
      return;
    }
    const list = await ctx.get('/api/v1/admin/articles');
    if (!list.ok()) return;
    const { data } = (await list.json()) as { data: Array<{ id: string; slug: string }> };
    const doomed = (data || []).filter((a) => E2E_SLUG_PREFIXES.some((p) => a.slug?.startsWith(p)));
    for (const article of doomed) {
      await ctx.delete(`/api/v1/admin/articles/${article.id}`); // soft delete (trash)
      await ctx.delete(`/api/v1/admin/articles/${article.id}/purge`); // permanent purge
    }
    if (doomed.length) console.log(`[e2e teardown] purged ${doomed.length} test article(s)`);
  } finally {
    await ctx.dispose();
  }
}
