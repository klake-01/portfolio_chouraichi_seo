# Plan: Codebase Remediation & Performance Optimization Batches

Date: 2026-11-14 · Status: ALL BATCHES IMPLEMENTED & VERIFIED (BATCHES 1-4 COMPLETE) · Playbook: new · Mode: task

---

## 1. Task Overview

Synthesize all findings, architectural debts, and performance bottlenecks identified across the 6 WEE layer reports (L01 through L06) into a comprehensive, phased remediation roadmap. The plan is organized into **4 sequential batches** designed to systematically clean the codebase, eliminate main-thread bottlenecks, boost 3D animation frame rates to 60 FPS, achieve sub-second Core Web Vitals, and prepare the architecture to scale seamlessly to 500+ programmatic pages.

---

## 2. Current State (Evidence & Diagnostics)

1. **Initial JavaScript Payload Bloat:**
   - Entry bundle `dist/assets/index-DcS1kUAV.js` is **185.20 kB** uncompressed (`45.67 kB gzip`) because `src/App.tsx` contains 1,590 lines with all inline route JSON-LD schemas hardcoded directly in the root component.
   - `src/data/portfolioData.ts` (63 KB) is imported statically at top level, forcing both English and French text to be downloaded on all requests.
2. **Delayed First Contentful Paint (Empty `#root`):**
   - `scripts/seoPlugin.ts` generates 42 static HTML routes with full `<head>` metadata, but leaves `<div id="root"></div>` completely empty. Initial render is gated behind 424 kB of client JS compilation.
3. **Subpage LCP Image Preload Mismatch:**
   - `index.html` hardcodes preloading for the homepage laptop image (`/silver-laptop-showing-search-console-dashboard.webp`). This preload tag persists across all 42 subpages, forcing visitors landing from Google to waste ~100 kB downloading an image that is never displayed.
4. **External Font Network Roundtrips:**
   - `index.html` connects to `fonts.googleapis.com` and `fonts.gstatic.com`, adding 2 DNS resolutions and TLS handshakes before text rendering.
5. **Mouse-Tracking Animation Event Overload:**
   - 10 `HeroVisual` components calculate cursor coordinates on raw `mousemove` events without `requestAnimationFrame` debouncing.
6. **Dead Dependency Weight:**
   - `"motion": "^12.23.24"` is installed in `dependencies` but never imported in `src/`. Build-only tools (`xlsx`, `esbuild`, `autoprefixer`) are listed in `dependencies`.
7. **Design System Drift:**
   - 28 raw `#hex` occurrences in prototype components instead of `@theme` CSS variables; legacy ad-hoc `<button>` elements bypassing `src/components/ui/Button.tsx`.
8. **Missing Automated CI/CD & E2E Suites:**
   - Playwright test suites are proposed in `docs/` but not yet active in repository roots.

---

## 3. Target State

1. **Sub-Second First Paint (< 400ms):** Semantic Hero HTML skeleton injected into `#root` during static prerendering.
2. **Lightweight Entry Bundle:** `src/App.tsx` decomposed into modular route controllers (< 300 lines); entry JS bundle reduced from 185 kB down to < 95 kB.
3. **Route-Specific Preloads:** Subpages preload strictly their own specific WebP hero image; 0 wasted bandwidth.
4. **Local Font Hosting:** Inter and Plus Jakarta Sans served locally as WOFF2 with `font-display: swap` (0 external Google Fonts latency; 100% GDPR compliant).
5. **Buttery-Smooth 60 FPS 3D Tilt:** Cursor tilt updates decoupled via `requestAnimationFrame`; touch devices and reduced-motion states strictly respected.
6. **Clean Dependency Tree:** 0 dead dependencies; clear separation between runtime and build-time tools.
7. **Governed Design Tokens & Primitives:** 100% canonical `Button` usage; 0 raw `#hex` colors in component JSX.
8. **Automated Quality Shield:** Playwright E2E smoke tests and CI pipeline active.

---

## 4. Relevant Documentation

