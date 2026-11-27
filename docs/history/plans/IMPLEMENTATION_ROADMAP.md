# PHASED IMPLEMENTATION ROADMAP — Y.CHOURAICHI SEO CMS & Automated Quality Gates

**Date:** 2026-11-18 (Revised v2.1 — Mandatory 7-Layer Testing Gates & Multi-Browser Final E2E Regression)  
**Layer:** Orchestrator Master Roadmap  
**Status:** PROPOSED (Awaiting Final Approval Before Implementation)

---

## 1. Execution Sequence with Mandatory Phase Quality Gates

Every phase includes a **mandatory 7-layer testing gate** (Vitest Unit Tests, React Testing Library Component Tests, Fastify `server.inject()` API Tests, PostgreSQL `portfolio_db_test` DB Integration Tests, Playwright E2E Tests, Prior Phase Regression Tests, and Security Tests). **No phase may advance until its test suite passes 100% and its report is archived in `docs/06-performance-quality/history/quality-audits/`.**

```mermaid
flowchart TB
    subgraph TrackA["Track A: Decoupled CRM Enhancement (Phase 0.5)"]
        TA1["Phase 0.5: Prospects & Audits Soft-Delete (deletedAt),\nTrash ('Corbeille') View, 1-Click Restore & Explicit Bulk Purge"]
        TAG["Gate 0.5: Vitest + RTL + Fastify inject() + PG Test DB\n+ Playwright 00-crm-soft-delete-regression.spec.ts\n-> phase-0.5-test-report.md"]
        TA1 --> TAG
    end

    subgraph TrackB["Track B: Y.CHOURAICHI SEO Content Management System (Phases 1–6)"]
        P1["Phase 1: Reconciled DB Schema, translation_groups,\nsite_pages Seed (62 Silos), Sidebar & Article CRUD + Soft-Delete\n+ Gate 1 (Unit, RTL, API, DB, E2E 01 -> phase-1-test-report.md)"]
        P2["Phase 2: 3-Pane Tiptap Editor, Async IndexedDB Recovery,\nDebounced PG Autosave, Revisions & Media Library\n+ Gate 2 (Unit, RTL, API, DB, E2E 02 -> phase-2-test-report.md)"]
        P3["Phase 3: Keyword Vault (country='GLOBAL' default),\nDated Metric Snapshots & 2-Tier Cannibalization Engine\n+ Gate 3 (Unit, RTL, API, DB, E2E 03 -> phase-3-test-report.md)"]
        P4["Phase 4: AI Content Studio (OpenRouter & Gemini),\n4-Layer Server-Side Zero-Cost Guard & Human Diff Approval\n+ Gate 4 (Unit, RTL, API, DB, E2E 04 -> phase-4-test-report.md)"]
        P5["Phase 5: Deterministic SEO Engine (Zero Density Rule, Advisory Lengths),\nsite_pages vs internal_links Graph & JSON-LD Schema\n+ Gate 5 (Unit, RTL, API, DB, E2E 05 -> phase-5-test-report.md)"]
        P6["Phase 6: Publishing Workflow, url_redirects Live HTTP 301 Engine,\nPublic Blog SSR/Prerender + Hreflang + Dynamic XML Sitemap\n+ Gate 6 (Unit, RTL, API, DB, E2E 06 -> phase-6-test-report.md)"]
        FINAL["Final Complete Multi-Browser E2E Regression Gate\nChromium + Firefox + WebKit + No-JS Crawler Verification\n07-full-staging-e2e-regression.spec.ts -> final-e2e-regression-report.md"]
        P1 --> P2 --> P3 --> P4 --> P5 --> P6 --> FINAL
    end

    TAG --> P1
```

---

## 2. Detailed Phase Deliverables & Mandatory Test Gates

### Phase 0: Existing Application Audit
- **Status:** Completed and verified in `CURRENT_STATE_AUDIT.md`.

### Phase 0.5 (Track A): Decoupled CRM Soft-Delete, Restore & Bulk Purge + Test Harness Setup
- **Implementation Deliverables:**
  - Configure Vitest (`vitest.config.ts`, `backend/vitest.config.ts`), React Testing Library, Fastify `server.inject()` helper, isolated PostgreSQL test database setup (`backend/tests/setup/testDbSetup.ts` targeting `portfolio_db_test`), and permanent Playwright config (`tests/e2e/playwright.config.ts`).
  - Add nullable `deletedAt` column to `ClientLead` and `AuditInquiry` in `backend/prisma/schema.prisma`.
  - Add soft-delete, restore, and permanent bulk-purge endpoints to `leads.ts` and `audits.ts`.
  - Build `<BulkActionToolbar />` and `<ConfirmDeleteModal />` in `src/pages/admin/components/` with semantic ARIA roles and `data-testid` attributes.
  - Add `[Actifs]` | `[Corbeille]` toggle, row checkboxes, and bulk actions to **Prospects** and **Audits Express**, plus verify favicon and `<BrandLogo />`.
