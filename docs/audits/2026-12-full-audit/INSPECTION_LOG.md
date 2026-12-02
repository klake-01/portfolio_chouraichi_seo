# Inspection Log — Full Website Audit (2026-12-01)

**What this is:** raw errors and inspection facts collected by the tools, with the evidence location for each. It is **not** a report: there are no scores, priorities or fix recommendations. It is the input for the next analysis and reports.

- Targets: local Docker stack (`127.0.0.1:3000` frontend/nginx, `:4000` API) built from the working folder on 2026-12-01; production `https://www.yassinechouraichi.com` (passive/read-only only).
- Raw evidence: `reports/audit-raw/` (git-ignored, regenerate with [RUNBOOK](../../tooling/RUNBOOK.md)). Tool versions: [ENVIRONMENT_SETUP](../../tooling/ENVIRONMENT_SETUP.md).
- `ID` is a stable reference to use in later analysis docs. Curated copies of the summaries are in [`evidence/`](evidence/) (git-tracked); full raw JSON/HTML stays in `reports/audit-raw/`.

## ID index (one line each, details below)

| ID | Area | Short statement | Where verified |
|---|---|---|---|
| P0-01 | Nginx | Security headers dropped on `location /` (add_header inheritance) → `ci:nginx` FAIL | local |
| P0-02 | Nginx | `Server: nginx/1.27.5` version exposed | local |
| P0-03 | Build | `AdminDashboardPage` chunk 791 kB (> 500 kB) | build |
| P0-04 | Tests | E2E spec 09 leaves published test articles in DB/sitemap | local |
| P0-05 | Tooling | npm allowScripts skipped install scripts (esbuild, protobufjs, puppeteer, genai) | local |
| P0-06 | Dev env | Host port 5432 clash with another local project | local |
| P1-01 | Deps | Backend: 2 critical + 6 high (`@fastify/jwt`/`fast-jwt`, `sharp`, `zod` v3, prisma chain) | repo |
| P1-02 | Deps | Root: `xlsx@0.18.5` high, no npm fix | repo |
| P1-03 | Image | Frontend image alpine 3.21.3: 3 critical + 74 high OS CVEs | image |
| P1-04 | Image | Backend image: 2 high OS + 4 critical/18 high Node CVEs | image |
| P1-05 | Repo | Two lockfiles (`bun.lock` + `package-lock.json`) | repo |
| P1-06 | Docker | Both images run as root | repo |
| P1-07 | Docker | Backend Dockerfile has no HEALTHCHECK | repo |
| P1-08 | Crypto | AES-GCM without auth-tag length check (`cryptoVault.ts:65`) | repo |
| P1-09 | SAST | Semgrep parse errors on 23 files | repo |
| P1-10 | Secrets | `.env.production` plaintext secrets on disk (git-ignored) | local |
| P1-11 | Secrets | Hard-coded JWT test fixtures in CI/scratch scripts | repo |
| P1-12 | Secrets | TruffleHog 2 unverified hits in stored Lighthouse JSON (likely FP) | repo |
| P1-13 | Tooling | gitleaks noise from `tools/` venv + `reports/` | local |
| P2-01 | Markup/a11y | `<h3>` inside `role=button` (16 dev-silo pages) | dist |
| P2-02 | Markup | `<div>` inside `<button>` (book-a-call) | dist |
| P2-03 | Markup/a11y | Nested / duplicate `<main>` (legal pages, blog hubs) | dist |
| P2-04 | Markup/perf | Image paths with spaces break `srcset`/preload (8 SEO pages) | dist + prod |
| P2-05 | Markup | Invalid `meta refresh` syntax in 43 redirect stubs | dist |
| P2-06 | Markup/a11y | `aria-label` on plain `<div>` (blog hubs) | dist |
| P2-07 | Markup | Sections/articles without headings | dist |
| P2-08 | Markup | 374 `<button>` without `type` | dist |
| P2-09 | a11y | Landmarks without unique names | dist |
| P2-10 | Markup | Duplicate classes in class attributes (962) | dist |
| P2-11 | Markup | Camel-case `srcSet`/`imageSrcSet` in static HTML | dist |
| P2-12 | Markup | Unencoded `&` | dist |
| P2-13 | Markup | Lowercase doctype / void trailing slash (info) | dist |
| P2-14 | Markup | Phone number breaking space | dist |
| P3-01 | SEO | 2 article titles > 60 chars | prod |
| P3-02 | SEO | `/en/blog/canonical-tag/` lacks hreflang `x-default` | prod |
| P3-03 | SEO/links | 404 `/pages_componente/page` from broken srcset | prod |
| P3-04 | Links | EN privacy policy anchors `#security`, `#contacts` dead | prod |
| P3-05 | SEO | `/pricing/#web` tab only via JS (non-JS sees SEO tab) | prod |
| P3-06 | Links | Lychee totals (5 200 links, 78 errors = P3-03/04/05) | prod |
| P4-01 | Perf | Mobile TBT 1.1–10 s, main thread 8–18 s on every page | prod |
| P4-02 | Perf | GTM = largest JS cost, loads before consent (Consent Mode) | prod |
| P4-03 | Perf | Document parse 2.6 s, vendor-react 1.8 s, ~145 KiB unused JS/page | prod |
| P4-04 | Perf | Cookie banner text is the mobile LCP element (6.5–8.2 s) | prod |
| P4-05 | Perf | LCP image on `/seo/` uses space-path; blog banner discovery | prod |
| P4-06 | Perf | Image delivery savings 81–276 KiB | prod |
| P4-07 | Perf | Forced reflow, render-blocking, legacy JS, cache lifetimes | prod |
| P4-08 | Perf | `/en/` mobile CLS 0.157 | prod |
| P4-09 | a11y | LH accessibility 96 (contrast, label-in-name) | prod |
| P4-10 | Perf | Occasional TTFB 800–860 ms (HTML not edge-cached) | prod |
| P4-11 | Tooling | Stored perf baseline outdated / not comparable | repo |
| P5-01 | a11y | Cookie-preferences toggles have no accessible name (critical) | local |
| P5-02 | a11y | Colour contrast failures site-wide (worst 1.81–1.9:1, brand green) | local + prod |
| P5-03 | a11y | WhatsApp button label ≠ visible text | local + prod |
| P5-04 | a11y | Duplicate/nested main landmarks | local |
| P5-05 | a11y | Mobile menu content outside landmarks | local |
| P5-06 | a11y | pa11y: 251 contrast errors on 38 pages | local |
| P5-07 | a11y | pa11y: dead anchors (= P3-04) | local |
| P5-08 | Tooling | pa11y did not finish 28 pages (protocol errors) | local |
| P6-01 | Browser | Mobile hero srcset dropped (Chromium) | local |
| P6-02 | Browser | Preload not used (Chromium mobile) | local |
| P6-03 | Browser | Preload ignored (Firefox, 31 pages) | local |
| P7-01 | Load | Pages: 0 errors at 100 VUs, p95 < 40 ms | local |
| P7-02 | Load | API 429 at ~10 req/s per IP (global 600/min) | local |
| P7-03 | Load | Backend CPU peak 220 % | local |
| P7-04 | Load | Local article data = test leftovers | local |
| P7-05 | Tooling | k6 script fixed for API shape | — |
| P8-01 | Security | No Content-Security-Policy anywhere | prod + local |
| P8-02 | Perf/infra | HTML `cf-cache-status: DYNAMIC` (not edge-cached) | prod |
| P8-03 | Security | ZAP baseline prod: 0 FAIL / 8 WARN | prod |
| P8-04 | Security | **Login/lead rate limit bypass via spoofed X-Forwarded-For** | local (prod not probed) |
| P8-05 | TLS | Grade B: TLS 1.0/1.1 enabled, CBC ciphers, no OCSP stapling | prod |
| P8-06 | Security | **CORS reflects any Origin with credentials** | prod |
| P8-07 | Security | ZAP full local: 0 FAIL / 11 WARN incl. nginx 1.27.5 CVEs | local |
| P8-08 | Nginx | Admin prefix answers 200 for any suffix (ZAP backup FP) | local |
| P8-09 | Security | Helmet CSP disabled "delegated to nginx", nginx sets none | repo |

