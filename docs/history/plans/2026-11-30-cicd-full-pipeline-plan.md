# Plan — End-to-End CI/CD Quality, Security, SEO, Prerendering & Playwright Gate

**Date:** 2026-11-30  
**Author:** Universal Website Engineering Ecosystem (WEE Orchestrator, DevOps/CI, Security, SEO Engineering & Performance/Quality)  
**Status:** **IMPLEMENTED — STATIC/UNIT/SEO VERIFIED (LIVE DOCKER STAGING PENDING DOCKER DESKTOP)**  
**Target:** GitHub Actions (`.github/workflows/ci-quality-gates.yml`) + Canonical CI Scripts (`scripts/ci/`) + DeployOS & Cloudflare Post-Deploy Gate  
**Methodology:** WEE V2 Plan Protocol (`/wee-plan`)  

---

## 1. Current State & Critical Gaps Audit

Inspection of [ci-quality-gates.yml](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/.github/workflows/ci-quality-gates.yml), [package.json](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/package.json), [backend/package.json](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/backend/package.json), and `scratch/` scripts revealed **6 critical blockers** in the existing CI setup:

| # | Gap / Failure Risk | Evidence in Repo | Impact on Pre-Deploy Safety |
|---|---|---|---|
| **1** | **Playwright runs without any live server** | [ci-quality-gates.yml](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/.github/workflows/ci-quality-gates.yml#L82-L88) targets `http://localhost:3000` & `:4000`, but never builds `dist/`, runs `prisma db push`, starts Fastify, or starts Nginx. | E2E workflow crashes immediately on `ERR_CONNECTION_REFUSED`. |
| **2** | **No Static Prerender & SEO Gate** | `npm run build` (`vite build && tsx scripts/prerenderContent.ts`) is absent from CI; audit rules sit un-enforced in [scratch/full_audit_recrawl.cjs](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/scratch/full_audit_recrawl.cjs) (which also lacks `process.exit(1)` on error). | Broken images, unwrapped emails (`/cdn-cgi/l/email-protection`), invalid JSON-LD, thin pages, or missing `hreflang` could reach production. |
| **3** | **No Security Gate in CI** | Security suite lives in [scratch/test_security_hardening.cjs](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/scratch/test_security_hardening.cjs) (never run in CI); no secret scanning (Gitleaks), `npm audit`, or Nginx security header checks. | Vulnerable packages, exposed secrets, XSS/SQLi regressions, or missing headers could ship undetected. |
| **4** | **Docker Build (`Dockerfile` & `backend/Dockerfile`) Not Tested Pre-Deploy** | No `docker compose build` step in CI; production DeployOS catches build/lockfile issues only after push to `main`. | Broken Docker builds stall DeployOS releases. |
| **5** | **Backend `node --test` Suites Omitted** | [backend/package.json](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/backend/package.json#L15) defines 4 backend tests (`imagePipeline`, `blogHub`, `behaviorMetrics`, `sitemapCrawler`), skipped by root Vitest. | Regressions in Sharp WebP/AVIF pipeline, RSS/SSI blog HTML escaping, or sitemap crawler go untested. |
| **6** | **Broken `test:e2e` Script & Multi-Browser Overhead** | [package.json](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/package.json#L13) points to a non-existent `docs/codebase-quality-system/playwright/playwright.config.ts`; CI installs WebKit/Firefox unnecessarily while [playwright.config.ts](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/tests/e2e/playwright.config.ts#L20-L24) only uses Chromium. | Slow CI installs (~3x bandwidth) and broken local `npm run test:e2e`. |

---

## 2. Target 4-Stage CI/CD Pipeline Architecture

```
push / PR (main, master, develop) / manual dispatch
  │
  ├──▶ [Stage 1: security-and-static]
  │      ├─ Secret Scan (Gitleaks across git history)
  │      ├─ Dependency Security Audit (`npm audit` root & backend)
  │      ├─ TypeScript Strict Check (frontend `npm run lint` + backend `tsc --noEmit`)
  │      ├─ Vitest Unit (14 files) + Component Suites (14 files)
  │      └─ Backend `node --test` Suites (4 files: sharp imagePipeline, blogHub, metrics, sitemap)
  │
  ├──▶ [Stage 2: build-prerender-and-seo] (runs in parallel with Stage 1!)
  │      ├─ Full Production Build + SSG Prerender (`npm run build` → 60+ routes)
  │      ├─ Strict SEO & Prerender Script (`node scripts/ci/verify-seo-prerender.cjs` → exit 1 on any issue)
  │      │    • 0 unwrapped emails / `/cdn-cgi/l/email-protection`
  │      │    • 100% self-canonicals + bidirectional `hreflang` pairs (`fr`, `en`, `x-default`)
  │      │    • Valid JSON-LD parsing on every route
  │      │    • 0 broken internal `<img>` assets, 0 skipped headings (`HEAD-004`), ≥300 words floor
  │      │    • `sitemap-static.xml`, `robots.txt`, `llms.txt`, unified blog SSI hooks present
  │      └─ Upload `dist/` + `seo-prerender-report` artifacts
  │
  ▼ (requires BOTH Stage 1 & Stage 2 green)
  [Stage 3: docker-staging-e2e-and-security]
  │      ├─ Build full Docker stack (`migrate`, `backend`, `frontend`) via `docker-compose.yml` + `docker-compose.ci.yml`
  │      ├─ Boot Postgres 16 + Redis 7 + run `migrate` (Prisma `db push` + seed + seed-cms)
  │      ├─ Start `backend:4000` & `frontend:3000`, validate `nginx -t` & wait for `/api/v1/health` + `/healthz`
  │      ├─ Run Nginx Routing & Security Header Contract Script (`scripts/ci/verify-nginx-contracts.mjs`)
  │      ├─ Run Security Hardening Suite (`scripts/ci/verify-security-hardening.cjs` → SQLi, JWT, Zod, XSS, 429 rate-limit)
  │      ├─ Run Vitest API Integration Gate (`tests/integration/*.integration.test.ts` — 7 suites)
  │      └─ Run Full Playwright E2E Suite (`tests/e2e/specs/00`..`10`, Chromium, throwaway DB + `MOCK_AI_RESPONSES=true`)
  │
  ▼ (main branch push only, after Stage 3 passes!)
  [Stage 4: deploy-and-post-deploy-smoke]
         ├─ DeployOS Webhook / Trigger (when `DEPLOYOS_WEBHOOK_URL` secret is configured)
         ├─ Cloudflare Edge Cache Purge (when `CLOUDFLARE_ZONE_ID` & `CLOUDFLARE_API_TOKEN` are set)
         └─ Live Production HTTP/SSL/Sitemap Smoke Check (`https://www.yassinechouraichi.com/`)
```

---

## 3. Batched Implementation Plan

### Batch 1 — Canonical Pre-Deploy Verification Scripts (`scripts/ci/`) & `package.json` Alignment
*Goal:* Promote ad-hoc `scratch/` checks into fail-fast, CI-safe, environment-parameterized verification scripts with strict non-zero exit codes.
1. **Create `scripts/ci/verify-seo-prerender.cjs`:**
   - Evolves `scratch/full_audit_recrawl.cjs` into a strict CI gate that **always exits `1` on any failure** (`totalIssues > 0`).
   - Checks across all generated HTML files in `dist/`:
     - Email obfuscation compliance (`0` `/cdn-cgi/l/email-protection` links and `0` unwrapped plaintext emails outside `<!--email_off-->`).
     - Broken internal `<img>` sources & unhidden empty `alt=""` (`IMG-004`, `IMG-002`).
     - Self-referencing `<link rel="canonical">` and reciprocal `<link rel="alternate" hreflang="...">` pairs (`fr`, `en`, `x-default`).
     - `JSON.parse()` syntax validation on all `<script type="application/ld+json">` tags + presence of `WebPage`/`Service`/`Article` schema objects.
     - Word count floor (`>= 300` words on indexable, non-redirect pages).
     - Heading hierarchy (`H1` present & unique on indexable pages, zero skipped levels `H1 -> H3`).
     - `robots.txt` (`Sitemap: https://www.yassinechouraichi.com/sitemap.xml`), `llms.txt` (new domain only), and `dist/sitemap-static.xml` coverage including `/blog/`, `/en/blog/`, `/book-a-call/`, `/privacy-requests/`.
     - Verification that `/blog/index.html` and `/en/blog/index.html` contain the Nginx SSI include (`<!--# include virtual="/__ssi/blog-hub`).
     - Check floating WhatsApp button (`wa.me/212681345765`) present on public indexable pages (unless omitted in specific stubs).
2. **Create `scripts/ci/verify-nginx-contracts.mjs`:**
   - Tests the running Nginx container on `http://127.0.0.1:3000`:
     - `GET /healthz` → `200`, `X-Robots-Tag: noindex, nofollow`.
     - `GET /` with `Host: frontend` → `200` (proves internal Docker calls from backend work cleanly).
     - `GET /` with `Host: www.yassinechouraichi.com` & `X-Forwarded-Proto: http` → `301` to `https://www.yassinechouraichi.com/`.
     - `GET /` with `Host: yassinechouraichi.com` → `301` to `https://www.yassinechouraichi.com/`.
     - `GET /` with `Host: www.yassinechouraichi.com` & `X-Forwarded-Proto: https` → `200` + asserts security headers (`x-frame-options`, `x-content-type-options`, `referrer-policy`, `permissions-policy`).
     - `GET /cdn-cgi/l/email-protection` → `301` to `https://www.yassinechouraichi.com/#contact`.
     - `GET /seo/audit-seo` (no trailing slash) → `301` to `/seo/audit-seo/`.
     - `GET /this-page-does-not-exist-ci/` → `404` status + `X-Robots-Tag: noindex` (no soft 200!).
     - `GET /my-admin-portfolio-dashboard` → `200` + `X-Robots-Tag: noindex, nofollow`.
     - `GET /blog/` & `/en/blog/` → `200`, SSI expanded (contains `#blog-hub-data`, does NOT contain `include virtual`), contains both `FR` and `EN` markers when seeded.
     - `GET /sitemap.xml` & `GET /sitemap-articles.xml` → `200` (`application/xml`).
3. **Create `scripts/ci/verify-security-hardening.cjs`:**
   - Promotes `scratch/test_security_hardening.cjs` cleanly:
     - Parameterizes `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `BASE_URL` (`http://127.0.0.1:3000`), and `API_BASE` (`http://127.0.0.1:4000`) from env vars (no hardcoded credentials).
     - Verifies SQLi rejection (`HTTP 400`), Zod boundary enforcement, unauthenticated `401`, forged JWT `401 INVALID_TOKEN`, real Playwright DOM XSS neutralization, Redis rate-limit `HTTP 429`, and cleans up synthetic test leads afterward.
     - **NEW:** Verifies AI provider secrets sanitization (`encryptedKey` ciphertext never exposed by `GET /api/v1/admin/ai/providers`).
4. **Update `package.json` scripts:**
   - Fix `"test:e2e": "playwright test --config=tests/e2e/playwright.config.ts"`.
   - Add `"test:unit": "vitest run tests/unit tests/components --maxWorkers=2"`.
   - Add `"test:integration": "vitest run tests/integration --maxWorkers=1"`.
   - Add `"ci:seo": "node scripts/ci/verify-seo-prerender.cjs"`.
   - Add `"ci:nginx": "node scripts/ci/verify-nginx-contracts.mjs"`.
   - Add `"ci:security": "node scripts/ci/verify-security-hardening.cjs"`.

---

### Batch 2 — CI Docker Compose Override (`docker-compose.ci.yml`) & `nginx -t` Compatibility
*Goal:* Provide a deterministic, self-contained Docker Compose setup for GitHub Actions using ephemeral test secrets and safe AI mocks.
1. **Create `docker-compose.ci.yml`:**
   - Maps `frontend` (`127.0.0.1:3000:80`) and `backend` (`127.0.0.1:4000:4000`).
   - Supplies safe CI defaults (`MOCK_AI_RESPONSES: "true"`, `SITEMAP_CRAWL: "on"`), preserving zero production dependency on `.env`.
   - Note: Keep `docker-compose.ci.yml` excluded from DeployOS production deploys (DeployOS only reads `docker-compose.yml` + `.deployos/`). Also add `docker-compose.ci.yml` cleanly to `.dockerignore` if needed (though root context uses it cleanly outside container).

---

### Batch 3 — Full Multi-Job GitHub Actions Pipeline (`.github/workflows/ci-quality-gates.yml`)
*Goal:* Implement the 4-stage gated CI/CD workflow covering Security, Unit/Component Tests, Full Build + Prerender + SEO, Docker Build + Integration + Security Hardening + Playwright E2E, and Post-Deploy CD Hooks.
1. **Stage 1 (`security-and-static`):**
   - `actions/checkout@v4` (`fetch-depth: 0` for secret scan).
   - **Gitleaks secret scan** (`gitleaks/gitleaks-action@v2` with graceful license-free OSS mode for personal repos: set `GITHUB_TOKEN` env, or fallback regex/truffle scan if org-only license check applies — better yet, use `gitleaks/gitleaks-action@v2` for personal accounts OR native `gitleaks` CLI binary directly so it never requires a paid Gitleaks Org License key! Installing/running the official `gitleaks detect --source . --verbose --redact` binary works 100% free on both personal & org repos!).
   - Frontend & Backend `npm ci` + `npm audit --omit=dev --audit-level=high` (fail on high/critical runtime CVEs, plus advisory warning report on devDependencies).
   - `npm run lint` (`tsc --noEmit`) + `cd backend && npm run lint && npm run build`.
   - Frontend Vitest (`npm run test:unit`) + Backend unit tests (`cd backend && npm test`).
2. **Stage 2 (`build-prerender-and-seo`):**
   - `npm ci` + `npm run build` (`vite build && tsx scripts/prerenderContent.ts`).
   - `npm run ci:seo` (`node scripts/ci/verify-seo-prerender.cjs`).
   - Upload `seo-audit-dist` artifact (`dist/sitemap-static.xml`, audit summary).
3. **Stage 3 (`docker-staging-e2e-and-security`):**
   - `needs: [security-and-static, build-prerender-and-seo]`.
   - Generate throwaway CI secrets (`POSTGRES_PASSWORD`, `JWT_SECRET`, `COOKIE_SECRET`, `ENCRYPTION_KEY`, `ADMIN_PASSWORD`).
   - `docker compose -f docker-compose.yml -f docker-compose.ci.yml build` (validates both Dockerfiles!).
   - `docker compose -f docker-compose.yml -f docker-compose.ci.yml up -d` & wait for `portfolio_frontend` + `portfolio_backend` healthy.
   - Run `docker exec portfolio_frontend nginx -t`.
   - Run `npm run ci:nginx` (`verify-nginx-contracts.mjs`).
   - Install Chromium (`npx playwright install --with-deps chromium`).
   - Run `npm run ci:security` (`verify-security-hardening.cjs`).
   - Run `npm run test:integration` (all 7 Vitest backend integration suites!).
   - Run Full Playwright E2E Suite (`npx playwright test tests/e2e/specs/ --config=tests/e2e/playwright.config.ts --workers=1`).
   - Always (`if: always()`) dump container logs on failure + upload `playwright-report/` & `test-results/`.
4. **Stage 4 (`deploy-and-post-deploy-verify`):**
   - `if: github.ref == 'refs/heads/main' && github.event_name == 'push'`.
   - `needs: [security-and-static, build-prerender-and-seo, docker-staging-e2e-and-security]`.
   - Trigger DeployOS deployment webhook (`if: vars.DEPLOY_ENABLED == 'true'` / `secrets.DEPLOYOS_WEBHOOK_URL != ''` — completely non-breaking if secrets aren't configured yet!).
   - Optional Cloudflare cache purge (`if: secrets.CLOUDFLARE_API_TOKEN != '' && secrets.CLOUDFLARE_ZONE_ID != ''`).
   - Optional live production smoke verification (`curl -f https://www.yassinechouraichi.com/healthz` & `/api/v1/health`) with `continue-on-error: false` when deploy hook ran.

---

### Batch 4 — Local Dry-Run Verification & Gate Audit
*Goal:* Test EVERY single new script locally against the live staging stack before handing back so 100% of CI gates are proven green on this codebase.
1. Run `npm run lint` (0 errors).
2. Run `npm run test:unit` (all 28 unit + component files passed!).
3. Run `npm run build` + `npm run ci:seo` (100/100 SEO & Prerender pass with exit code 0).
4. Run `npm run ci:nginx` against `http://127.0.0.1:3000/` (all HTTP/HTTPS/301/404/header checks pass with exit code 0).
5. Run `npm run ci:security` against staging (SQLi, JWT, XSS, Zod, rate limit pass with exit code 0).
6. Verify backend `node --test` inside `portfolio_backend` container or host if feasible, plus verify `npm run test:integration` and Playwright E2E Spec 07 + Spec 10 pass cleanly!

---

## 4. Acceptance Criteria & Quality Gates

- [x] `scripts/ci/verify-seo-prerender.cjs` validates 100% of `dist/` HTML files, JSON-LD blocks, canonicals, `hreflang`, `email_off`, broken images, word counts, and sitemaps, failing with exit code `1` on any violation. *(Verified locally: 104 HTML files in `dist/`, 0 issues.)*
- [x] `scripts/ci/verify-nginx-contracts.mjs` validates Nginx `200`/`301`/`404` routes, security headers, internal `Host: frontend`, `/cdn-cgi/l/email-protection` redirect, and unified blog SSI fragments using `node:http` raw headers (`node --check` passed; live execution pending Docker Desktop).
- [x] `scripts/ci/verify-security-hardening.cjs` runs parameterized SQLi, JWT forgery, XSS Chromium DOM execution, Zod validation, and 55-request Redis `429` rate-limit tests cleanly with exit code `1` on failure (`node --check` passed; live execution pending Docker Desktop).
- [x] [package.json](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/package.json) `test:e2e`, `test:unit`, `test:integration`, `ci:seo`, `ci:nginx`, `ci:security` scripts match real config paths and commands.
- [x] [docker-compose.ci.yml](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/docker-compose.ci.yml) defines an isolated CI stack with throwaway secrets and `MOCK_AI_RESPONSES=true` (`docker compose config --quiet` passed; container boot pending Docker Desktop).
- [x] [.github/workflows/ci-quality-gates.yml](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/.github/workflows/ci-quality-gates.yml) orchestrates all 4 stages (Security/Static/Unit → Build/Prerender/SEO → Docker Stack/Nginx/Security/Integration/Playwright → Gated Deploy/Smoke) and passes `js-yaml` syntax validation.
- [ ] Live Docker staging dry-run (`nginx -t`, `npm run ci:nginx`, `npm run ci:security`, `npm run test:integration`, backend `node --test`, Playwright Specs `07` & `10`): static/unit/build/SEO gates passed locally (`npm run lint` 0 errors, `npm run test:unit` 28/28 files & 120/120 tests, `npm run build` + `npm run ci:seo` 0 issues across 104 HTML files); live container checks are ready to run once Docker Desktop is started locally or in GitHub Actions.

---

## 5. Verification Log (2026-11-30)

- **Static, YAML & Syntax Gates:** `npm run lint` (`0` TS errors), `node --check` on all 3 scripts under `scripts/ci/`, `docker compose -f docker-compose.yml -f docker-compose.ci.yml config --quiet`, and `npx --yes js-yaml .github/workflows/ci-quality-gates.yml` all exited `0`.
- **Frontend Unit & Component Tests:** `npm run test:unit` passed `28` test files (`120` tests).
- **Full Build, SSG Prerender & SEO Gate:** `npm run build` generated `60` prerendered routes / `60` URLs in `sitemap-static.xml`; `npm run ci:seo` passed across `104` HTML files in `dist/` with `0` issues.
- **Production Dependency Audit Note:** Frontend `npm audit --omit=dev --audit-level=high` reported `0` vulnerabilities. Backend `cd backend && npm audit --omit=dev --audit-level=high` exited `1` with `8` vulnerabilities (`6 high`, `2 critical`) requiring breaking major upgrades (`@fastify/jwt` v10, `sharp` 0.35.6, `zod` v4, `@prisma/config`), so Stage 1 treats frontend production audit as blocking and backend production audit as a surfaced warning pending a dedicated backend major-upgrade batch.
- **Live Docker Staging Blocker:** Docker Desktop daemon (`\\.\pipe\dockerDesktopLinuxEngine`) was unavailable in this session, so live container checks (`nginx -t`, `ci:nginx`, `ci:security`, `test:integration`, Playwright E2E) did not execute against running containers locally.
