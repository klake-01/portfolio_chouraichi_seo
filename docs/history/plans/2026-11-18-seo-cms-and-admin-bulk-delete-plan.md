# Plan: Y.CHOURAICHI — SEO Content Management System, Decoupled CRM Soft-Delete & Automated Quality Gates (v2.1)

Date: 2026-11-18 · Status: AWAITING FINAL APPROVAL · Playbook: new (`build-seo-cms-and-editorial-studio`) · Mode: Plan Only
Scope: Admin Dashboard (`src/pages/admin/*`), Public Blog SSR & Sitemap (`src/pages/Blog*`, `backend/src/routes/publicBlog.ts`), Fastify Backend (`backend/src/*`), Reconciled Prisma Schema (`backend/prisma/schema.prisma`), Automated Testing & CI (`tests/*`, `backend/tests/*`, `docs/06-performance-quality/*`)
Layers: L02 System Architecture, L03 Backend & Data Engineering, L04 SEO Engineering, L05 Design System (Impeccable `Operate` Mode), L06 Performance & Quality

---

## 0. Mandatory Additions Integrated in Revision 2.1

In addition to all 10 Final Architecture Corrections from v2.0 (`site_pages` vs `internal_links`, `translation_groups` with `hreflang`, async `IndexedDB` + debounced PG autosave, refined SEO scoring without keyword density, dedicated `url_redirects` with HTTP 301 & chain flattening, public blog SSR & dynamic XML sitemaps, 4-layer zero-cost AI guard, default soft-delete/restore with decoupled Track A CRM deletion, modular GSC prep, and non-nullable `country = 'GLOBAL'` keyword uniqueness), **Revision 2.1 integrates the Mandatory Automated Testing & Quality Gate Architecture**:

1. **Standardized Testing Stack:**
   - **Vitest** (`vitest`, `@vitest/coverage-v8`, `fake-indexeddb`) for frontend and backend unit tests.
   - **React Testing Library** (`@testing-library/react`, `@testing-library/user-event`, `jsdom`) for component tests.
   - **Fastify `server.inject()`** for in-memory backend API integration tests.
   - **PostgreSQL Isolated Test Database (`portfolio_db_test`)** for database migration, constraint, cascade, and concurrency tests (strictly isolated from `portfolio_db`).
   - **Playwright (`@playwright/test`)** with Page Object Models (`tests/e2e/pages/`), accessible roles/labels and `data-testid` locators across **Chromium, Firefox, and WebKit**.
   - **GitHub Actions CI** (`.github/workflows/ci-quality-gates.yml`).
2. **Mandatory 7-Layer Quality Gate After Every Phase (Phase 0.5 through Phase 6):**
   - Every phase must pass: (1) Unit tests, (2) Component tests, (3) API integration tests, (4) PostgreSQL `portfolio_db_test` integration tests, (5) Playwright E2E workflow tests, (6) Prior phase regression tests, and (7) Security boundary tests.
   - Phase completion requires archiving the verified execution report in `docs/06-performance-quality/history/quality-audits/phase-<N>-test-report.md`.
3. **Final Complete Multi-Browser E2E Regression Gate:**
   - Executes all 24 E2E workflows across **Chromium, Firefox, and WebKit** plus raw no-JS (`javaScriptEnabled: false`) crawler verification of `/blog/:slug/`, `/en/blog/:slug/`, and `/sitemap-articles.xml`.

---

## 1. Index of the 14 Reconciled WEE Planning Deliverables

1. [CURRENT_STATE_AUDIT.md](../../01-codebase-intelligence/reports/CURRENT_STATE_AUDIT.md)
2. [ARCHITECTURE_PROPOSAL.md](../../02-system-architecture/specifications/ARCHITECTURE_PROPOSAL.md)
3. [FEATURE_SPECIFICATION.md](../../02-system-architecture/specifications/FEATURE_SPECIFICATION.md)
4. [UI_UX_PLAN.md](../../05-design-system/specifications/UI_UX_PLAN.md)
5. [DATABASE_SCHEMA_PLAN.md](../../03-backend-data-engineering/specifications/DATABASE_SCHEMA_PLAN.md)
6. [ARTICLE_LIFECYCLE.md](../../03-backend-data-engineering/specifications/ARTICLE_LIFECYCLE.md)
7. [KEYWORD_MANAGEMENT_LOGIC.md](../../04-seo-engineering/specifications/KEYWORD_MANAGEMENT_LOGIC.md)
8. [AI_PROVIDER_ARCHITECTURE.md](../../03-backend-data-engineering/specifications/AI_PROVIDER_ARCHITECTURE.md)
9. [SEO_SCORING_SPECIFICATION.md](../../04-seo-engineering/specifications/SEO_SCORING_SPECIFICATION.md)
10. [GSC_FUTURE_INTEGRATION.md](../../03-backend-data-engineering/specifications/GSC_FUTURE_INTEGRATION.md)
11. [SECURITY_PLAN.md](../../03-backend-data-engineering/specifications/SECURITY_PLAN.md)
12. [IMPLEMENTATION_ROADMAP.md](IMPLEMENTATION_ROADMAP.md)
13. [TESTING_STRATEGY.md](../../06-performance-quality/validation/TESTING_STRATEGY.md)
14. [RISKS_AND_DEPENDENCIES.md](../../02-system-architecture/decisions/RISKS_AND_DEPENDENCIES.md)

---

## 2. Approval Gate

**Status:** `AWAITING FINAL APPROVAL` — Zero application code files modified, zero migrations executed, zero packages installed.
Reply **"approve"** (or click **Proceed** on the artifact) to begin implementation starting with **Track A (Phase 0.5 CRM Soft-Delete/Restore/Bulk-Purge + Test Harness Setup + Gate 0.5)** and **Track B (Phase 1 CMS Foundation + Gate 1)**.