- **Mandatory Quality Gate 0.5:**
  - **Unit & Component Tests:** `BulkActionToolbar.test.tsx`, `ConfirmDeleteModal.test.tsx`.
  - **API & DB Integration Tests:** `crmSoftDelete.api.test.ts` on `portfolio_db_test`.
  - **Playwright E2E & Regression:** `00-crm-soft-delete-regression.spec.ts` (verifying soft delete, Trash view, restore, permanent purge, booking flow, and existing dashboard tabs).
  - **Artifact Output:** `docs/06-performance-quality/history/quality-audits/phase-0.5-test-report.md`.

### Phase 1: Foundation (Reconciled Database Schema, `translation_groups`, `site_pages`, Navigation & Article CRUD)
- **Implementation Deliverables:**
  - Apply Prisma migration creating the 20 core CMS + 4 dormant GSC tables.
  - Run `backend/prisma/seed-cms.ts` (seeds default categories, 26 SEO rules, 6 CTA templates, and populates `site_pages` with all 62 routes from `docs/04-seo-engineering/inventory/inventory.json`).
  - Add expandable **ARTICLES & CONTENU** group (8 sub-views) to `AdminDashboardPage.tsx`.
  - Build `ContentOverviewView.tsx` and `ArticlesLibraryView.tsx` (with `TranslationGroup` `FR ⇄ EN` sibling pairing, search/filters, soft-delete to Trash, restore, and permanent purge).
- **Mandatory Quality Gate 1:**
  - **Unit & Component Tests:** Slug normalization, `TranslationGroup` sibling pairing UI, Sidebar navigation accordion tests.
  - **API & DB Integration Tests:** `articlesCrud.db.test.ts` on `portfolio_db_test` (testing `@@unique([slug, language])`, `@@unique([translationGroupId, language])`, FK constraints, soft delete, and shared record preservation).
  - **Playwright E2E & Regression:** `01-foundation-articles-navigation.spec.ts` + Gate 0.5 regression.
  - **Artifact Output:** `docs/06-performance-quality/history/quality-audits/phase-1-test-report.md`.

### Phase 2: Editorial Workspace (3-Pane Tiptap Editor, IndexedDB Recovery, Debounced PG Autosave, Revisions & Media)
- **Implementation Deliverables:**
  - Build `src/utils/cmsIndexedDbRecovery.ts` (`yc_cms_recovery_db` asynchronous `400ms` draft store).
  - Build `ArticleEditorWorkspace.tsx` (Left outline & block inserter, Center Tiptap editor with custom CTA & FAQ nodes and `FR ⇄ EN` translation switcher, Right tabbed dock).
  - Implement `PUT /api/v1/admin/articles/:id/autosave` (`2000ms` debounce, mutex lock, `versionNumber` concurrency check, automatic `article_versions` checkpoints, and non-destructive revision restoration).
  - Build `MediaLibraryView.tsx` + `cmsMedia.ts` (`@fastify/multipart`, `sharp` WebP/AVIF generation, `/uploads/` volume, and `409 CONFLICT_IN_USE` deletion protection).
- **Mandatory Quality Gate 2:**
  - **Unit & Component Tests:** `ArticleEditorOutline.test.tsx`, IndexedDB recovery unit tests, custom CTA/FAQ Tiptap node tests.
  - **API & DB Integration Tests:** `autosaveRevisions.api.test.ts` (testing `409 VERSION_CONFLICT`, backup version creation on restore, WebP/AVIF derivative creation, `409 CONFLICT_IN_USE` media lock, and server-side HTML XSS sanitization).
  - **Playwright E2E & Regression:** `02-editor-autosave-revisions-media.spec.ts` + Gates 0.5–1 regression.
  - **Artifact Output:** `docs/06-performance-quality/history/quality-audits/phase-2-test-report.md`.

### Phase 3: Keyword Management System (`country = 'GLOBAL'` Default & 2-Tier Cannibalization)
- **Implementation Deliverables:**
  - Implement `cmsKeywords.ts` and `keywordCannibalization.ts` enforcing non-nullable `country` (`@default("GLOBAL")`) and `@@unique([normalizedKeyword, language, country])`.
  - Build `KeywordResearchView.tsx` with CSV/JSON import, dated `keyword_metrics` history, and 2-tier cannibalization alerts (checking both `articles` and `site_pages`).
- **Mandatory Quality Gate 3:**
  - **Unit Tests:** `keywordNormalization.test.ts`.
  - **API & DB Integration Tests:** `keywordsCannibalization.db.test.ts` (verifying duplicate prevention when country is omitted/GLOBAL, metric snapshot preservation, Tier-1 article conflict, Tier-2 commercial silo conflict, and safe article deletion preserving shared keywords).
  - **Playwright E2E & Regression:** `03-keywords-and-cannibalization.spec.ts` + Gates 0.5–2 regression.
  - **Artifact Output:** `docs/06-performance-quality/history/quality-audits/phase-3-test-report.md`.

