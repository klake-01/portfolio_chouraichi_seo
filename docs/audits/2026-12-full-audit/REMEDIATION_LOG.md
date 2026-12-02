# Remediation Log — 2026-12 Full Audit

Status of every finding in [INSPECTION_LOG.md](INSPECTION_LOG.md) after the fix batch of 2026-12-01.
`FIXED` = changed in code/config and verified on the rebuilt local Docker stack; `OPS` = needs a manual
action outside the repository (Cloudflare / production server); `CONTENT` = editorial change in the CMS;
`ACCEPTED` = kept on purpose, with the reason.

Verification commands: [../../tooling/RUNBOOK.md](../../tooling/RUNBOOK.md). Re-measurement results: section "After" at the end.

## Security

| ID | Status | Change | Where |
|---|---|---|---|
| P8-06 CORS reflects any origin | FIXED | Exact allow-list (`https://www.yassinechouraichi.com`, apex, local hosts, `CORS_ORIGINS` env); unknown or look-alike origins get no CORS headers. Unit tests + E2E 11.4 + CI Stage 4 prod check. | `backend/src/utils/origins.ts`, `backend/src/server.ts`, `backend/src/tests/origins.test.ts` |
| P8-04 rate-limit bypass via X-Forwarded-For | FIXED | nginx sends one client IP (`CF-Connecting-IP` in prod, TCP peer locally) instead of appending the client chain; Fastify trusts only private proxy ranges. Re-probe: rotating spoofed XFF now gets 429 after 50 attempts. | `nginx.conf` (`map $client_ip`), `backend/src/utils/origins.ts` (`TRUSTED_PROXIES`) |
| P0-01 security headers dropped on `location /` | FIXED | Headers moved to `deploy/nginx/security-headers.conf`, included at server level and in every location that sets its own `add_header`. `ci:nginx` 12/12. | `nginx.conf`, `deploy/nginx/security-headers.conf`, `Dockerfile` |
| P8-01 / P8-09 no CSP | FIXED (baseline) | `Content-Security-Policy: frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'` + COOP/CORP. Script sources are not restricted because GTM injects vendor scripts; a strict script CSP needs a nonce/allow-list per GTM tag. | `deploy/nginx/security-headers.conf` |
| P0-02 nginx version exposed | FIXED | `server_tokens off` (origin now `Server: nginx`). | `nginx.conf` |
| P8-07 nginx 1.27.5 known CVEs | FIXED | Base image `nginx:1.30-alpine` (1.30.8) + `apk upgrade`. | `Dockerfile` |
| P8-08 admin prefix answers 200 for any suffix | FIXED | `location ~ ^/my-admin-portfolio-dashboard/?$`; `.bak`, `- Copy` → 404. | `nginx.conf` |
| P1-01 backend deps (2 critical, 6 high) | FIXED | `@fastify/jwt` 10.2.9 (fast-jwt 6), `sharp` 0.35.6, `zod` 4.6.7 (4 `z.record` calls migrated), npm `overrides` for `effect` ≥ 3.22.1 and `deepmerge-ts` ≥ 8. `npm audit`: 0. | `backend/package.json`, `backend/src/routes/analytics.ts`, `cmsSeo.ts` |
| P1-02 `xlsx` (no npm fix) | FIXED | Official SheetJS 0.20.3 tarball. Root `npm audit`: 0. | `package.json` |
| P1-03 frontend image 3 critical / 74 high | FIXED | nginx 1.30 on Alpine 3.24.4 + `apk upgrade`: Trivy 0 HIGH/CRITICAL. | `Dockerfile` |
| P1-04 backend image CVEs | FIXED | `apk upgrade`; npm/npx/corepack (source of cross-spawn, brace-expansion CVEs) removed from the runtime image: Trivy 0 HIGH/CRITICAL. | `backend/Dockerfile`, `backend/docker-entrypoint.sh` |
| P1-06 images run as root | FIXED (frontend) / ACCEPTED (backend entry) | Frontend runs as `nginx` (uid 101) on port 80. Backend: the entrypoint starts as root only to re-own the existing uploads volume, then every process (server, migrate job) runs as `node` via `su-exec`. Trivy DS-0002 still flags the backend Dockerfile by design. | `Dockerfile`, `backend/Dockerfile`, `backend/docker-entrypoint.sh` |
| P1-07 no backend HEALTHCHECK | FIXED | `HEALTHCHECK` on `/api/v1/health`. | `backend/Dockerfile` |
| P1-08 GCM tag length | FIXED | 128-bit `authTagLength` enforced, IV/tag lengths checked before decrypt (existing ciphertexts stay readable). | `backend/src/utils/cryptoVault.ts` |
| P1-05 two lockfiles | FIXED | Unused `bun.lock` removed. | repo root |
| P1-10 `.env.production` on disk | ACCEPTED | Git- and docker-ignored; local operator file. | — |
| P1-11 hard-coded JWT fixture | FIXED | Forged token is built at run time in the security gate (gitleaks: no leaks in `scripts/ci`). | `scripts/ci/verify-security-hardening.cjs` |
| P1-12 / P1-13 secret-scan noise | ACCEPTED | Stored Lighthouse JSON false positive; local `tools/` venv excluded from scans. | — |
| P8-05 TLS 1.0/1.1 enabled (grade B) | OPS | Cloudflare → SSL/TLS → Edge Certificates → Minimum TLS 1.2 (DEPLOYMENT.md step 7). | Cloudflare zone |