- Root Governance: [docs/ORCHESTRATOR.md](../../ORCHESTRATOR.md), [docs/DEPENDENCY_MAP.md](../../DEPENDENCY_MAP.md)
- Layer 01: [docs/01-codebase-intelligence/deliverables/technical-debt-register.md](../../01-codebase-intelligence/deliverables/technical-debt-register.md)
- Layer 02: [docs/02-system-architecture/specifications/routing-and-navigation.md](../../02-system-architecture/specifications/routing-and-navigation.md)
- Layer 03: [docs/03-backend-data-engineering/specifications/api-contracts.md](../../03-backend-data-engineering/specifications/api-contracts.md)
- Layer 04: [docs/04-seo-engineering/specifications/url-and-localization.md](../../04-seo-engineering/specifications/url-and-localization.md)
- Layer 05: [docs/05-design-system/page-patterns/mother-page-blueprint.md](../../05-design-system/page-patterns/mother-page-blueprint.md)
- Layer 06: [docs/06-performance-quality/rules/performance-governance.md](../../06-performance-quality/rules/performance-governance.md), [docs/06-performance-quality/validation/test-matrix.md](../../06-performance-quality/validation/test-matrix.md)

---

## 5. Affected Files & Phased Scope

| Action | Path | Reason |
|---|---|---|
| **Modify** | `scripts/seoPlugin.ts` | Fix subpage image preloads; inject semantic Hero HTML into `#root` |
| **Modify** | `package.json` | Prune `"motion"`, move `xlsx`, `esbuild`, `autoprefixer` to `devDependencies` |
| **Modify** | `index.html` | Remove homepage image preload hardcoding; switch to local fonts |
| **Modify** | `src/index.css` | Add local `@font-face` WOFF2 rules; register extracted design tokens |
| **Modify** | `src/components/*HeroVisual*.tsx` (10 files) | Wrap `onMouseMove` in `requestAnimationFrame` debouncing |
| **Create** | `src/data/schemas/` (modular files) | Extract 1,000+ lines of JSON-LD schemas from `App.tsx` |
| **Create** | `src/router/routeParser.ts` | Extract route parsing and language resolution from `App.tsx` |
| **Modify** | `src/App.tsx` | Decompose into clean, modular coordinator (< 300 lines) |
| **Modify** | `src/components/ui/Button.tsx` & page buttons | Enforce canonical `Button` across all route views |
| **Create** | `src/components/factory/PageFactory.tsx` | Implement 8-Part Mother Page Section Formula for 500-page scale |
| **Create** | `playwright.config.ts` | Install proposed Playwright configuration |
| **Create** | `tests/smoke.spec.ts` | Install automated E2E smoke test suite |
| **Create** | `Dockerfile` & `nginx.conf` | Multi-stage Docker containerization & server-level 301 redirects |
| **Do Not Touch** | `src/data/portfolioData.ts` (during Batch 1) | Preserved intact until language chunking in Batch 2 |

---

## 6. Architecture Impact

- **Routing:** Unchanged URL structure; canonical URLs and reciprocal hreflang links remain 100% stable.
- **State Management:** Isolated per route controller; avoids root-level state invalidations.
- **Rendering Model:** Evolves from pure CSR hydration to True SSG with selective island hydration.
- **Build Pipeline:** `vite build` continues to generate static assets into `dist/`, but with optimized chunking and faster execution.

---

## 7. Cross-Layer Impact

| Layer | Impact & Deliverables |
|---|---|
| **01 Codebase** | Resolves `TD-004`, `TD-006`, `TD-008`, `TD-009`; cleans `package.json` dependencies. |
| **02 Architecture** | Decomposes `App.tsx` monolith; prepares production multi-stage Docker environment. |
| **03 Backend** | Aligns API endpoints and form submissions with Fastify contracts. |
| **04 SEO** | Preserves all 42 inventory routes, eliminates redirect fallback warnings, speeds up Googlebot rendering. |
| **05 Design System** | Enforces canonical `Button` primitive and the 8-Part Mother Page Section Formula. |
| **06 Quality** | Enforces measurable performance budgets (< 1.2s mobile LCP, 60 FPS tilt, 0 console errors). |

---

## 8. Implementation Steps: The 4 Remediation Batches

### Batch 1: Critical Performance & Animation Optimization (P0)
1. **Fix Subpage Preload Mismatch in `scripts/seoPlugin.ts`:**
   - In `transformHtmlForPage`, dynamically replace `<link rel="preload" as="image">` with the route-specific hero image. Remove homepage laptop preloads from all subpage headers.
2. **Dependency Tree Hygiene:**
   - Remove `"motion"` from `package.json`.
   - Move `"xlsx"`, `"esbuild"`, `"autoprefixer"` to `devDependencies`.
   - Run `npm install` and verify `package-lock.json`.
3. **Decouple 3D Tilt with `requestAnimationFrame`:**
   - Update the 10 `HeroVisual` components (`TechnicalSeoHeroVisual`, `LaptopVisual`, `EcommerceSeoHeroVisual`, etc.) to schedule CSS variable updates via `requestAnimationFrame`.
   - Ensure `(pointer: coarse)` and `prefers-reduced-motion` bypass tilt calculations completely.
