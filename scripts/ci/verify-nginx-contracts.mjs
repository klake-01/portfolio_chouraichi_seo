#!/usr/bin/env node
/**
 * Pre-Deploy Live Nginx Routing, Security Header & SSI Contract Gate
 * Uses node:http so forbidden fetch headers (such as Host) are sent verbatim.
 * Exits with code 1 on any contract failure.
 */
import assert from 'node:assert/strict';
import http from 'node:http';
import https from 'node:https';

const BASE_URL = (process.env.E2E_BASE_URL || 'http://127.0.0.1:3000').replace(/\/+$/, '');
const parsedBase = new URL(BASE_URL);

function httpRequest(reqPath, headers = {}) {
  const client = parsedBase.protocol === 'https:' ? https : http;
  const targetPath = reqPath.startsWith('/') ? reqPath : `/${reqPath}`;

  return new Promise((resolve, reject) => {
    const req = client.request(
      {
        hostname: parsedBase.hostname,
        port: parsedBase.port || (parsedBase.protocol === 'https:' ? 443 : 80),
        path: targetPath,
        method: 'GET',
        headers,
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          const bodyText = Buffer.concat(chunks).toString('utf8');
          resolve({
            status: res.statusCode ?? 0,
            headers: {
              get(name) {
                const value = res.headers[name.toLowerCase()];
                if (value == null) return null;
                return Array.isArray(value) ? value.join(', ') : String(value);
              },
            },
            async text() {
              return bodyText;
            },
            async json() {
              return JSON.parse(bodyText);
            },
          });
        });
      }
    );

    req.on('error', reject);
    req.setTimeout(10000, () => req.destroy(new Error(`Request timeout for ${targetPath}`)));
    req.end();
  });
}

let passed = 0;
let failed = 0;