## SEO, markup and links

| ID | Status | Change | Where |
|---|---|---|---|
| P2-04 / P3-03 / P6-01 / P6-02 image paths with spaces | FIXED | 9 folders renamed `page of …` → `page-of-…`, references updated, 301 redirects for the old URLs. | `public/pages_componente/*`, hero components, `scripts/seoPlugin.ts`, `nginx.conf` |
| P2-01 `<h3>` inside `role=button` | FIXED | Sibling cards are real `<a href>` links (crawlable). | `src/templates/DevMotherPageTemplate.tsx` |
| P2-02 `<div>` inside `<button>` | FIXED | Phrasing `<span>` content (codemod `scripts/audit/fix_div_in_button.py`). | `BookCallPage.tsx`, `FaqSection.tsx` |
| P2-03 / P5-04 nested `<main>` | FIXED | Inner `<main>` → `<div>`. | `LegalLayout.tsx`, `BlogHubPage.tsx` |
| P2-05 invalid `meta refresh` | FIXED | `content="0; url=…"`. | `scripts/seoPlugin.ts` |
| P2-06 `aria-label` on plain div | FIXED | `role="status"` / `role="group"`. | `BlogHubPage.tsx`, `ConsultingPricingHeroVisual.tsx` |
| P2-07 sections/articles without heading | FIXED | Stats strips and the legal wrapper are `<div>`s. | 9 page files, `LegalLayout.tsx` |
| P2-08 buttons without `type` | FIXED | `type="button"` on 38 buttons; `Button` defaults to it. | `src/**` |
| P2-09 unnamed landmarks | FIXED | `aria-label` on header/mobile nav and legal TOC `<aside>`. | `Navbar.tsx`, `LegalLayout.tsx` |
| P2-10 duplicate classes | FIXED | `uniqueClasses()` in `Button`; icon transition conflict removed. | `src/components/ui/Button.tsx` |
| P2-11 camelCase attributes | FIXED | Prerender lowercases `srcset`, `hreflang`, `fetchpriority`, … | `scripts/prerenderContent.ts` |
| P2-12 raw `&` / unescaped meta values | FIXED | `escapeHtml()` for titles, descriptions, H1, footer labels. | `scripts/seoPlugin.ts` |
| P2-13 lowercase doctype | FIXED | `<!DOCTYPE html>`. | `index.html` |
| P2-14 phone breaking space | FIXED | `&nbsp;`. | `ContactSection.tsx`, `Footer.tsx` |
| P3-02 EN-only article without `x-default` | FIXED | `x-default` falls back to the English URL. | `backend/src/routes/publicBlog.ts` |
| P3-04 / P5-07 dead EN privacy anchors | FIXED | Section ids `security`, `contacts`. | `src/pages/legal/PrivacyPolicyPage.tsx` |
| P3-05 `/pricing/#web` | FIXED | Tabs carry `id="seo"` / `id="web"` + `aria-pressed`. | `src/pages/PricingPage.tsx` |
| P3-01 two article titles > 60 chars | CONTENT | Shorten `seoTitle` of `/blog/delai-resultats-seo/` (63) and `/blog/preparer-audit-seo/` (64) in the CMS. | production CMS |

