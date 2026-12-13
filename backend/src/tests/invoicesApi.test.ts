import test from 'node:test';
import assert from 'node:assert/strict';
import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import jwt from '@fastify/jwt';
import { invoiceRoutes } from '../routes/invoices.js';

async function buildTestApp() {
  const app = Fastify({ logger: false });
  await app.register(cookie, { secret: 'test-cookie-secret' });
  await app.register(jwt, { secret: 'test-jwt-secret' });
  await app.register(invoiceRoutes);
  return app;
}

test('Admin invoice endpoints reject unauthenticated requests with 401', async () => {
  const app = await buildTestApp();
  const routes: Array<[string, 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE']> = [
    ['/api/v1/admin/invoices/profile', 'GET'],
    ['/api/v1/admin/invoices/profile', 'PUT'],
    ['/api/v1/admin/invoices', 'GET'],
    ['/api/v1/admin/invoices', 'POST'],
    ['/api/v1/admin/invoices/00000000-0000-4000-8000-000000000001', 'GET'],
    ['/api/v1/admin/invoices/00000000-0000-4000-8000-000000000001', 'PUT'],
    ['/api/v1/admin/invoices/00000000-0000-4000-8000-000000000001/pdf', 'GET'],
    ['/api/v1/admin/invoices/00000000-0000-4000-8000-000000000001/sign-link', 'POST'],
    ['/api/v1/admin/invoices/00000000-0000-4000-8000-000000000001/status', 'PATCH'],
    ['/api/v1/admin/invoices/00000000-0000-4000-8000-000000000001', 'DELETE'],
  ];

  for (const [url, method] of routes) {
    const res = await app.inject({ method, url });
    assert.equal(res.statusCode, 401, `${method} ${url} must require admin auth`);
  }
  await app.close();
});

test('Public signing endpoints reject short/malformed tokens with 404 without hitting DB', async () => {
  const app = await buildTestApp();
  const getRes = await app.inject({ method: 'GET', url: '/api/v1/public/invoices/sign/too-short' });
  assert.equal(getRes.statusCode, 404);

  const pdfRes = await app.inject({ method: 'GET', url: '/api/v1/public/invoices/sign/too-short/pdf' });
  assert.equal(pdfRes.statusCode, 404);

  const postRes = await app.inject({
    method: 'POST',
    url: '/api/v1/public/invoices/sign/too-short',
    payload: { signerName: 'Test', consentAccepted: true, signatureDataUrl: 'bad' },
  });
  assert.equal(postRes.statusCode, 404);
  await app.close();
});