---

## P0 — Baseline health (local)

| Check | Result | Evidence |
|---|---|---|
| `tsc --noEmit` (frontend) | PASS, 0 errors | `p0-lint.log` |
| Backend Docker build (includes `tsc`) | PASS | `p0-backend-docker-build.log` |
| Frontend Docker build | PASS | `p0-frontend-docker-build.log` |
| `npm run build` + prerender | PASS, 104 HTML files | `p0-build.log` |
| `npm run ci:seo` | PASS, 0 issues / 12 checks | `p0-ci-seo.log` |
| Vitest unit + component | PASS, 28 files / 120 tests (117 s, jsdom created 28× = 55 % of time) | `p0-unit.log` |
| Vitest integration | PASS, 7 files / 41 tests | `p0-integration.log` |
| Playwright E2E specs 00–10 (Chromium) | PASS, 22 tests (10.2 min) | `p0-e2e.log` (UTF-16) |
| `npm run ci:security` | PASS, 17/17 | `p0-ci-security.log` |
| `npm run ci:nginx` | **FAIL, 11 passed / 1 failed** | `p0-ci-nginx.log`, `p0-nginx-home-headers.txt` |

| ID | Observation | Evidence |
|---|---|---|
| P0-01 | `ci:nginx` fails: `/` with `Host: www.yassinechouraichi.com` + `X-Forwarded-Proto: https` returns 200 **without** `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`. The headers are declared at server level (`nginx.conf:58-62`) but `location /` (`nginx.conf:294`, `add_header` at `:303`) declares its own `add_header`, so nginx does not inherit the server-level ones. Same pattern in other locations with `add_header` (`:78 :84 :129 :152 :157 :281 :288 :326`). | `p0-nginx-home-headers.txt` |
| P0-02 | Origin exposes the nginx version: `Server: nginx/1.27.5` (`server_tokens` not off). Production hides it behind `Server: cloudflare`. | `p0-nginx-home-headers.txt`, `p8-prod-headers.txt` |
| P0-03 | Build warning: `AdminDashboardPage` chunk is 790.93 kB (193 kB gzip), above Vite's 500 kB limit. Main `index` chunk 370 kB (115 kB gzip), `vendor-react` 211 kB. | `p0-build.log` |
| P0-04 | The local DB's article sitemap lists E2E test articles (`/blog/spec09-fullframe-<timestamp>/` ×8). Spec 09 leaves published articles behind. Production sitemap is clean (6 URLs, real articles only). | `p3-prod-sitemap-articles.txt`, `curl 127.0.0.1:3000/sitemap-articles.xml` |
| P0-05 | `package.json` devDependencies install: `npm audit` reports 1 high-severity vulnerability after adding the audit tools (see P1). npm `allowScripts` skipped install scripts for `esbuild`, `protobufjs`, `puppeteer`, `@google/genai`. | npm install output |
| P0-06 | Host port 5432 conflicts with another local project (`lucia-store-db-1`); `docker-compose.local.yml` hard-codes `127.0.0.1:5432`. Worked around with `scripts/audit/docker-compose.audit.yml`. | `p0-compose-up.log` |

