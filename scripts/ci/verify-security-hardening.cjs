#!/usr/bin/env node
/**
 * Pre-Deploy Defensive Security Hardening Gate
 * Tests SQLi parameterization, JWT signature verification, Zod boundaries,
 * secret ciphertext omission, XSS non-execution in Chromium, and Redis 429 rate limiting.
 */
const { chromium } = require('@playwright/test');

const BASE_URL = (process.env.E2E_BASE_URL || 'http://127.0.0.1:3000').replace(/\/+$/, '');
const API_BASE = (process.env.E2E_API_URL || 'http://127.0.0.1:4000').replace(/\/+$/, '');
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@yassinechouraichi.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminSecure2026!';

async function runSecurityHardeningTests() {
  console.log(`Starting Security Hardening Suite against ${BASE_URL} (API: ${API_BASE})...\n`);
  let totalTests = 0;
  let passedTests = 0;
  const createdLeadIds = [];

  function assert(condition, testName, details = '') {
    totalTests += 1;
    if (condition) {
      passedTests += 1;
      console.log(`  PASS: ${testName}`);
    } else {
      console.error(`  FAIL: ${testName}${details ? ` - ${details}` : ''}`);
    }
  }

  // 1. SQL Injection Parameterization & Boundary Validation
  const sqliRes1 = await fetch(`${API_BASE}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: "' OR '1'='1' --", password: 'any_password' }),
  });
  const sqliJson1 = await sqliRes1.json();
  assert(
    sqliRes1.status === 400 && sqliJson1.error?.code === 'INVALID_INPUT',
    'SQLi in email rejected by Zod boundary (HTTP 400)',
    `got ${sqliRes1.status}`
  );

  const sqliRes2 = await fetch(`${API_BASE}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: `inject'--@chouraichi-test.com`,
      password: 'password123',
    }),
  });
  const sqliJson2 = await sqliRes2.json();
  assert(
    sqliRes2.status === 401 && sqliJson2.error?.code === 'INVALID_CREDENTIALS',
    'SQLi email string safely parameterized by Prisma (HTTP 401)',
    `got ${sqliRes2.status}`
  );

  const sqliLeadRes = await fetch(`${API_BASE}/api/v1/client-leads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: "Robert'; DROP TABLE audit_inquiries; --",
      email: 'sqli.test@chouraichi-test.com',
      serviceInterest: "SEO'; SELECT * FROM admin_users; --",
      message: "UNION SELECT password_hash FROM admin_users --",
      company: "Acme'; UPDATE admin_users SET role='ADMIN'; --",
    }),
  });
  const sqliLeadJson = await sqliLeadRes.json();
  if (sqliLeadJson?.data?.id) createdLeadIds.push(sqliLeadJson.data.id);
  assert(
    sqliLeadRes.status === 201 && sqliLeadJson.success === true,
    'SQLi probe in lead body ingested as literal text cleanly',
    `got ${sqliLeadRes.status}`
  );

  const readyRes = await fetch(`${API_BASE}/api/v1/ready`);
  const readyJson = await readyRes.json();
  assert(
    readyRes.status === 200 && readyJson.database === 'CONNECTED',
    'Database tables intact after SQLi probes'
  );

  // 2. Unauthorized Access & Tampered JWT Rejection
  for (const endpoint of [
    '/api/v1/admin/leads',
    '/api/v1/admin/audits',
    '/api/v1/admin/analytics',
    '/api/v1/admin/ai/providers',
    '/api/v1/admin/gsc/status',
    '/api/v1/admin/gsc/sync-logs',
    '/api/v1/admin/cms/gsc/overview',
    '/api/v1/admin/cms/gsc/pages',
    '/api/v1/admin/cms/gsc/queries',
    '/api/v1/admin/cms/gsc/opportunities'
  ]) {
    const res = await fetch(`${API_BASE}${endpoint}`);
    assert(res.status === 401, `Protected route ${endpoint} blocks unauthenticated access (401)`, `got ${res.status}`);
  }
  const behaviorExportUnauth = await fetch(`${API_BASE}/api/v1/admin/behavior/export`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ scope: 'full' }),
  });
  assert(
    behaviorExportUnauth.status === 401,
    'Protected route POST /api/v1/admin/behavior/export blocks unauthenticated access (401)',
    `got ${behaviorExportUnauth.status}`
  );

  // Forged admin token built at run time (no literal JWT in the repo for secret scanners to flag):
  // valid header + payload, signature that the server's secret can never produce.
  const b64url = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
  const forgedToken = `${b64url({ alg: 'HS256', typ: 'JWT' })}.${b64url({ id: 'forged', email: 'fake@fake.com', role: 'ADMIN' })}.INVALID_SIG`;
  const tamperedRes = await fetch(`${API_BASE}/api/v1/admin/leads`, {
    headers: { Cookie: `session_token=${forgedToken}` },
  });
  const tamperedJson = await tamperedRes.json();
  assert(
    tamperedRes.status === 401 && tamperedJson.error?.code === 'INVALID_TOKEN',
    'Tampered JWT cookie rejected (401 INVALID_TOKEN)',
    `got ${tamperedRes.status}`
  );

  // 3. Zod Buffer & Format Limits
  const oversizedRes = await fetch(`${API_BASE}/api/v1/client-leads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Oversized Tester',
      email: 'oversized@test.com',
      serviceInterest: 'SEO',
      message: 'A'.repeat(3500),
    }),
  });
  assert(oversizedRes.status === 400, 'Oversized payload (>3000 chars) blocked (400)', `got ${oversizedRes.status}`);

  const badUrlRes = await fetch(`${API_BASE}/api/v1/quick-audits`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ targetUrl: 'NOT_A_VALID_URL' }),
  });
  assert(badUrlRes.status === 400, 'Malformed URL rejected by Zod validator (400)', `got ${badUrlRes.status}`);

  // 4. Admin Auth, AI Provider Ciphertext Redaction & Real Browser XSS Check
  const loginRes = await fetch(`${API_BASE}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  });
  assert(loginRes.status === 200, 'Admin login succeeds cleanly with configured CI/staging credentials');
  const cookieMatch = (loginRes.headers.get('set-cookie') || '').match(/session_token=[^;]+/);
  const adminCookie = cookieMatch ? cookieMatch[0] : '';

  if (adminCookie) {
    const providersRes = await fetch(`${API_BASE}/api/v1/admin/ai/providers`, {
      headers: { Cookie: adminCookie },
    });
    const providersBody = await providersRes.text();
    assert(
      providersRes.status === 200 && !providersBody.includes('encryptedKey'),
      'AI providers endpoint sanitizes secret ciphertext (no encryptedKey field leaked)'
    );

    const gscStatusRes = await fetch(`${API_BASE}/api/v1/admin/gsc/status`, {
      headers: { Cookie: adminCookie },
    });
    const gscStatusBody = await gscStatusRes.text();
    assert(
      gscStatusRes.status === 200 &&
        !gscStatusBody.includes('encryptedClientSecret') &&
        !gscStatusBody.includes('encryptedRefreshToken') &&
        !gscStatusBody.includes('GOCSPX-'),
      'GSC status endpoint sanitizes OAuth ciphertext and Google secrets'
    );
  }

  const xssLeadRes = await fetch(`${API_BASE}/api/v1/client-leads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: `XSS-CI-Probe-${Date.now()}`,
      email: 'xss.probe@chouraichi-test.com',
      serviceInterest: 'Dev Web',
      message: `<script>window.XSS_DETECTED=true;</script><img src="x" onerror="window.XSS_DETECTED=true" />`,
    }),
  });
  const xssLeadJson = await xssLeadRes.json();
  if (xssLeadJson?.data?.id) createdLeadIds.push(xssLeadJson.data.id);
  assert(xssLeadRes.status === 201, 'XSS payload submitted as lead for DOM escape test');

  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(`${BASE_URL}/my-admin-portfolio-dashboard`, { waitUntil: 'networkidle' });
    const emailInput = page.locator('input[type="email"]');
    if (await emailInput.isVisible()) {
      await emailInput.fill(ADMIN_EMAIL);
      await page.locator('input[type="password"]').fill(ADMIN_PASSWORD);
      await page.locator('button[type="submit"]').click();
      await page.locator('aside').waitFor({ state: 'visible', timeout: 10000 });
    }
    await page.locator('aside button:has-text("Prospects")').click();
    await page.getByTestId('leads-view-active').waitFor({ state: 'visible', timeout: 8000 });
    await page.waitForTimeout(500);
    const xssExecuted = await page.evaluate(() => Boolean(window.XSS_DETECTED));
    assert(xssExecuted === false, 'Zero client-side XSS execution inside Admin Prospects table');
  } finally {
    await browser.close();
  }

  // Cleanup synthetic leads from this test run
  if (adminCookie && createdLeadIds.length > 0) {
    await fetch(`${API_BASE}/api/v1/admin/leads/bulk-purge`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ ids: createdLeadIds }),
    }).catch(() => {});
  }

  // 5. Brute-Force Rate Limiting (isolated synthetic IP so 127.0.0.1 is never locked out)
  const testIp = `198.51.100.${Math.floor(Math.random() * 200) + 10}`;
  let hitRateLimit = false;
  for (let i = 1; i <= 55; i++) {
    const bfRes = await fetch(`${API_BASE}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': testIp },
      body: JSON.stringify({ email: 'ratelimit.probe@ci-test.invalid', password: `invalid_pw_${i}` }),
    });
    if (bfRes.status === 429) {
      hitRateLimit = true;
      break;
    }
  }
  assert(hitRateLimit, 'Login brute-force rate limiter triggered HTTP 429 on isolated probe IP');

  // 6. Health & Latency Check
  const startHealth = Date.now();
  const healthRes = await fetch(`${API_BASE}/api/v1/health`);
  const healthMs = Date.now() - startHealth;
  assert(healthRes.status === 200, `Backend health probe UP (${healthMs}ms)`);

  console.log(`\nSecurity Hardening Result: ${passedTests}/${totalTests} passed.`);
  if (passedTests !== totalTests) process.exit(1);
}

runSecurityHardeningTests().catch((err) => {
  console.error('Security Hardening Suite failed:', err);
  process.exit(1);
});
