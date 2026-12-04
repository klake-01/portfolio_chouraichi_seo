import assert from 'node:assert/strict';
import test from 'node:test';
import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import jwt from '@fastify/jwt';
import { cmsGscRoutes } from '../routes/cmsGsc.js';

async function buildTestApp() {
  const app = Fastify();
  await app.register(cookie, { secret: 'test-cookie-secret' });
  await app.register(jwt, { secret: 'test-jwt-secret' });
  await app.register(cmsGscRoutes);
  return app;
}

test('GSC protected endpoints reject unauthenticated requests with 401', async () => {
  const app = await buildTestApp();

  const endpoints: Array<{ method: 'GET' | 'POST'; url: string; payload?: Record<string, unknown> }> = [
    { method: 'GET', url: '/api/v1/admin/gsc/status' },
    { method: 'GET', url: '/api/v1/admin/cms/gsc/overview' },
    { method: 'POST', url: '/api/v1/admin/gsc/sync', payload: { windowDays: 28 } },
    {
      method: 'POST',
      url: '/api/v1/admin/pages/00000000-0000-0000-0000-000000000000/keywords',
      payload: { keywordText: 'audit seo' }
    }
  ];

  for (const ep of endpoints) {
    const res = await app.inject({
      method: ep.method,
      url: ep.url,
      payload: ep.payload
    });
    assert.equal(res.statusCode, 401, `${ep.method} ${ep.url} must return 401`);
  }

  await app.close();
});

test('PUT /api/v1/admin/gsc/oauth-config rejects desktop installed JSON and empty payload cleanly', async () => {
  const app = await buildTestApp();
  const token = app.jwt.sign({ id: 'admin-1', email: 'admin@yassinechouraichi.com', role: 'ADMIN' });

  const installedRes = await app.inject({
    method: 'PUT',
    url: '/api/v1/admin/gsc/oauth-config',
    cookies: { session_token: token },
    payload: {
      rawJson: JSON.stringify({
        installed: {
          client_id: 'desktop-app.apps.googleusercontent.com',
          client_secret: 'desktop-secret',
          redirect_uris: ['http://localhost']
        }
      })
    }
  });
  assert.equal(installedRes.statusCode, 400);
  const installedBody = installedRes.json() as { success: boolean; error: string };
  assert.equal(installedBody.success, false);
  assert.match(installedBody.error, /Desktop|Application Web/i);

  const emptyRes = await app.inject({
    method: 'PUT',
    url: '/api/v1/admin/gsc/oauth-config',
    cookies: { session_token: token },
    payload: {}
  });
  assert.equal(emptyRes.statusCode, 400);

  const emailAutofillRes = await app.inject({
    method: 'PUT',
    url: '/api/v1/admin/gsc/oauth-config',
    cookies: { session_token: token },
    payload: { clientId: 'admin@yassinechouraichi.com', clientSecret: 'anything' }
  });
  assert.equal(emailAutofillRes.statusCode, 400);

  await app.close();
});

test('GET /api/auth/google/callback redirects cleanly on access_denied, missing params, and invalid state', async () => {
  const app = await buildTestApp();

  const deniedRes = await app.inject({
    method: 'GET',
    url: '/api/auth/google/callback?error=access_denied'
  });
  assert.equal(deniedRes.statusCode, 302);
  assert.match(
    String(deniedRes.headers.location),
    /\/my-admin-portfolio-dashboard\?cmsTab=settings&gscAuth=denied&gscReason=access_denied#settings-gsc$/
  );

  const missingRes = await app.inject({
    method: 'GET',
    url: '/api/auth/google/callback'
  });
  assert.equal(missingRes.statusCode, 302);
  assert.match(
    String(missingRes.headers.location),
    /gscAuth=error&gscReason=missing_code_or_state#settings-gsc$/
  );

  const invalidStateRes = await app.inject({
    method: 'GET',
    url: '/api/auth/google/callback?code=fake&state=unknown-state-token'
  });
  assert.equal(invalidStateRes.statusCode, 302);
  assert.match(
    String(invalidStateRes.headers.location),
    /gscAuth=error&gscReason=invalid_or_expired_state#settings-gsc$/
  );

  await app.close();
});