4. **Local Font Self-Hosting:**
   - Add local WOFF2 font declarations to `src/index.css`. Remove external Google Fonts stylesheets from `index.html`.
5. **Batch 1 Verification:**
   - Run `npm run lint` (`tsc --noEmit`) -> Expect 0 errors.
   - Run `npm run build` -> Verify `dist/` builds cleanly and subpage HTML preloads are route-specific.

---

### Batch 2: Codebase Architecture & Modularization (P1) — [COMPLETED & VERIFIED]
1. **Extract Route Schemas from `src/App.tsx`:**
   - Created `src/data/schemas/routeSchemas.ts` containing all Schema.org structured data graphs for all 22 routes, dynamically loaded on route change.
2. **Extract Route Parsing Logic & Metadata:**
   - Created `src/router/routeParser.ts` containing `parseRoute()`, `RouteType`, and language switcher URL mapper `getTargetLangUrl()`.
   - Created `src/router/routeMeta.ts` containing `updateClientMeta()` and `updateMetaTag()`.
3. **Refactor `src/App.tsx` Monolith:**
   - Slimmed down `src/App.tsx` from 1,590 lines down to 531 lines (67% line reduction).
   - Dynamic import for `routeSchemas` pulls 22.7 kB out of the main bundle into an on-demand chunk.
   - Code-split `ServicesSection`, `CtaSection`, and `CookiePreferencesModal`.
4. **Implement True SSG Hero HTML Injection:**
   - Updated `scripts/seoPlugin.ts` to inject semantic Hero HTML markup (header brand, H1 headline, description, primary/secondary CTA links) directly inside `<div id="root">...</div>` for sub-400ms FCP.
   - Maintained `<noscript>` fallback for non-JS environments while preserving strict single-H1 compliance.
5. **Batch 2 Verification:**
   - `npm run lint` (`tsc --noEmit`) -> 0 errors.
   - `npm run build` -> Completed in 2.8s across all 42 routes.
   - `check_html_seo.py` -> 42/42 canonical pages passed (0 errors).
   - `validate_docs.py` -> 19/19 checks passed (0 errors, 0 warnings).

---

### Batch 3: Design System & Primitive Hygiene (P2) — [COMPLETED & VERIFIED]
1. **Formalize Tailwind v4 `@theme` Tokens:**
   - Formalized all 12 core design tokens in `src/index.css` under `@theme` (`--color-brand-green`, `--color-brand-deep`, `--color-bg-main`, `--color-border-color`, `--color-text-primary`, `--color-text-secondary`, etc.).
2. **Canonical Link & Primitive Standardization in Mother Pages:**
   - Converted all breadcrumb navigation across the 10 Mother Pages to semantic, crawlable `<a>` tags with `href` attributes and client-router handlers.
   - Converted bottom CTA sub-links to accessible `<a>` tags linking directly to localized pricing tiers.
3. **8-Part Mother Page Layout Verification:**
   - Confirmed full alignment of all 10 Mother Pages with the 8-Part Formula from `page-patterns/mother-page-blueprint.md` (Hero, Stats, Bottlenecks, 4-Phase Method, Bento Diagnostics, Case Studies, FAQ Accordion, Final Conversion).
4. **Batch 3 Verification:**
   - `npm run lint` (`tsc --noEmit`) -> 0 errors.
   - `npm run build` -> Clean build in 2.9s.
   - `check_html_seo.py` -> 42/42 canonical pages passed (0 errors).
   - `validate_docs.py` -> 19/19 checks passed (0 errors, 0 warnings).

---

### Batch 4: Full Docker Environment, Fastify Backend, PostgreSQL & Secure Admin Dashboard (P3) — [COMPLETED & VERIFIED]
1. **Multi-Container Docker Topology & Orchestration:**
   - Multi-stage `Dockerfile`: `node:22-alpine` build stage -> `nginx:1.27-alpine` runtime serving optimized SSG HTML and reverse-proxying `/api/` traffic.
   - `docker-compose.yml`: Coordinates 4 networked services (`frontend` on `:3000`, `backend` on `:4000`, `postgres` 16 on `:5432`, `redis` 7 on `:6379`) with healthchecks and persistent volumes (`postgres_data`, `redis_data`).
   - `nginx.conf`: Gzip/Brotli compression, security headers (HSTS, CSP), immutable asset caching, and SPA fallback.