## Accessibility

| ID | Status | Change | Where |
|---|---|---|---|
| P5-01 cookie switches without name (critical) | FIXED | `role="switch"`, `aria-checked`, `aria-labelledby` on each toggle. | `CookiePreferencesModal.tsx` |
| P5-02 / P5-06 colour contrast (second pass) | FIXED | After pa11y: `#71766F` → `#5F635B`; light-background `#9CA39B`/`#A0A59C` → `#6E736B` (dark sections keep `#9CA39B`). | 20+ components |
| P5-02 (first pass) | FIXED | White-on-green buttons → dark text; greys `#878A83/#878A85/#72776E` → `#5F635B/#60655C`; accent `#7DB950` → `#3F7A1F`; `#10B981` → `#047857`; breadcrumbs `#276A3C`; dark badges `#A9DC80`; carousel side cards 0.85 opacity, hidden when fully faded. | 30+ components |
| P5-03 WhatsApp label ≠ visible text | FIXED | Label contains the visible text; word boundary in the visible text. | `whatsapp.config.ts`, `WhatsAppTrigger.tsx` |
| P5-05 mobile menu outside landmarks | FIXED | Drawer is the `<nav id="mobile-menu">`; toggle localized + `aria-controls`. | `Navbar.tsx` |
| (new) carousel pills label-in-name, FR-only labels | FIXED | Labels include "0N", localized via `lang` prop, `aria-current`. | `TrustStrip.tsx`, `App.tsx` |
| P5-08 pa11y protocol errors | FIXED (tooling) | Re-run with concurrency 1. | `scripts/audit/pa11yci.audit.json` |

## Performance

| ID | Status | Change | Where |
|---|---|---|---|
| P4-02 GTM blocks the main thread | FIXED | Consent defaults unchanged; `gtm.js` loads on first interaction or 6 s after `load`. | `index.html` |
| P4-01 / P4-03 JS cost | FIXED (partly) | WhatsApp widget (GSAP + Radix + icons) code-split and mounted on first interaction or ~4 s after load: main `index` chunk 370 → 191 kB (115 → 51 kB gzip). Remaining cost is React hydration of large prerendered pages (CSS 198 kB / 32 kB gzip). | `src/App.tsx` |
| P0-03 admin chunk 791 kB | FIXED | 8 admin tab views code-split: 791 → 141 kB, no build warning. | `src/pages/admin/AdminDashboardPage.tsx` |
| P4-04 cookie banner = mobile LCP | FIXED | Banner text shortened (no longer the largest block), no 700 ms delay. | `CookieConsentBanner.tsx` |
| P4-05 / P4-06 oversized images | FIXED (static) / OPS (CMS uploads) | 22 hero images: 768 px variants + `srcset`/`sizes` + matching preload `imagesrcset`; dashboards −25–45 %; decorative blobs 120 → 32 kB (−73 %), mobile 50 → 16 kB. Blog cards use `featuredImageSrcSet` from the API when variants exist; older uploads need the backfill (DEPLOYMENT.md step 8). | `scripts/optimize-hero-images.cjs`, hero components, `scripts/seoPlugin.ts`, `publicBlog.ts`, `BlogHubPage.tsx` |
| P4-08 CLS from web-font swap (`/en/`, `/seo/`, `/book-a-call/`, `/pricing/`) | FIXED | Inter + Plus Jakarta Sans **self-hosted** (4 variable woff2 files, OFL), the two latin files preloaded, metric-matched local fallbacks kept as a safety net; Google Fonts removed from the app and from the backend fallback shell. Measured CLS 0.000 on all affected pages (was up to 0.162). Also stops sending visitor IPs to fonts.googleapis.com. | `public/fonts/`, `src/index.css`, `index.html`, `backend/src/routes/publicBlog.ts` |
| P4-10 / P8-02 HTML not edge-cached | OPS | Create the Cloudflare Cache Rule already described in DEPLOYMENT.md step 5. | Cloudflare zone |
| P4-11 stale perf baseline | ACCEPTED | New baselines = LHCI runs in this audit; CI now uploads LHCI reports on every run. | — |

## Tests, CI and structure