## P1 — Code, dependency & secret security

### Dependencies
| ID | Scope | Observation | Evidence |
|---|---|---|---|
| P1-01 | backend `npm audit` | **2 critical, 6 high**: `@fastify/jwt` ≤9.1.0 → transitive `fast-jwt` 5.0.6 (3 critical + 4 high + 4 medium CVEs; fix = `@fastify/jwt@10.2.9`, major); `sharp` 0.34.5 (3 high GHSA; fix 0.35.6, major); `zod` <4.6.6 (backend on v3; fix v4, major); `prisma`/`@prisma/config`/`deepmerge-ts`/`effect` (high; fix available). CI marks the backend audit as non-blocking (`ci-quality-gates.yml:59`). | `p1-npm-audit-backend.json`, `p1-trivy-fs.json` |
| P1-02 | root `npm audit` | 1 high: `xlsx@0.18.5` (devDependency; prototype pollution GHSA-4r6h-8v6p-xvw6, ReDoS GHSA-5pgg-2g8v-p4x9); **no fix on npm** (`fixAvailable: false` — SheetJS no longer publishes to npm). Only used by `scripts/generate_excel.js`. | `p1-npm-audit-root.json` |
| P1-03 | frontend Docker image | Base `alpine 3.21.3` (nginx 1.27.5-alpine): **77 OS vulns — 3 critical** (`brotli-libs` CVE-2026-111497, `libcrypto3`/`libssl3` CVE-2026-31789), **74 high** (curl, c-ares, openssl…), all with fixed versions available. | `p1-trivy-portfolio_version_2-frontend.json` |
| P1-04 | backend Docker image | `alpine 3.24.3`: 2 high OS vulns (`libcrypto3`/`libssl3` CVE-2026-124709, fix 3.5.9-r2). Node layer: 22 vulns — 4 critical (`cross-spawn` 7.0.6 CVE-2026-137199; `fast-jwt` ×3), 18 high (`brace-expansion` ×5, `deepmerge-ts`, …). | `p1-trivy-portfolio_version_2-backend.json` |
| P1-05 | `bun.lock` | A `bun.lock` is present alongside `package-lock.json` (two lockfiles); Trivy reads xlsx vulns from it. | `p1-trivy-fs.json` |

### Static analysis & config
| ID | Observation | Evidence |
|---|---|---|
| P1-06 | Both images run as **root**: no `USER` instruction (`Dockerfile:64`, `backend/Dockerfile:66`) — Semgrep `missing-user`, Trivy DS-0002 (HIGH). | `p1-semgrep.json`, `p1-trivy-fs.json` |
| P1-07 | `backend/Dockerfile` has no `HEALTHCHECK` (Trivy DS-0026, LOW; compose defines healthchecks instead). | `p1-trivy-fs.json` |
| P1-08 | AES-GCM decipher without explicit auth-tag length check — `backend/src/utils/cryptoVault.ts:65` (Semgrep `gcm-no-tag-length`). | `p1-semgrep.json` |
| P1-09 | Semgrep (rulesets `p/typescript p/react p/nodejs p/secrets p/dockerfile`): only 3 results total (P1-06 ×2, P1-08); 23 parse errors/timeouts on files it could not parse (see JSON `errors`). | `p1-semgrep.json` |