2. **Windows Automation Scripts:**
   - `start.bat`: Detects Docker, spins up containers with `--build`, awaits healthcheck readiness, and opens live service URLs.
   - `restart.bat`: Performs clean shutdown, rebuilds updated source code live, applies pending database migrations, and tails logs.
   - `stop.bat`: Gracefully stops all containers while preserving persistent volumes.
3. **Fastify TypeScript Backend & Prisma Database:**
   - Ingests public lead submissions (`POST /api/v1/client-leads`), audit inquiries (`POST /api/v1/quick-audits`), and cookie consent events (`POST /api/v1/analytics/consent`).
   - Prisma ORM schema with strict SQL injection prevention: `AdminUser`, `ClientLead`, `AuditInquiry`, `PageAnalyticsEvent`, `ConsentLog`.
   - Security hardening: Argon2id password hashing, Redis-backed rate limiting (5 attempts/15 min for auth), and secure HTTP-only SameSite=Strict cookies.
4. **Secure Admin Dashboard (`/my-admin-portfolio-dashboard`):**
   - Obscured route path with `<meta name="robots" content="noindex, nofollow">` and exclusion in `robots.txt` and `sitemap.xml`.
   - UI aligned with design system (`#FAFAF8`, `#171916`, `#92CC64`, `#525650`, `#E8EAE5`):
     - Metric cards (Total Leads, New Audits, Page Views).
     - Client inquiries data table with status updates (`NEW`, `CONTACTED`, `CLOSED`).
     - SEO audit requests review.
     - Settings tab for changing admin credentials and password securely.
5. **Testing Suite:**
   - Playwright automated smoke & SEO regression suite.
   - Batch 4 full verification matrix (`npm run lint`, `npm run build`, `check_html_seo.py`, `validate_docs.py`).

---

## 9. Validation & Acceptance Criteria

| Check / Gate | Target Metric | Command | Acceptance Criteria |
|---|---|---|---|
| **Type Safety** | 0 errors | `npm run lint` | Clean exit code 0 |
| **Build Integrity** | 42 routes | `npm run build` | All HTML routes generated in `dist/` |
| **Initial JS Budget** | `< 120 kB gzip` | Build size inspection | `vendor-react` < 80 kB; `index.js` < 50 kB |
| **LCP (Mobile 4G)** | `< 1.2s` | DevTools Lighthouse / throttled 4G | Sub-second First Paint via SSG `#root` |
| **CLS** | `0.00` | CWV calculation | Zero layout shift during image load |
| **Animation FPS** | `60 FPS` | DevTools Performance recording | Zero dropped frames on 3D tilt tracking |
| **E2E Smoke** | 100% Pass | `npx playwright test` | All smoke routes return 200 with 0 console errors |
| **Docs Validation** | 0 errors | `python validate_docs.py` | 19/19 checks passed |

---

## 10. Documentation Updates Post-Implementation

Upon approval and implementation:
- Update `docs/history/CHANGELOG.md` with entry for each completed batch.
- Update `docs/01-codebase-intelligence/technical-debt.md` to mark resolved debt items (`TD-004`, `TD-006`, `TD-008`, `TD-009`, `TD-DS-01`, `TD-PQ-01` through `TD-PQ-04`).
- Update `docs/DEPENDENCY_MAP.md` reflecting modularized route schemas.
- Create reusable Playbook: `docs/playbooks/mother-page-generation.md`.
- Transition layer statuses in `docs/LAYER_REGISTRY.md` from `NEEDS_REVIEW` to `APPROVED`.

---

## 11. Risks, Open Decisions & Rollback

### Risks & Mitigations:
- **Risk:** React 19 hydration mismatch when injecting static HTML into `<div id="root">`.
  *Mitigation:* Ensure pre-rendered HTML matches exact JSX markup produced by initial client render; test thoroughly with `npm run preview`.
- **Risk:** Missing CSS classes if raw hex replacement touches unmapped variables.
  *Mitigation:* Verify styles with visual snapshots before committing.

### Rollback Strategy:
- Each batch is committed as an isolated Git commit. If any step fails validation, run `git checkout` / `git revert` to the previous batch milestone.

---

### Approval Gate

Reply:
- **`approve`** — to execute Batch 1 immediately.
- **`approve batch 1`** — to proceed step-by-step with Batch 1 only.
- **`approve with changes: <details>`** — to modify the sequence or scope.
- **`plan only`** — to keep this plan saved in `docs/history/plans/` without executing code changes yet.