### Phase 4: AI Content Studio (4-Layer Server-Side Zero-Cost Validation & Human Approval)
- **Implementation Deliverables:**
  - Implement `cryptoVault.ts` (AES-256-GCM key encryption & masking).
  - Implement `openRouterFreeAdapter.ts` and `geminiFreeAdapter.ts` with 4-layer zero-cost validation (`prompt === 0 && completion === 0 && request === 0 && image === 0`), `allow_fallbacks: false`, and dynamic quota/deprecation recovery.
  - Build `AiContentStudioView.tsx`, Settings AI Provider configuration card, and Editor Right Panel AI Assistant tab with mandatory human diff approval for all 18 operations.
- **Mandatory Quality Gate 4:**
  - **Unit Tests:** `cryptoVault.test.ts`, `zeroCostAiGuard.test.ts`.
  - **API & DB Integration Tests:** `aiStudioApproval.api.test.ts` (using `mockAiProviders.ts` to verify `403 PAID_MODEL_FORBIDDEN` on non-free models, key masking in GET responses, `allow_fallbacks: false`, rate-limit fallback to secondary free model, and isolation of `ai_suggestions` until explicit human approval).
  - **Playwright E2E & Regression:** `04-ai-studio-zero-cost-approval.spec.ts` + Gates 0.5–3 regression.
  - **Artifact Output:** `docs/06-performance-quality/history/quality-audits/phase-4-test-report.md`.

### Phase 5: SEO Intelligence (Refined Scorer, `site_pages` + `internal_links` Graph & Schema.org)
- **Implementation Deliverables:**
  - Implement `seoScoringEngine.ts` (zero keyword density percentages; advisory SERP title/description length notices; separated Score A Technical, Score B Editorial, and Score C GSC).
  - Implement `internalLinkingEngine.ts` operating on `site_pages` (inventory vertices) and `internal_links` (directed edges) for orphan detection, anchor diversity checks, and silo recommendations.
  - Implement `schemaGenerator.ts` (`BlogPosting`, `BreadcrumbList`, `Person`, `Organization`, `WebPage`, `FAQPage`, `HowTo` JSON-LD).
  - Build `SeoAuditsView.tsx` and `InternalLinkingView.tsx`.
- **Mandatory Quality Gate 5:**
  - **Unit & Component Tests:** `seoScoringEngine.test.ts`, `schemaGenerator.test.ts`, `SeoScoreDock.test.tsx`.
  - **API & DB Integration Tests:** `internalLinkingGraph.db.test.ts`.
  - **Playwright E2E & Regression:** `05-seo-scoring-links-schema.spec.ts` + Gates 0.5–4 regression.
  - **Artifact Output:** `docs/06-performance-quality/history/quality-audits/phase-5-test-report.md`.

### Phase 6: Publishing, Live HTTP 301 Redirects (`url_redirects`), Public Blog SSR & Dynamic Sitemap
- **Implementation Deliverables:**
  - Implement `url_redirects` HTTP 301 middleware with automatic redirect chain flattening (`A -> B -> C` flattened to `A -> C` and `B -> C`).
  - Implement `publicBlog.ts` SSR/Prerender engine serving 100% crawlable HTML, canonical tags, metadata, JSON-LD, and bidirectional `hreflang` (`fr`, `en`, `x-default` via `translation_groups`) for `/blog/`, `/en/blog/`, `/blog/:slug/`, and `/en/blog/:slug/`.
  - Implement dynamic `/sitemap-articles.xml` generator and build `BlogHubPage.tsx`, `BlogArticlePage.tsx`, and `ContentTemplatesView.tsx`.
  - Add `.github/workflows/ci-quality-gates.yml` for continuous automated execution.
- **Mandatory Quality Gate 6:**
  - **Unit Tests:** `redirectChainFlattener.test.ts`.
  - **API & DB Integration Tests:** `publishingSsrRedirects.api.test.ts`.
  - **Playwright E2E & Regression:** `06-publishing-301-ssr-sitemap.spec.ts` + Gates 0.5–5 regression.
  - **Artifact Output:** `docs/06-performance-quality/history/quality-audits/phase-6-test-report.md`.

### Final Release Gate: Complete Multi-Browser E2E Regression
- Execute `07-full-staging-e2e-regression.spec.ts` and the full Playwright suite across **Chromium, Firefox, and WebKit** (`javaScriptEnabled: true` and `javaScriptEnabled: false` crawler verification) + responsive sweep (`320px`, `390px`, `768px`, `1440px`).
- Archive final release verification in `docs/06-performance-quality/history/quality-audits/final-e2e-regression-report.md`.