### Secrets
| ID | Observation | Evidence |
|---|---|---|
| P1-10 | `.env.production` in the working folder holds 4 production-grade secrets in plaintext (`POSTGRES_PASSWORD`, `JWT_SECRET`, `COOKIE_SECRET`, `ENCRYPTION_KEY`, 64 chars each). The file **is** git-ignored (`.gitignore:3 .env.*`) and docker-ignored, so not published; flagged as local exposure only. | `p1-gitleaks.json` |
| P1-11 | Hard-coded JWT test token in `scripts/ci/verify-security-hardening.cjs:91` and `scratch/test_security_hardening.cjs:102` (gitleaks `jwt`, Trivy secret MEDIUM) — tampered-token test fixtures. | `p1-gitleaks.json`, `p1-trivy-fs.json` |
| P1-12 | TruffleHog: 0 verified, 2 unverified (`Box` detector) in `scripts/production_desktop_lh.json:126,131` — a stored Lighthouse report (likely hashes, false positive). | `p1-trufflehog.jsonl` |
| P1-13 | gitleaks 57 hits total; 51 are test keys inside the audit venv (`tools/.venv-audit/…twisted…`) and 2 are its own TruffleHog output — tool noise, the scan needs `tools/` and `reports/` excluded. | `p1-gitleaks.json` |

## P2 — HTML / markup (built `dist/`, 104 files)

Nu HTML Checker: **215 errors**, 46 warnings, 2 106 info messages across 104 files. html-validate (recommended + a11y presets): 2 185 messages in 61 files.

| ID | Error | Count / scope | Example | Source |
|---|---|---|---|---|
| P2-01 | `<h3>` inside an element with `role="button"` (heading inside interactive role) | 64× in 16 files | `/en/web-development/custom-development/` line 155 | `src/templates/DevMotherPageTemplate.tsx:665` |
| P2-02 | `<div>` not allowed as child of `<button>` | 24× in 4 files | `/book-a-call/` line 106 | `src/pages/BookCallPage.tsx` (~349, 439, 490) |
| P2-03 | Nested `<main>` inside `<main>` + more than one visible `<main>` | 16 files each (all legal pages + blog hubs) | `/accessibility/` line 106 | `src/App.tsx:312` wraps `src/components/compliance/LegalLayout.tsx:223` and `src/pages/BlogHubPage.tsx:334` |
| P2-04 | Image paths contain spaces (`/pages_componente/page of seo/…`): invalid `href` on `<link rel=preload>`, invalid `src` on `<img>`, and **invalid `srcset`** (parsed as URL `/pages_componente/page` + descriptor `of`) | 16× each in 8 files (SEO hub + SEO audit pages FR/EN) | `/en/seo/` lines 75, 173, 176 | `src/components/SeoHeroVisual.tsx:118-122`, `src/components/SeoAuditHeroVisual.tsx` |
| P2-05 | `<meta http-equiv="refresh" content="0;url=…">` — value format invalid (needs `0; url=`) | 43 files (all `/fr/*` redirect stubs + `/creation-site-web/`, `/en/seo/seo-maroc/`, `/web-development/pricing` variants) | `/fr/seo/audit-seo/` line 5 | prerender redirect-stub generator (`scripts/prerenderContent.ts`) |
| P2-06 | `aria-label` on a plain `<div>` (no role) | 4 files (blog hubs FR/EN + 2) | `/blog/` line 112 `<div aria-busy aria-label="Chargement des articles">` | `src/pages/BlogHubPage.tsx:336` |
| P2-07 | `<section>` without heading (32 files) and `<article>` without heading (14 files) | warnings | `/en/seo/consulting-pricing/` line 190 | — |
| P2-08 | `<button>` without `type` attribute | 374× in 60 files | — | html-validate `no-implicit-button-type` |
| P2-09 | Landmarks without unique accessible name (multiple `nav`/`aside`/etc.) | 104× in 58 files | — | html-validate `unique-landmark` |
| P2-10 | Same class repeated in one `class` attribute (e.g. `active:scale-[0.98]` twice) | 962× in 60 files | — | html-validate `no-dup-class` |
| P2-11 | Camel-case attributes rendered in static HTML (`imageSrcSet`, `srcSet`) | 520× in 60 files | — | html-validate `attr-case` (React prerender output) |
| P2-12 | Raw `&` not encoded | 50× in 40 files | — | html-validate `no-raw-characters` |
| P2-13 | `<!doctype html>` lowercase; trailing slash on void elements | 61 files / 2 106× | — | cosmetic (info level) |
| P2-14 | Phone number with breaking space | 6× in 2 files | — | html-validate `tel-non-breaking` |

Evidence: `p2-vnu-dist.json`, `p2-vnu-summary.txt`, `p2-html-validate.json`, `p2-html-validate-summary.txt`.

## P3 — SEO crawl & links (production, Scrapy + Lychee)