| ID | Status | Change | Where |
|---|---|---|---|
| P0-04 / P7-04 E2E leaves published articles | FIXED | Spec 09 re-authenticates in `afterAll`; Playwright `globalTeardown` purges every E2E-prefixed article. | `tests/e2e/global-teardown.ts`, spec 09, `playwright.config.ts` |
| (new) pre-deploy gate | ADDED | Spec 11: runtime errors, hydration, failed requests, axe WCAG 2.2 AA (desktop, mobile, menu, cookie dialog), overflow, image URLs, security headers, CORS. | `tests/e2e/specs/11-predeploy-quality-gate.spec.ts` |
| (new) CI gates | ADDED | Blocking `npm audit` (root + backend), Semgrep, Trivy fs + images, Nu HTML Checker, html-validate (`npm run ci:html`), LHCI reports, prod header/CORS smoke. | `.github/workflows/ci-quality-gates.yml` |
| P0-06 port 5432 clash | ACCEPTED | Local-only override `scripts/audit/docker-compose.audit.yml`. | — |
| P7-02 API 429 at ~10 req/s per IP | ACCEPTED | Global limit 600/min per real client IP is intentional; with P8-04 fixed the key is the true visitor IP. | — |

## After — re-measurement (2026-12-01, local Docker stack rebuilt from the fixed code)

| Check | Before | After |
|---|---|---|
| Nu HTML Checker (104 files) | 215 errors, 46 warnings | **0 errors, 0 warnings** (2 106 info: void-element trailing slash) |
| html-validate (recommended + a11y) | 2 185 messages | **0** |
| axe-core WCAG 2.2 AA, 72 routes × Chromium desktop/mobile × 3 UI states | 7 rules, ~2 400 nodes (1 critical rule) | **0 violations** |
| 5-browser sweep (360 loads): JS errors / failed requests / overflow / non-200 | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 (console warnings 0 on Chromium) |
| pa11y-ci WCAG2AA (72 pages) | 298 errors (28 pages untested) | **0 errors, all 72 tested** |
| Lighthouse accessibility (local) | 96 (prod) | **100** on every template |
| CLS (local, mobile + desktop) | up to 0.162 | **0.000** on the previously affected pages |
| Main JS chunk / admin chunk | 370 kB / 791 kB | 191 kB / 141 kB |
| Semgrep (CI rulesets) | 3 | **0** |
| Trivy HIGH/CRITICAL fixable (fs, frontend image, backend image) | deps 17, frontend 77, backend 24 | **0 / 0 / 0** |
| `npm audit` root / backend | 1 high / 2 critical + 6 high | **0 / 0** |
| `ci:nginx` | 11/12 | **12/12** |
| XFF rate-limit probe (rotating spoofed IPs) | never limited | **429 after 50** |
| CORS with foreign / look-alike Origin | reflected + credentials (prod) | **no CORS headers** |
| Vitest unit+component / integration / backend `node --test` | 120 / 41 / 33 pass | 120 / 41 / 33 pass |
| Playwright E2E | 22 tests (specs 00–10) | **37/37** incl. new spec 11 (spec 11 re-run 3× after making its axe scans wait for fade-in animations) |

Not measurable locally — check on production after the deploy: Lighthouse performance with GTM and Cloudflare
(the local stack loads no GTM), TLS grade (Cloudflare setting), edge caching (`cf-cache-status`).
Raw outputs: `reports/audit-raw/fix-*` and `final-*` (git-ignored).

## Open items — owner decisions (2026-12-02)

| Item | Owner | Decision | Then |
|---|---|---|---|
| Deploy the fixes to production | site owner | Owner deploys (push to GitHub → DeployOS). | Run `docker exec portfolio_backend node dist/scripts/backfillMediaMetadata.js` once, then live Lighthouse + testssl and add the numbers to the "After" table. |
| P8-05 Minimum TLS 1.2, P4-10/P8-02 HTML cache rule | site owner | Owner sets both in the Cloudflare dashboard (DEPLOYMENT.md steps 5 and 7). | Check: `cf-cache-status: HIT` on a second HTML request; testssl grade A. |
| P3-01 two titles > 60 characters | site owner | Owner rewrites the SEO titles in the CMS. | Re-crawl (`scripts/audit/crawl/site_spider.py`) shows 0 `TITLE_LENGTH`. |
