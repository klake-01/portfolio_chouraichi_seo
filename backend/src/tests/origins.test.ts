import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isAllowedOrigin, TRUSTED_PROXIES } from '../utils/origins.js';

test('production origins are allowed only over https without a port', () => {
  assert.equal(isAllowedOrigin('https://www.yassinechouraichi.com'), true);
  assert.equal(isAllowedOrigin('https://yassinechouraichi.com'), true);
  assert.equal(isAllowedOrigin('http://www.yassinechouraichi.com'), false);
  assert.equal(isAllowedOrigin('https://www.yassinechouraichi.com:8443'), false);
});

test('look-alike and foreign origins are rejected (no substring matching)', () => {
  for (const origin of [
    'https://evil.example',
    'https://yassinechouraichi.com.evil.example',
    'https://evil-yassinechouraichi.com',
    'https://www.yassinechouraichi.co',
    'null',
    'not a url',
  ]) {
    assert.equal(isAllowedOrigin(origin), false, origin);
  }
});

test('local stack origins stay allowed for development, CI and Docker', () => {
  assert.equal(isAllowedOrigin('http://127.0.0.1:3000'), true);
  assert.equal(isAllowedOrigin('http://localhost:5173'), true);
  assert.equal(isAllowedOrigin('http://frontend'), true);
  assert.equal(isAllowedOrigin('http://localhost.evil.example'), false);
});

test('only private networks are trusted to set X-Forwarded-For', () => {
  assert.ok(TRUSTED_PROXIES.includes('172.16.0.0/12'));
  assert.ok(!TRUSTED_PROXIES.some((range) => range.startsWith('0.0.0.0')));
});