Crawl: 64 URLs reached, 64 × HTTP 200, all 64 in the sitemap, 0 redirects, 0 orphans, 0 non-sitemap indexable URLs, 0 missing/duplicate titles, descriptions, H1s or canonicals, 0 hreflang reciprocity errors, 0 images without `alt`. Only external link target found: `https://wa.me/212681345765` (60 pages).

| ID | Observation | Evidence |
|---|---|---|
| P3-01 | Title > 60 chars: `/blog/delai-resultats-seo/` (63), `/blog/preparer-audit-seo/` (64) | `p3-crawl-issues.txt` |
| P3-02 | `/en/blog/canonical-tag/` has hreflang alternates but no `x-default` (other pages have it) | `p3-crawl-issues.txt` |
| P3-03 | Broken resource link `https://www.yassinechouraichi.com/pages_componente/page` → **404** (from the space-containing `srcset`, see P2-04) on the SEO hub/audit pages (FR+EN, 8 pages) | `p3-lychee-site.md` |
| P3-04 | EN privacy policy links to `#security` and `#contacts`, but the page's ids are `securite` (French) and no `contacts` id exists → dead in-page anchors | `p3-lychee-site.md`; ids in `dist/en/privacy-policy/index.html`: controller, data-collected, purposes, recipients, reclamations, retention, rights, securite, transfers |
| P3-05 | 58 links to `/pricing/#web` and `/en/pricing/#web`: no `id="web"` in the HTML; the hash is read by JS (`src/pages/PricingPage.tsx:53-75`) to switch tabs. Works with JS, but non-JS crawlers always see the SEO tab. (Fragment check = false positive for users.) | `p3-lychee-site.md` |
| P3-06 | 5 200 links checked (549 unique), 5 044 OK, 78 errors (= P3-03/04/05), 1 redirect | `p3-lychee-site.md` |

Evidence: `p3-crawl.jsonl`, `p3-crawl-inventory.csv` (per-URL: status, title, description, canonical, hreflang, H1, word count, JSON-LD types, inlinks), `p3-crawl-issues.txt`, `p3-lychee-site.md`.

## P4 — Performance (Lighthouse 13 via LHCI, production, 3 runs per URL)

Lab conditions: Lighthouse default mobile (Moto G Power, 4× CPU slowdown, slow 4G) and desktop preset, headless Chromium on the dev machine. Ranges show the 3 runs.

| Template | Mobile perf | Mobile LCP (s) | Mobile TBT (ms) | Desktop perf | Desktop LCP (s) | Desktop TBT (ms) | A11y / BP / SEO |
|---|---|---|---|---|---|---|---|
| `/` | 34–38 | 6.5–8.2 | 1 774–10 030 | 57–76 | 1.6–2.2 | 93–1 455 | 96 / 100 / 100 |
| `/en/` | 58–62 | 1.2–1.6 | 5 011–8 464 | 59–61 | 1.4–1.6 | 1 121–1 419 | 96 / 100 / 100 |
| `/seo/` | 42–44 | 5.7–6.4 | 4 776–5 591 | 58–87 | 1.5–1.6 | 182–1 239 | 96 / 100 / 100 |
| `/seo/referencement-technique/` | 41–42 | 7.2–7.5 | 4 407–5 083 | 59 | 1.6–1.7 | 1 140–1 294 | 96 / 100 / 100 |
| `/web-development/` | 64–66 | 1.6–1.8 | 4 293–5 195 | 64–65 | 0.5–0.6 | 1 118–1 428 | 96 / 100 / 100 |
| `/web-development/custom-development/` | 65 | 1.6–1.7 | 3 648–4 220 | 66–67 | 0.5–0.6 | 947–1 103 | 96 / 100 / 100 |
| `/pricing/` | 44–45 | 6.5–6.9 | 3 057–3 536 | 67–69 | 0.5 | 822–1 050 | 96 / 100 / 100 |
| `/book-a-call/` | 67–68 | 1.0–1.5 | 3 140–3 686 | 68–69 | 0.4–0.5 | 875–938 | 96 / 100 / 100 |
| `/blog/` | 43–46 | 5.7–7.1 | 2 872–3 668 | 62–65 | 1.4–2.1 | 610–879 | 96 / 100 / 100 |
| `/blog/balise-canonical/` | 53–58 | 3.8–6.3 | 1 116–1 633 | 78–87 | 2.1–2.2 | 89–251 | 96 / 100 / 100 |

CLS is ≤ 0.02 everywhere except `/en/` mobile (0.157 in 2 of 3 runs). TTFB 317–855 ms. Page weight 473–783 KiB.

