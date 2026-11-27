# COMPREHENSIVE AUTOMATED TESTING & QUALITY GATES SPECIFICATION

**Date:** 2026-11-18 (Revised v2.1 — Mandatory Unit, Integration & Multi-Browser Playwright E2E Quality Gates)  
**Layer:** L06 — Performance & Quality  
**Status:** PROPOSED (Awaiting Final Approval — Zero Tests or Packages Installed Yet)

---

## 1. Testing Stack & Compatibility Audit

We inspected `package.json` (Vite 8.3.0, React 19.0.1, TypeScript 7.0.2, `@playwright/test` 1.65.0) and `backend/package.json` (Fastify 5.2.1, Prisma 6.4.0, TypeScript 5.7.3). The selected testing stack integrates natively with our existing architecture:

| Test Layer | Tooling Stack | Compatibility & Architectural Role |
|---|---|---|
| **1. Unit Tests** | **Vitest** (`vitest`, `@vitest/coverage-v8`) | Shares the native Vite 8 / ES2022 pipeline. Runs pure domain unit tests (`normalizeKeyword`, `seoScoringEngine`, `schemaGenerator`, `cryptoVault`, `redirectChainFlattener`, zero-cost AI filter) in `<200ms`. |
| **2. Component Tests** | **React Testing Library** (`@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `jsdom`) | Tests React 19 admin components (`<BulkActionToolbar />`, `<ConfirmDeleteModal />`, `<SeoScoreGauge />`, Tiptap custom blocks, Bilingual switcher) via accessible ARIA roles, labels, and `data-testid` attributes. |
| **3. API Integration Tests** | **Fastify `server.inject()`** + **Vitest** | Built natively into Fastify 5. Simulates HTTP requests against the Fastify instance in-memory without opening network ports. Validates JWT auth guards, Zod schemas, rate limits, and error codes. |
| **4. Database Integration Tests** | **PostgreSQL Isolated Test DB** (`portfolio_db_test`) + **Prisma 6** | Runs against an isolated disposable database (`portfolio_db_test`) inside the PostgreSQL 16 container. Verifies migrations, foreign keys, `@@unique([normalizedKeyword, language, country])`, `TranslationGroup` constraints, soft-delete/restore, and atomic transactions. |
| **5. Browser Automation & E2E** | **Playwright** (`@playwright/test` v1.65.0 — *already installed*) | Executes end-to-end user journeys across **Chromium, Firefox, and WebKit** (plus mobile viewports `320px` and `390px`, and `javaScriptEnabled: false` crawler tests). |
| **6. Continuous Integration** | **GitHub Actions** (`.github/workflows/ci-quality-gates.yml`) | Spins up disposable PostgreSQL 16 and Redis 7 service containers, runs `tsc --noEmit`, Vitest unit/component/API/DB suites, Vite build, and Playwright E2E regression tests on every push/PR. |

---

## 2. Clean Directory Organization for Tests, Scripts & Reports

To keep the repository clean and avoid scattering temporary scripts in `scratch/`, all automated tests and quality gate reports follow a strict, governed directory layout integrated with `docs/06-performance-quality/`:

```text
portfolio_version_2/
├── vitest.config.ts                                # Root Vitest config (Frontend Unit & RTL Component tests)
├── backend/
│   ├── vitest.config.ts                            # Backend Vitest config (Unit, Fastify inject & PG Test DB)
│   └── tests/
│       ├── setup/
│       │   ├── testDbSetup.ts                      # Connects to isolated portfolio_db_test & resets state
│       │   └── mockAiProviders.ts                  # Deterministic OpenRouter & Gemini mock servers
│       ├── unit/
│       │   ├── cryptoVault.test.ts                 # AES-256-GCM encryption & key masking tests
│       │   ├── keywordNormalization.test.ts        # Normalization & country='GLOBAL' uniqueness logic
│       │   ├── zeroCostAiGuard.test.ts             # 4-layer cost===0 filter & paid model rejection
│       │   ├── seoScoringEngine.test.ts            # 10-category deterministic rules & advisory flags
│       │   ├── schemaGenerator.test.ts             # BlogPosting, BreadcrumbList, FAQPage JSON-LD tests
│       │   └── redirectChainFlattener.test.ts      # A->B->C flattening & loop prevention unit tests
│       └── integration/
│           ├── crmSoftDelete.api.test.ts           # Phase 0.5: Leads/Audits soft-delete, restore, purge
│           ├── articlesCrud.db.test.ts             # Phase 1: Article CRUD, TranslationGroup, constraints
│           ├── autosaveRevisions.api.test.ts       # Phase 2: Concurrency lock (409), revisions, media lock
│           ├── keywordsCannibalization.db.test.ts  # Phase 3: Snapshots, Tier-1 & Tier-2 cannibalization
│           ├── aiStudioApproval.api.test.ts        # Phase 4: AI tasks, 403 on paid models, human approval
│           ├── internalLinkingGraph.db.test.ts     # Phase 5: site_pages vertices vs internal_links edges
│           └── publishingSsrRedirects.api.test.ts  # Phase 6: 301 redirects, SSR HTML, hreflang, sitemap
├── tests/
│   ├── components/
│   │   ├── BulkActionToolbar.test.tsx              # RTL component test for multi-select & trash bar
│   │   ├── ConfirmDeleteModal.test.tsx             # RTL component test for soft-delete vs permanent purge
│   │   ├── ArticleEditorOutline.test.tsx           # RTL component test for H1/H2/H3 tree & validation
│   │   └── SeoScoreDock.test.tsx                   # RTL component test for separated Scores A, B, C
│   └── e2e/
│       ├── playwright.config.ts                    # Permanent Playwright config (Chromium, Firefox, WebKit)
│       ├── fixtures/
│       │   ├── auth.fixture.ts                     # Synthetic admin test session & test DB seeder
│       │   └── syntheticArticles.fixture.ts        # Bilingual FR/EN article & keyword test payloads
│       ├── pages/                                  # Page Object Models (POM) with data-testid & ARIA roles
│       │   ├── AdminSidebarPage.ts
│       │   ├── CrmTablesPage.ts
│       │   ├── ArticlesLibraryPage.ts
│       │   ├── ArticleEditorPage.ts
│       │   ├── KeywordManagerPage.ts
│       │   ├── AiStudioPage.ts
│       │   └── PublicBlogPage.ts
│       └── specs/
│           ├── 00-crm-soft-delete-regression.spec.ts
│           ├── 01-foundation-articles-navigation.spec.ts
│           ├── 02-editor-autosave-revisions-media.spec.ts
│           ├── 03-keywords-and-cannibalization.spec.ts
│           ├── 04-ai-studio-zero-cost-approval.spec.ts
│           ├── 05-seo-scoring-links-schema.spec.ts
│           ├── 06-publishing-301-ssr-sitemap.spec.ts
│           └── 07-full-staging-e2e-regression.spec.ts
└── docs/
    └── 06-performance-quality/
        ├── validation/
        │   ├── TESTING_STRATEGY.md                 # This authoritative testing specification
        │   └── test-matrix.md                      # Master WEE command & quality gate matrix
        └── history/
            └── quality-audits/                     # Permanent archive of phase gate reports & coverage
                ├── phase-0.5-test-report.md
                ├── phase-1-test-report.md
                ├── phase-2-test-report.md
                ├── phase-3-test-report.md
                ├── phase-4-test-report.md
                ├── phase-5-test-report.md
                ├── phase-6-test-report.md
                └── final-e2e-regression-report.md
```

---

## 3. Mandatory Seven-Layer Quality Gate After Every Phase

```mermaid
flowchart LR
    Code["Phase N Implementation"] --> G1["1. Vitest Unit Tests"]
    G1 --> G2["2. RTL Component Tests"]
    G2 --> G3["3. Fastify inject() API Tests"]
    G3 --> G4["4. PostgreSQL Test DB Integration"]
    G4 --> G5["5. Playwright E2E Workflow"]
    G5 --> G6["6. Prior Phase Regression Suite"]
    G6 --> G7["7. Security & Auth Boundary Tests"]
    G7 --> Report["Archive Report in\ndocs/06-performance-quality/history/quality-audits/"]
    Report --> Next["Unlock Phase N+1"]
```

**Strict Enforcement Rule:** A phase **cannot** be marked `IMPLEMENTED` and work **cannot** proceed to the next phase until all 7 test layers execute and pass with zero unresolved critical defects, and the phase report is saved in `docs/06-performance-quality/history/quality-audits/phase-<N>-test-report.md`.

---

## 4. Phase-Specific Test Gates (Phase 0.5 through Phase 6)

### Phase 0.5 Gate: CRM Soft-Delete, Restoration & Existing Functionality Regression
- **Unit & Component Tests:** `<BulkActionToolbar />` selection counting, `<ConfirmDeleteModal />` soft-delete vs. permanent purge mode rendering.
- **API & DB Tests (`crmSoftDelete.api.test.ts`):**
  - `DELETE /api/v1/admin/leads/:id` sets `deletedAt = now()`; record remains in PostgreSQL but is excluded from active list.
  - `POST /api/v1/admin/leads/restore` sets `deletedAt = null`.
  - `POST /api/v1/admin/leads/bulk-purge` permanently deletes only soft-deleted target IDs inside an atomic transaction.
  - Identical tests for `audit_inquiries`.
- **Playwright E2E (`00-crm-soft-delete-regression.spec.ts`):**
  - Select 2 prospects via `data-testid="lead-row-checkbox"`, click `"Mettre à la corbeille"`, switch to `"Corbeille"` tab, restore 1 prospect, permanently purge 1 prospect, and verify public `/book-a-call/` and 42 existing routes remain 100% intact.

### Phase 1 Gate: Database Migrations, Constraints, Article CRUD & Navigation
- **Unit & Component Tests:** Slug normalizer, `TranslationGroup` badge rendering, Sidebar `ARTICLES & CONTENU` accordion state.
- **API & DB Tests (`articlesCrud.db.test.ts`):**
  - Verify Prisma migration applies cleanly on `portfolio_db_test` and seeds all 62 commercial routes into `site_pages`.
  - Verify `@@unique([slug, language])` and `@@unique([translationGroupId, language])` constraints on `articles`.
  - Verify Article CRUD, Duplicate, Soft-Delete to Trash, Restore, and Permanent Purge.
- **Playwright E2E (`01-foundation-articles-navigation.spec.ts`):**
  - Log in, expand `ARTICLES & CONTENU`, verify `Content Overview` KPI cards match database counts, create a new French draft article, create its paired English sibling via `TranslationGroup`, soft-delete and restore an article.

### Phase 2 Gate: Tiptap Editor, Autosave, IndexedDB Recovery, Revisions & Media Uploads
- **Unit & Component Tests:** `cmsIndexedDbRecovery` async read/write, `<ArticleEditorOutline />` heading hierarchy validator (detecting skipped H2 -> H4 levels), custom CTA & FAQ Tiptap node serializers.
- **API & DB Tests (`autosaveRevisions.api.test.ts`):**
  - Verify `PUT /api/v1/admin/articles/:id/autosave` increments `versionNumber` and rejects stale `baseVersion` with `409 VERSION_CONFLICT`.
  - Verify revision restore creates backup version `N+1` before restoring `v1` as `N+2`.
  - Verify multipart image upload generates `.webp` and `.avif` derivatives via `sharp`, links `article_media`, and blocks deleting an in-use image with `409 CONFLICT_IN_USE`.
- **Playwright E2E (`02-editor-autosave-revisions-media.spec.ts`):**
  - Write multi-heading content in Tiptap, upload an image via drag-and-drop, simulate offline network drop, reload page, verify IndexedDB recovery prompt restores unsaved work, and restore a previous revision from the history drawer.

### Phase 3 Gate: Keyword Deduplication, Relationships, Snapshots & Cannibalization
- **Unit Tests (`keywordNormalization.test.ts`):** Verify normalization of accents/whitespace and default `country = 'GLOBAL'`.
- **API & DB Tests (`keywordsCannibalization.db.test.ts`):**
  - Verify inserting duplicate `(normalizedKeyword, language, country)` reuses existing `Keyword.id` and creates a dated `KeywordMetric` snapshot.
  - Verify **Tier-1 Cannibalization** triggers when two active articles in the same language claim the same `PRIMARY` keyword.
  - Verify **Tier-2 Silo Cannibalization** triggers when an article claims a `PRIMARY` keyword owned by one of the 62 commercial pages in `site_pages`.
  - Verify deleting an article removes `article_keywords` join rows while leaving `keywords` and `keyword_metrics` untouched.
- **Playwright E2E (`03-keywords-and-cannibalization.spec.ts`):**
  - Add keywords in `Keyword Research`, assign primary and secondary keywords in the Editor, and verify live cannibalization warning banner appears when a conflict is introduced.

### Phase 4 Gate: AI Providers, Free-Only Model Enforcement, Errors, Suggestions & Approval
- **Unit Tests (`cryptoVault.test.ts`, `zeroCostAiGuard.test.ts`):**
  - Verify AES-256-GCM encryption/decryption roundtrip and `sk-or-v1-••••••••xxxx` key masking.
  - Verify `isStrictlyFree()` rejects any model where `prompt !== 0`, `completion !== 0`, `request !== 0`, or `image !== 0`.
- **API & DB Tests (`aiStudioApproval.api.test.ts`):**
  - Verify `GET /api/v1/admin/ai/providers` never leaks raw API keys.
  - Verify `POST /api/v1/admin/ai/execute` with any paid or deprecated model ID returns `403 PAID_MODEL_FORBIDDEN` before any network request.
  - Verify outbound mock OpenRouter request includes `provider: { allow_fallbacks: false }`.
  - Verify simulated `429` rate limit triggers quota cooldown or secondary verified free model fallback.
  - Verify AI task output is stored in `ai_suggestions` (`status = 'PENDING'`) without altering `articles` until `POST /api/v1/admin/ai/suggestions/:id/accept` is called.
- **Playwright E2E (`04-ai-studio-zero-cost-approval.spec.ts`):**
  - Configure provider settings, run connection test, execute outline/FAQ generation and 12-point editorial review against the deterministic mock provider, inspect side-by-side diff, and click **[Appliquer]**.

### Phase 5 Gate: SEO Scoring, Metadata, Internal Linking & Schema Validation
- **Unit Tests (`seoScoringEngine.test.ts`, `schemaGenerator.test.ts`):**
  - Verify Score A evaluates all 10 categories deterministically in `<15ms` with **no fixed keyword density rule**.
  - Verify title (`50–60c`) and description (`120–155c`) lengths act as SERP display advisories (`isAdvisory: true`).
  - Verify Score A, Score B, and Score C remain unmerged.
  - Verify JSON-LD generator produces valid `BlogPosting`, `BreadcrumbList`, `Person`, and conditional `FAQPage` schemas.
- **API & DB Tests (`internalLinkingGraph.db.test.ts`):**
  - Verify `site_pages` stores page vertices while `internal_links` stores directed hyperlink edges (`sourcePageId -> targetPageId`).
  - Verify orphan detector identifies pages in `site_pages` with `0` incoming contextual links in `internal_links`.
- **Playwright E2E (`05-seo-scoring-links-schema.spec.ts`):**
  - Optimize an article in the editor, insert suggested internal links from `site_pages`, configure metadata, preview live JSON-LD schema, and verify Score A updates in real time.

### Phase 6 Gate: Publishing, Translations, Canonicals, Hreflang, HTTP 301, SSR & Sitemap
- **Unit Tests (`redirectChainFlattener.test.ts`):** Verify `A -> B` followed by `B -> C` flattens atomically to `A -> C` and `B -> C`, and `A -> B -> A` loop is prevented.
- **API & DB Tests (`publishingSsrRedirects.api.test.ts`):**
  - Publish paired FR and EN articles in the same `TranslationGroup`.
  - Fetch `/blog/<fr-slug>/` and `/en/blog/<en-slug>/` via raw HTTP (`server.inject`) -> verify status `200`, populated `<title>`, `<meta name="description">`, `<link rel="canonical">`, reciprocal `<link rel="alternate" hreflang="fr|en|x-default">`, JSON-LD script, and full `<article>` HTML inside `#root`.
  - Rename published FR slug from `old-slug` to `new-slug` -> verify `GET /blog/old-slug/` returns **HTTP 301** (`Location: /blog/new-slug/`).
  - Fetch `/sitemap-articles.xml` -> verify valid XML containing both articles and `xhtml:link` alternates.
- **Playwright E2E (`06-publishing-301-ssr-sitemap.spec.ts`):**
  - Publish bilingual article pair from editor, visit public URLs with JavaScript disabled (`javaScriptEnabled: false`), verify full HTML and SEO tags, test language switcher (`FR ⇄ EN`), rename slug, and verify browser follows HTTP 301 redirect seamlessly.

---

## 5. Final Complete Multi-Browser E2E Regression (`07-full-staging-e2e-regression.spec.ts`)

After Phase 6 completes, the entire Playwright E2E suite runs against the integrated application across **Chromium, Firefox, and WebKit** (`npx playwright test --project=chromium --project=firefox --project=webkit`):

1. **Complete Article Creation & Editorial Journey:** Topic -> Outline -> Tiptap Writing -> Image Upload -> CTA & FAQ Block Insertion -> Autosave -> Revision Restore.
2. **Complete AI Content Studio Journey:** Provider Setup -> Free-Only Model Selection -> Task Execution -> Side-by-Side Diff Inspection -> Human Approval.
3. **Complete Keyword & Cannibalization Journey:** Keyword Creation -> Normalization -> Metric Snapshot -> Article Assignment -> Silo & Article Cannibalization Detection.
4. **Complete SEO, Internal Linking & Schema Journey:** Deterministic Score A Calculation -> Advisory Metadata Tuning -> Contextual Link Insertion (`site_pages` -> `internal_links`) -> Validated JSON-LD Generation.
5. **Complete Bilingual Publishing & 301 Redirect Journey:** Publish FR + EN Pair -> Verify Public SSR HTML with `javaScriptEnabled: false` -> Verify Bidirectional `hreflang` & `/sitemap-articles.xml` -> Rename Published Slug -> Verify HTTP 301 Redirect.
6. **Complete Soft-Delete, Restore & CRM Regression Journey:** Soft-delete and restore across Articles, Prospects, and Audits; verify all 42 commercial silo routes, `/book-a-call/`, and `/pricing/`.
7. **Multi-Device Responsive Sweep:** Verify **0px horizontal overflow** across `320px`, `390px`, `768px`, and `1440px` viewports.

---

## 6. Test Environment, Data Safety & Reporting Standards

1. **Strict Production/Dev Database Isolation:**
   - Automated tests **never** connect to `portfolio_db`.
   - `backend/tests/setup/testDbSetup.ts` enforces that `process.env.DATABASE_URL` ends with `_test` (`portfolio_db_test`), aborting immediately if pointed at any non-test database.
   - Before each test file, synthetic fixtures are seeded; after each test, tables are cleanly reset.
2. **Deterministic AI Mocking vs. Opt-In Live Smoke Test:**
   - All standard CI and phase gate tests use `mockAiProviders.ts` for 100% deterministic, zero-network-flake verification.
   - A separate smoke test command (`npm run test:ai-smoke`) tests live connectivity against OpenRouter and Gemini free endpoints when test credentials are provided, redacting all authorization headers and keys from console and report outputs.
3. **Selector Resilience & Artifact Archiving:**
   - All new admin and blog components include semantic ARIA roles and explicit `data-testid` attributes (e.g., `data-testid="nav-articles-content"`, `data-testid="editor-tiptap-canvas"`, `data-testid="seo-score-technical"`, `data-testid="ai-suggestion-accept-btn"`).
   - Playwright is configured with `screenshot: 'only-on-failure'`, `video: 'retain-on-failure'`, `trace: 'retain-on-failure'`, and automatic `page.on('pageerror')` / `page.on('console')` / `5xx` API response assertions.
