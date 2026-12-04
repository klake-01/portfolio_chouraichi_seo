import { test } from 'node:test';
import assert from 'node:assert/strict';
import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import jwt from '@fastify/jwt';
import { buildBehaviorExportZip } from '../services/behaviorZipExporter.js';
import { behaviorRoutes } from '../routes/behavior.js';
import { makeFixtureSnapshot } from './behaviorExportFixture.js';

test('buildBehaviorExportZip creates a valid PKZIP archive containing both PDF and Excel files', async () => {
  const snapshot = makeFixtureSnapshot();
  const res = await buildBehaviorExportZip(snapshot);

  assert.equal(res.filename, 'yassinechouraichi-analytics-behavior_complet_2026-11-07_to_2026-12-04.zip');
  assert.equal(res.pdfFilename, 'rapport-analytics-behavior_2026-11-07_2026-12-04.pdf');
  assert.equal(res.excelFilename, 'donnees-analytics-behavior_2026-11-07_2026-12-04.xlsx');
  assert.ok(res.pdfBytes > 5000);
  assert.ok(res.excelBytes > 2000);
  assert.ok(res.buffer.length > 5000);
  // ZIP local file header magic bytes: PK\x03\x04
  assert.equal(res.buffer[0], 0x50);
  assert.equal(res.buffer[1], 0x4b);
  assert.equal(res.buffer[2], 0x03);
  assert.equal(res.buffer[3], 0x04);

  const raw = res.buffer.toString('latin1');
  assert.ok(raw.includes(res.pdfFilename), 'ZIP central directory must list PDF file');
  assert.ok(raw.includes(res.excelFilename), 'ZIP central directory must list Excel file');
});

test('POST /api/v1/admin/behavior/export rejects unauthenticated and invalid-input requests', async () => {
  const app = Fastify();
  await app.register(cookie, { secret: 'test-cookie-secret' });
  await app.register(jwt, { secret: 'test-jwt-secret' });
  await app.register(behaviorRoutes);

  const unauth = await app.inject({
    method: 'POST',
    url: '/api/v1/admin/behavior/export',
    payload: { scope: 'full' }
  });
  assert.equal(unauth.statusCode, 401);

  const token = app.jwt.sign({ id: 'admin-1', email: 'admin@yassinechouraichi.com', role: 'ADMIN' });
  const badRange = await app.inject({
    method: 'POST',
    url: '/api/v1/admin/behavior/export',
    cookies: { session_token: token },
    payload: { from: '2026-12-10', to: '2026-12-01', scope: 'full' }
  });
  assert.equal(badRange.statusCode, 400);

  await app.close();
});