| ID | Observation | Evidence |
|---|---|---|
| P4-01 | **Main-thread / JavaScript is the bottleneck.** On all 30 mobile runs TBT fails (1.1–10 s), main-thread work 8.2–17.6 s, JS execution 2.1–3.9 s, Time to Interactive 6.8–12.8 s. Desktop TBT still 600–1 450 ms on 27/30 runs. | `p4-lhci-*-summary.txt` |
| P4-02 | **Google Tag Manager (`GTM-KB4MC5RK`) is the largest single JS cost** on home/mobile: 1 921 ms CPU (1 776 ms scripting), long tasks of 838, 518, 467 ms, 76 of 180 KiB unused. It loads on first visit before any consent click by design (Consent Mode v2 `default` denied, `index.html:12-34`). | home mobile LHR `bootup-time`, `long-tasks` |
| P4-03 | Other top CPU: the HTML document itself 2 594 ms (parse/style/layout of a 177 KB prerendered page), `vendor-react` 1 827 ms, unattributable 1 211 ms, `index` chunk 397 ms, Cloudflare Insights beacon 106 ms. Unused JS ≈ 143–148 KiB per page (GTM 76, `index` 40, `vendor-react` 27). | same |
| P4-04 | **The cookie-consent banner text is the mobile LCP element** on `/`, `/pricing/`, `/seo/referencement-technique/` (`<p class="text-xs text-slate-600 …">`): it renders late after JS, which pushes LCP to 6.5–8.2 s. | `lcp-breakdown-insight` in mobile LHRs |
| P4-05 | LCP element on `/seo/` is `<img src="/pages_componente/page of seo/seo-performance-dashboard.webp">` (path with spaces, P2-04); on `/blog/` and the article it's the banner image (1 752×897 / 1 672×941) with `fetchpriority=high`, plus "LCP request discovery" flagged on `/blog/`. | mobile LHRs |
| P4-06 | Image delivery savings 81–276 KiB on `/`, `/en/`, `/seo/*`, `/blog/` (oversized/unoptimized images). | `image-delivery-insight` |
| P4-07 | Also flagged on every page: forced reflow, render-blocking requests (70–100 ms), legacy JavaScript (10 KiB), short cache lifetimes (4 KiB), network dependency chain. | summaries |
| P4-08 | `/en/` mobile layout shift 0.157 (1 shift found) in 2/3 runs. | `/en/` mobile LHRs |
| P4-09 | Accessibility 96 everywhere: `color-contrast` on every page (P5-02) and `label-content-name-mismatch` (P5-03). Best-practices 100, SEO 100 on all pages. | summaries |
| P4-10 | Document latency: desktop root document 800–860 ms on `/` and `/web-development/` in single runs (TTFB spikes; HTML not edge-cached, P8-02). | desktop LHRs |
| P4-11 | Stored "baseline" (`reports/performance/baseline/*.json`) is from 2026-11-09, Lighthouse 12.8.2, against `http://localhost:3000/fr/`, a URL that is now a meta-refresh stub. It is not comparable with today's production runs. | `reports/performance/baseline/` |

Evidence: `p4-lhci-mobile/`, `p4-lhci-desktop/` (HTML + JSON reports per run), `p4-lhci-{mobile,desktop}-summary.txt`.

## P5 / P6 — Accessibility, functional, cross-browser (local)

Sweep: 72 public routes × 5 projects (Chromium desktop 1440, Chromium Pixel 7, Firefox desktop, WebKit iPhone 14, WebKit iPad) = **360 page loads**. axe-core (WCAG 2.0/2.1/2.2 A+AA + best-practice) on both Chromium projects, in 3 states: initial (cookie banner visible), mobile menu open, cookie-preferences modal open.

Functional result: **0 uncaught JS errors, 0 failed or 4xx/5xx sub-requests, 0 horizontal overflow, 0 non-200 pages** in all 5 browsers/viewports.

### axe violations
| ID | Rule (impact) | Scope | Detail | Source |
|---|---|---|---|---|
| P5-01 | `label` (critical) | every page, cookie-preferences modal open (432 nodes) | The 3 toggle checkboxes in the cookie preferences modal have no accessible name (visual `<label>` wraps an `sr-only` input + switch without text) | `src/components/compliance/CookiePreferencesModal.tsx:158-209` |
| P5-02 | `color-contrast` (serious) | every page (1 596 nodes) | Worst ratios: white on `#92CC64` brand green = **1.9:1** (cookie banner + modal "Accept" buttons, 12 px bold); `#92CC64` text on `#FAFAF8` = 1.81; `#7DB950` on `#EBF6E4` = 2.1 / on `#FAFAF8` = 2.25; `#10B981` on `#F8FAFC` = 2.42; `#878A83`/`#878A85` small text on white/`#FDFCFB` = 3.41–3.5; `white/40` on `#1C201D` = 3.75. Required 4.5:1. | `p5-p6-summary.txt` |
| P5-03 | `label-content-name-mismatch` (serious) | 72 routes × 2 projects (184 nodes) | The floating WhatsApp button: its `aria-label` does not contain the visible text shown from `sm` up (WCAG 2.5.3 Label in Name; affects voice-control users) | `src/components/whatsapp/WhatsAppTrigger.tsx:30-31` |
| P5-04 | `landmark-no-duplicate-main`, `landmark-main-is-top-level`, `landmark-unique` (moderate) | 32 (route×project): legal pages + blog hubs | Nested `<main>` (same as P2-03) | `src/App.tsx:312`, `LegalLayout.tsx:223`, `BlogHubPage.tsx:334` |
| P5-05 | `region` (moderate) | all 72 routes, mobile menu open | Content in the open mobile menu (bottom row `text-xs justify-between`) is outside any landmark | `src/components/Navbar.tsx` (mobile panel) |

