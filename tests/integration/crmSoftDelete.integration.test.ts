// @vitest-environment node
import { describe, it, expect, beforeAll } from 'vitest';

const API_BASE = process.env.E2E_API_URL || 'http://localhost:4000';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@yassinechouraichi.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminSecure2026!';

describe('CRM Soft-Delete, Restoration & Bulk Purge API Integration Gate (Phase 0.5)', () => {
  let sessionCookie = '';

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

  it('rejects unauthenticated requests to all lead & audit deletion endpoints with 401', async () => {
    const fakeUuid = '00000000-0000-4000-8000-000000000001';
    const checks = [
      fetch(`${API_BASE}/api/v1/admin/leads/${fakeUuid}`, { method: 'DELETE' }),
      fetch(`${API_BASE}/api/v1/admin/leads/bulk-trash`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: [fakeUuid] })
      }),
      fetch(`${API_BASE}/api/v1/admin/leads/restore`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: [fakeUuid] })
      }),
      fetch(`${API_BASE}/api/v1/admin/leads/bulk-purge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: [fakeUuid] })
      }),
      fetch(`${API_BASE}/api/v1/admin/audits/${fakeUuid}`, { method: 'DELETE' }),
      fetch(`${API_BASE}/api/v1/admin/audits/bulk-purge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: [fakeUuid] })
      })
    ];

    const responses = await Promise.all(checks);
    for (const res of responses) {
      expect(res.status).toBe(401);
    }
  });

  it('rejects malformed non-UUID identifiers with HTTP 400', async () => {
    const badRes = await fetch(`${API_BASE}/api/v1/admin/leads/not-a-valid-uuid`, {
      method: 'DELETE',
      headers: { Cookie: sessionCookie }
    });
    expect(badRes.status).toBe(400);
    const body = await badRes.json();
    expect(body.error.code).toBe('INVALID_ID');
  });

  it('executes single soft-delete, bulk-trash, restoration, and permanent bulk-purge atomically on ClientLeads', async () => {
    const ts = Date.now();
    // Create 2 synthetic leads
    const createRes1 = await fetch(`${API_BASE}/api/v1/client-leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: `Integration Lead 1 ${ts}`,
        email: `int1-${ts}@synthetic-test.ma`,
        serviceInterest: 'SEO Audit',
        message: 'Integration test message 1'
      })
    });
    expect(createRes1.status).toBe(201);
    const id1 = (await createRes1.json()).data.leadId as string;

    const createRes2 = await fetch(`${API_BASE}/api/v1/client-leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: `Integration Lead 2 ${ts}`,
        email: `int2-${ts}@synthetic-test.ma`,
        serviceInterest: 'Web Dev',
        message: 'Integration test message 2'
      })
    });
    expect(createRes2.status).toBe(201);
    const id2 = (await createRes2.json()).data.leadId as string;

    // 1. Bulk soft-delete both leads
    const trashRes = await fetch(`${API_BASE}/api/v1/admin/leads/bulk-trash`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ ids: [id1, id2] })
    });
    expect(trashRes.status).toBe(200);
    expect((await trashRes.json()).data.updatedCount).toBe(2);

    // Verify deletedAt is populated in DB via GET /leads
    const listAfterTrash = await (
      await fetch(`${API_BASE}/api/v1/admin/leads`, { headers: { Cookie: sessionCookie } })
    ).json();
    const trashed1 = listAfterTrash.data.find((l: any) => l.id === id1);
    const trashed2 = listAfterTrash.data.find((l: any) => l.id === id2);
    expect(trashed1?.deletedAt).toBeTruthy();
    expect(trashed2?.deletedAt).toBeTruthy();

    // 2. Restore id1 only
    const restoreRes = await fetch(`${API_BASE}/api/v1/admin/leads/restore`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ ids: [id1] })
    });
    expect(restoreRes.status).toBe(200);
    expect((await restoreRes.json()).data.restoredCount).toBe(1);

    const listAfterRestore = await (
      await fetch(`${API_BASE}/api/v1/admin/leads`, { headers: { Cookie: sessionCookie } })
    ).json();
    expect(listAfterRestore.data.find((l: any) => l.id === id1)?.deletedAt).toBeNull();
    expect(listAfterRestore.data.find((l: any) => l.id === id2)?.deletedAt).toBeTruthy();

    // 3. Permanently bulk-purge both synthetic records
    const purgeRes = await fetch(`${API_BASE}/api/v1/admin/leads/bulk-purge`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ ids: [id1, id2] })
    });
    expect(purgeRes.status).toBe(200);
    expect((await purgeRes.json()).data.purgedCount).toBe(2);

    const listAfterPurge = await (
      await fetch(`${API_BASE}/api/v1/admin/leads`, { headers: { Cookie: sessionCookie } })
    ).json();
    expect(listAfterPurge.data.find((l: any) => l.id === id1)).toBeUndefined();
    expect(listAfterPurge.data.find((l: any) => l.id === id2)).toBeUndefined();
  });

  it('executes single soft-delete, restore & permanent purge on AuditInquiries', async () => {
    const ts = Date.now();
    const createAuditRes = await fetch(`${API_BASE}/api/v1/quick-audits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetUrl: `https://int-audit-${ts}.ma`,
        prospectEmail: `int-audit-${ts}@synthetic-test.ma`
      })
    });
    expect(createAuditRes.status).toBe(201);
    const auditId = (await createAuditRes.json()).data.auditId as string;

    // Soft-delete single audit
    const delRes = await fetch(`${API_BASE}/api/v1/admin/audits/${auditId}`, {
      method: 'DELETE',
      headers: { Cookie: sessionCookie }
    });
    expect(delRes.status).toBe(200);
    expect((await delRes.json()).data.deletedAt).toBeTruthy();

    // Restore audit
    const resRes = await fetch(`${API_BASE}/api/v1/admin/audits/restore`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ ids: [auditId] })
    });
    expect(resRes.status).toBe(200);

    // Permanent purge single audit
    const purgeRes = await fetch(`${API_BASE}/api/v1/admin/audits/${auditId}/purge`, {
      method: 'DELETE',
      headers: { Cookie: sessionCookie }
    });
    expect(purgeRes.status).toBe(200);
    expect((await purgeRes.json()).data.purgedId).toBe(auditId);
  });
});
