# Google Search Console OAuth 2.0, Domain Property Sync & ARTICLES & CONTENU Integration

- **Date:** 2026-12-04
- **Status:** Implemented & Verified
- **Plan Scope:** WEE Batches B1–B6 (`#settings-gsc`, OAuth 2.0 callback, Search Console sync pipeline, `PageKeyword` + `ArticleKeyword` unified assignment, `ARTICLES & CONTENU → Search Console`, and E2E verification)

## 1. Architecture & Data Isolation Decisions

1. **Server-Side OAuth 2.0 Web Credentials (Zero Client JSON Upload / Zero Localhost):**
   - Production Google Cloud Web credentials (`GSC_CLIENT_ID`, `GSC_CLIENT_SECRET`, `GSC_PROJECT_ID`, `GSC_REDIRECT_URI`, `SITE_URL`) are injected server-side via environment variables (`docker-compose.yml` + git-ignored `.env`, documented cleanly in `.env.example` without committing any real credential).
   - `gscSyncService.ts` and `cmsGsc.ts` enforce `CANONICAL_SITE_URL` (`https://www.yassinechouraichi.com`) and `CANONICAL_GSC_REDIRECT_URI` (`https://www.yassinechouraichi.com/api/auth/google/callback`), eliminating `localhost` / `127.0.0.1` redirects and rejecting or ignoring autofill-corrupted/invalid `client_id` rows (e.g. admin email).
   - No `.json` upload, paste box, or secret inputs exist in `#settings-gsc`; only clean status pills (`OAuth actif · yassinechouraichi.com`), 1-click Google OAuth connect, verified domain property picker, and manual/daily sync controls appear.

5. **Unified Settings UI/UX Polish (`AdminSettingsPage`, `AiProvidersSettings`, `AnalyticsSettingsPanel`, `GscSettingsPanel`):**
   - Aligned all 5 Settings cards on one coherent `max-w-5xl` container and consistent `md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]` horizontal row rhythm, single-line aligned password labels in Security, crisp 2-row Infrastructure status cards (`API Fastify 5`, `PostgreSQL 16`, `Redis 7`), unified `rounded-xl` inputs and `h-10` Mint primary buttons, and zero Impeccable design detector findings.

2. **Exact Origin & Domain Property Selection:**
   - Redirect URI selection preserves the active admin origin/port across reverse proxies (`preferredRedirectUri` / `Origin` header) so `session_token` (`sameSite: 'lax'`) survives `/api/auth/google/callback` -> `/my-admin-portfolio-dashboard?cmsTab=settings#settings-gsc`.
   - Properties returned from Google Search Console REST v3 are flagged (`isVerified`, `matchesConfiguredDomain`) and default selection prefers verified `sc-domain:` matching `SITE_URL`, then URL-prefix properties, while disabling unverified properties.

3. **Zero Double-Counting Between Page Totals and Page × Query Rows:**
   - Syncing (`syncGscPropertyWindow`) fetches both `dimensions: ['page']` (`queryText: null`) and `dimensions: ['page', 'query']` (`queryText != null`) and replaces the exact `(propertyId, dateStart, dateEnd)` snapshot transactionally.
   - `keywordInsights.ts`, `behaviorQuery.ts` (`loadGscByUrl`), `cmsArticles.ts` (`/cms/overview`), and `cmsGsc.ts` aggregate page totals strictly from `queryText === null` rows (never summing `queryText != null` rows on top of page totals) and never overwrite Vault `searchVolume` or existing `PRIMARY` keyword assignments.

4. **Unified Keyword-to-Page Assignment:**
   - Commercial/static `SitePage` records (`articleId: null`) use `PageKeyword`; article pages (`articleId != null`) use `ArticleKeyword`.
   - `POST /api/v1/admin/pages/:pageId/keywords` and `DELETE /api/v1/admin/pages/:pageId/keywords/:keywordId` handle both transparently inside a Prisma transaction and sync `SitePage.primaryKeyword`.

## 2. Verification Results

- **Backend Tests (`node --test`):**
  - `gscUtils.test.js`, `gscSyncService.test.js`, `cmsGscRoutes.test.js`, and `behavior*.test.js`
- **Frontend Unit & Component Tests (`vitest`):**
  - `tests/unit/keywordInsights.test.ts` (6/6), `tests/components/GscSettingsPanel.test.tsx` (1/1), `tests/components/GscSearchConsoleView.test.tsx` (1/1)
- **Live Docker Stack & Security:**
  - `docker compose up -d --build` (Prisma schema push + backend & frontend containers healthy)
  - `npm run ci:security` (25/25 checks passing, including 401 auth on all GSC routes and secret sanitization assertions)
  - `npm run test:e2e -- tests/e2e/specs/13-gsc-auth-sync-and-articles-content.spec.ts` (2/2 passing in `32.0s`: production `ENV` OAuth verification + full Settings `1440×900` / `390×844` visual & geometry checks + isolated mock `e2e-mock-gsc-` sync & `ARTICLES & CONTENU` workflow with full cleanup)
  - `npm run test:e2e -- tests/e2e/specs/04-ai-studio-zero-cost-approval.spec.ts` (1/1 passing in `34.7s`)