### pa11y-ci (HTML_CodeSniffer, WCAG2AA, 72 routes, Chromium 1280)
| ID | Observation | Evidence |
|---|---|---|
| P5-06 | 298 errors; **251 contrast errors (1.4.3) on 38 pages**, most common context the WhatsApp button label `<span>WhatsApp</span>` (P5-03 component) | `p5-pa11y.json`, `p5-pa11y-summary.txt` |
| P5-07 | Dead in-page anchors `#security` and `#contacts` (2.4.1) on the EN privacy policy — same as P3-04 | same |
| P5-08 | 28 pages did not complete: 27 × `Protocol error (Target.closeTarget)` and 1 × 30 s timeout (pa11y + Playwright-Chromium at concurrency 2 — tooling issue, not a site error; re-run with `concurrency: 1` for full coverage) | same |

### Console warnings (browser)
| ID | Observation | Browsers |
|---|---|---|
| P6-01 | `Failed parsing 'srcset' … unknown descriptor` + `Dropped srcset candidate "/pages_componente/page"` → the mobile hero image never loads on 11 SEO pages (P2-04) | Chromium mobile |
| P6-02 | Preloaded resource not used within a few seconds of load (hero preload with space in URL / media mismatch) | Chromium mobile (11 pages) |
| P6-03 | Firefox ignores a preload: "unknown `as` or `type` values, or non-matching `media`" | Firefox (31 pages) |

Manual checks not yet done (cannot be automated): keyboard-only navigation, focus order/visibility, 200 % zoom, screen reader (NVDA).

Evidence: `p5-p6-browser/<project>/<route>.json` (360 files), `p5-p6-summary.txt`, `p5-p6-run.log`.

## P7 — Load (k6 2.4.0, local Docker stack only, single source IP)

Mix per iteration: 1 random page (9 templates via nginx) + 1 random API call (`/api/v1/health`, `/api/v1/public/articles`, `/api/v1/public/blog-hub-fragment`, `/sitemap.xml`, `/sitemap-articles.xml`) + 1 SSR article (`/blog/:slug/`, run 4 only), 0.5–2.5 s think time.

| Run | VUs | Requests (rate) | Page p95 / max (ms) | API p95 / max (ms) | Failed requests | API 429 rate |
|---|---|---|---|---|---|---|
| smoke | 5 / 30 s | 209 (6.6/s) | 39.6 / 65 | 44.4 / 69 | 0 % | 0 % |
| normal | 30 / 2 m 10 s | 4 517 (35.6/s) | 29.2 / 88 | 37.7 / 78 | 7.6 % (all = 429) | **15 %** |
| spike | 10→100 / 70 s | 6 793 (95.1/s) | 38.3 / 106 | 42.4 / 99 | 35 % (all = 429) | **70 %** |
| normal + SSR articles¹ | 30 / 2 m 10 s | 6 271 (47.7/s) | 269 / 1 016 | 265 / 1 054 | — | 57 % |

¹ ran concurrently with the pa11y sweep and ZAP active scan, so its latencies are inflated (not a clean measurement). SSR article: median 24 ms, p95 384 ms, max 1 016 ms.

| ID | Observation | Evidence |
|---|---|---|
| P7-01 | Static/prerendered pages: 0 errors at 100 VUs, p95 < 40 ms (clean runs). | `p7-k6-{smoke,normal,spike}.json` |
| P7-02 | **All API failures under load are HTTP 429** from the global rate limit (600 req/min per IP, `backend/src/server.ts:81-90`). From one IP the limit is reached at ~10 API req/s. Behind Cloudflare/NAT/office networks many users can share an IP; through nginx the key is the client-controllable XFF (P8-04). | same |
| P7-03 | Peak container CPU during the runs: backend **220 %**, postgres 29 %, frontend (nginx) 18 %, redis 7.5 %. | `p7-docker-stats.csv` |
| P7-04 | Local DB data used for articles = E2E leftovers (`spec09-fullframe-*`, P0-04); SSR results reflect test articles, not production content. | `curl /api/v1/public/articles` |
| P7-05 | k6 script fix during the audit: public articles API shape is `{success, data: {articles: […]}}`. | `scripts/audit/k6/load-public.js` |

## P8 — Runtime security

### Production headers (passive)
Production adds `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload` on every route tested (`/`, `/blog/`, `/api/v1/health`, 404s) — injected at the edge, since the origin nginx omits them on `location /` (P0-01).

