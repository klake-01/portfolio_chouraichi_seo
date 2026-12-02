# Playbook: SEO Audit Remediation, Static Prerendering & Multi-Lingual Crawlability

**Ecosystem:** Universal Website Engineering Ecosystem (WEE)  
**Task Type:** SEO Audit Remediation & Crawler Parity  
**Authoritative Documentation:** `docs/04-seo-engineering/`, `docs/02-system-architecture/`, `docs/06-performance-quality/`  

---

## 1. When to Use This Playbook

Use this playbook whenever:
- Running an automated crawler audit (e.g. AuditScrape, Screaming Frog, Ahrefs, SEMrush) reveals crawler depth issues, thin content warnings (<300 words), or sitemap errors.
- Modifying public routes, canonical URLs, or reciprocal hreflang tags across French and English silos.
- Verifying server-side prerendered HTML delivery and Nginx SSI includes for blog hubs.

---

## 2. Architecture & Invariants

1. **Static HTML Prerendering:**
   - Run `npm run build` which invokes `scripts/prerenderContent.ts`.
   - Generates 60 static HTML files in `dist/` with full semantic markup (700–1,400 words) inside `<div id="root" data-prerendered="...">`.
   - Generates `dist/sitemap-static.xml` containing all 56 indexable URLs.

2. **Sitemap Resilience:**
   - Nginx handles `/sitemap.xml` with:
     ```nginx
     location ~ ^/sitemap(?:-cms|-pages)?\.xml$ {
         proxy_pass http://$backend_upstream;
         proxy_intercept_errors on;
         error_page 500 502 503 504 = @sitemap_static;
     }
     location @sitemap_static {
         try_files /sitemap-static.xml =503;
     }
     ```
   - If the backend is down, Nginx answers 200 with `sitemap-static.xml` and `X-Sitemap-Source: static-fallback`.

3. **Dynamic Blog Hub SSI:**
   - `/blog/index.html` and `/en/blog/index.html` carry an SSI directive:
     `<!--# include virtual="/__ssi/blog-hub?lang=fr" -->`
   - Proxies to Fastify's `/api/v1/public/blog-hub-fragment?lang=fr`.
   - On the client, React grabs `__ycBlogHubData` directly from the server HTML with zero loading spinner.
   - If the backend is offline, `ssi_silent_errors on;` prevents any 502 error.

4. **Multi-Lingual Parity:**
   - Every page has an exact twin: French at `/path/` and English at `/en/path/`.
   - Reciprocal `<link rel="alternate" hreflang="fr" ...>` and `hreflang="en" ...>`.
   - Primary French edition declared as `hreflang="x-default"`.
   - Heading tags in SSR markup must have period punctuation directly inside the span (`word.`) to avoid whitespace separation in DOM text.

---

## 3. Verification Protocol

Run the following test matrix to guarantee 100% compliance:

```bash
# 1. Run full backend unit and integration tests
docker exec portfolio_backend sh -c "node --test dist/tests/*.test.js"   # npm is not shipped in the runtime image

# 2. Run full Vitest test suite
npx vitest run --no-file-parallelism

# 3. Run Playwright E2E suites
npx playwright test --config tests/e2e/playwright.config.ts tests/e2e/specs/10-prerender-resilience.spec.ts
npx playwright test --config tests/e2e/playwright.config.ts tests/e2e/specs/07-full-staging-e2e-regression.spec.ts

# 4. Rebuild production bundle and sync container
npm run build
docker cp dist/. portfolio_frontend:/usr/share/nginx/html/
```