async function check(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`  PASS: ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`  FAIL: ${name} -> ${err?.message || err}`);
  }
}

async function main() {
  console.log(`Verifying Nginx routing, redirect, security header, and SSI contracts at ${BASE_URL}...\n`);

  await check('GET /healthz returns 200 ok with noindex header', async () => {
    const res = await httpRequest('/healthz');
    assert.equal(res.status, 200);
    const body = await res.text();
    assert.match(body, /ok/);
    assert.match(res.headers.get('x-robots-tag') || '', /noindex/i);
  });

  await check('Internal Docker Host: frontend resolves with 200 (never 301 HTTPS loop)', async () => {
    const res = await httpRequest('/', { Host: 'frontend' });
    assert.equal(res.status, 200);
  });

  await check('http://www.yassinechouraichi.com/ redirects 301 to https://www.yassinechouraichi.com/', async () => {
    const res = await httpRequest('/', {
      Host: 'www.yassinechouraichi.com',
      'X-Forwarded-Proto': 'http',
    });
    assert.equal(res.status, 301);
    assert.equal(res.headers.get('location'), 'https://www.yassinechouraichi.com/');
  });

  await check('Apex host yassinechouraichi.com redirects 301 to www', async () => {
    const res = await httpRequest('/', { Host: 'yassinechouraichi.com' });
    assert.equal(res.status, 301);
    assert.equal(res.headers.get('location'), 'https://www.yassinechouraichi.com/');
  });

  await check('Apex over http (any forwarded scheme) is a single 301 hop straight to https://www', async () => {
    for (const proto of ['http', 'https']) {
      const res = await httpRequest('/seo/', { Host: 'yassinechouraichi.com', 'X-Forwarded-Proto': proto });
      assert.equal(res.status, 301);
      assert.equal(res.headers.get('location'), 'https://www.yassinechouraichi.com/seo/');
    }
  });

  await check('Cloudflare CF-Visitor scheme http is redirected even when X-Forwarded-Proto claims https', async () => {
    const res = await httpRequest('/seo/seo-maroc/', {
      Host: 'www.yassinechouraichi.com',
      'X-Forwarded-Proto': 'https',
      'CF-Visitor': '{"scheme":"http"}',
    });
    assert.equal(res.status, 301);
    assert.equal(res.headers.get('location'), 'https://www.yassinechouraichi.com/seo/seo-maroc/');
  });

  await check('Legacy web pricing URLs redirect to /pricing/#web (no ?service= parameter URL)', async () => {
    for (const [from, to] of [
      ['/web-development/pricing/', '/pricing/#web'],
      ['/en/web-development/pricing/', '/en/pricing/#web'],
    ]) {
      const res = await httpRequest(from, { Host: 'www.yassinechouraichi.com', 'X-Forwarded-Proto': 'https' });
      assert.equal(res.status, 301);
      assert.equal(res.headers.get('location'), to);
    }
  });

  await check('HSTS is sent on the production host over https and never on other hosts', async () => {
    const prod = await httpRequest('/', { Host: 'www.yassinechouraichi.com', 'X-Forwarded-Proto': 'https' });
    assert.match(prod.headers.get('strict-transport-security') || '', /max-age=31536000/);
    const internal = await httpRequest('/', { Host: 'frontend' });
    assert.equal(internal.headers.get('strict-transport-security'), null);
  });

  await check('https://www.yassinechouraichi.com/ returns 200 with mandatory security headers', async () => {
    const res = await httpRequest('/', {
      Host: 'www.yassinechouraichi.com',
      'X-Forwarded-Proto': 'https',
    });
    assert.equal(res.status, 200);
    assert.ok(res.headers.get('x-frame-options'), 'Missing X-Frame-Options');
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.ok(res.headers.get('referrer-policy'), 'Missing Referrer-Policy');
    assert.ok(res.headers.get('permissions-policy'), 'Missing Permissions-Policy');
  });

  await check('/cdn-cgi/l/email-protection returns 301 redirect to /#contact (never 404)', async () => {
    const res = await httpRequest('/cdn-cgi/l/email-protection', {
      Host: 'www.yassinechouraichi.com',
      'X-Forwarded-Proto': 'https',
    });
    assert.equal(res.status, 301);
    assert.equal(res.headers.get('location'), 'https://www.yassinechouraichi.com/#contact');
  });

  await check('/seo/audit-seo without trailing slash returns 301 to /seo/audit-seo/', async () => {
    const res = await httpRequest('/seo/audit-seo');
    assert.equal(res.status, 301);
    assert.match(res.headers.get('location') || '', /\/seo\/audit-seo\/$/);
  });

  await check('Unknown path returns real HTTP 404 with X-Robots-Tag: noindex', async () => {
    const res = await httpRequest('/non-existent-ci-probe-route-404/');
    assert.equal(res.status, 404);
    assert.match(res.headers.get('x-robots-tag') || '', /noindex/i);
  });

  await check('Admin dashboard returns 200 with X-Robots-Tag: noindex, nofollow', async () => {
    const res = await httpRequest('/my-admin-portfolio-dashboard');
    assert.equal(res.status, 200);
    assert.match(res.headers.get('x-robots-tag') || '', /noindex,\s*nofollow/i);
  });

  await check('Blog hubs (/blog/ and /en/blog/) expand Nginx SSI cleanly', async () => {
    for (const path of ['/blog/', '/en/blog/']) {
      const res = await httpRequest(path);
      assert.equal(res.status, 200);
      const html = await res.text();
      assert.ok(!html.includes('include virtual'), `${path} left unexpanded SSI directive`);
      assert.ok(html.includes('id="blog-hub-data"'), `${path} missing expanded #blog-hub-data`);
    }
  });

  await check('/sitemap.xml and /sitemap-articles.xml return 200 XML payloads', async () => {
    const rootSitemap = await httpRequest('/sitemap.xml');
    assert.equal(rootSitemap.status, 200);
    assert.match(rootSitemap.headers.get('content-type') || '', /xml/i);
    assert.match(await rootSitemap.text(), /<sitemapindex|<urlset/);

    const artSitemap = await httpRequest('/sitemap-articles.xml');
    assert.equal(artSitemap.status, 200);
    assert.match(artSitemap.headers.get('content-type') || '', /xml/i);
    assert.match(await artSitemap.text(), /<urlset/);
  });

  await check('Proxied /api/v1/health reports UP', async () => {
    const res = await httpRequest('/api/v1/health');
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.status, 'UP');
  });

  console.log(`\nNginx Contract Summary: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error('Fatal Nginx contract error:', err);
  process.exit(1);
});