| ID | Observation | Evidence |
|---|---|---|
| P8-01 | No `Content-Security-Policy` header anywhere (prod or origin) | `p8-prod-headers.txt`, ZAP 10038 |
| P8-02 | HTML is not cached at the Cloudflare edge: `cf-cache-status: DYNAMIC` on all routes despite `s-maxage=600/300` | `p8-prod-headers.txt` |
| P8-03 | ZAP baseline (prod, passive, 2-min spider): **0 FAIL, 8 WARN, 60 PASS**. Warnings: CSP header not set [10038] ×5; Cross-Origin-Embedder-Policy missing [90004] ×12; Sub-Resource-Integrity attribute missing [90003] ×5; Information disclosure – suspicious comments [10027] ×15; Re-examine Cache-control directives [10015] ×5; Storable/cacheable content [10049] ×6; Retrieved from cache [10050] ×5; Modern web application [10109] ×5 (informational) | `p8-zap/zap-baseline-prod.{html,json,md,log}` |
| P8-04 | **Login rate-limit bypass via spoofed `X-Forwarded-For` (confirmed on local stack through nginx).** 55 failed logins with a fixed spoofed XFF → 50×400 then 5×429 (limit works). 55 failed logins with a rotating XFF → 55×400, **never 429**. Cause chain: nginx appends client XFF (`proxy_add_x_forwarded_for`, `nginx.conf:75`) + Fastify `trustProxy: true` (`backend/src/server.ts:40`) → `request.ip` = client-chosen left-most value → rate-limit key. Affects login (50/15 min, `backend/src/routes/auth.ts:23`), lead form (10/15 min, `routes/leads.ts:46`) and global 600/min. `ci:security` itself relies on this (`scripts/ci/verify-security-hardening.cjs:192`). Production not probed (would be an active attack on prod); Cloudflare Tunnel forwarding behaviour unverified. | `p8-ratelimit-xff-probe.txt` |
| P8-06 | **CORS reflects any Origin with credentials — confirmed on production.** `GET https://www.yassinechouraichi.com/api/v1/health` with `Origin: https://evil.example` → `access-control-allow-origin: https://evil.example` + `access-control-allow-credentials: true`. Locally the same on admin endpoints (401 response still carries the CORS headers) and on preflight `OPTIONS /api/v1/admin/leads/bulk-trash` (204, all methods allowed). Cause: `backend/src/server.ts:55-66` — final fallback `cb(null, true); // Dev-permissive`; also `origin.includes('yassinechouraichi.com')` matches look-alike hosts. Context: the admin session cookie is `SameSite=Lax` (`routes/auth.ts:68`). ZAP rule 40040 (risk High) ×53. | `p8-cors-and-backup-verify.txt`, `p8-zap/zap-full-local.json` |
| P8-07 | ZAP full active scan (local, via Docker network `http://frontend/`, 5-min spider): **0 FAIL, 11 WARN, 132 PASS**. Warnings at origin: missing anti-clickjacking (X-Frame-Options) ×11, missing X-Content-Type-Options ×11, missing Permissions-Policy ×13, no CSP ×11 (= P0-01, P8-01); Server version leak ×11 (P0-02); **nginx 1.27.5 with known vulnerabilities** (32 CVEs: 4 high, 22 medium, 6 low) [20020]; CORS misconfiguration ×53 (P8-06); missing SRI ×9; missing Cross-Origin-Resource-Policy ×11; HTTP-only site ×1 (expected locally, TLS ends at Cloudflare). | `p8-zap/zap-full-local.{html,json,md,log}` |
| P8-08 | ZAP "Backup File Disclosure" ×15 (`/my-admin-portfolio-dashboard.bak`, `… - Copy`, …) = **false positive**: `location ^~ /my-admin-portfolio-dashboard` (`nginx.conf:287`) returns the same SPA shell (200, 177 331 B) for any suffix. Side effect: any path under that prefix answers 200 instead of 404. | `p8-cors-and-backup-verify.txt` |
| P8-09 | Helmet runs with `contentSecurityPolicy: false // Delegated to Nginx in production` (`backend/src/server.ts:52`), but nginx sets no CSP (P8-01) — no layer sets one. | source |
| P8-05 | TLS (testssl.sh, Cloudflare edge): **Overall grade B** — capped because **TLS 1.0 and TLS 1.1 are offered**. TLS 1.2/1.3 + QUIC/h3 OK, forward secrecy OK, post-quantum KEM `X25519MLKEM768` offered, cert valid until 2027-02-25 (85 days), chain OK. Also: obsoleted CBC ciphers offered (LUCKY13 "potentially vulnerable", BEAST flagged but mitigated by TLS1.1+), BREACH "potentially NOT ok" (br/gzip on `/`), OCSP stapling not offered. Minimum TLS version is a Cloudflare zone setting. | `p8-testssl-prod.txt`, `p8-testssl-prod.json` |
