# RISKS, TECHNICAL DECISIONS & DEPENDENCIES

**Date:** 2026-11-18 (Revised v2.1 — Automated Testing Stack & Quality Gate Dependencies Added)  
**Layer:** L02 — System Architecture / L03 — Backend & Data Engineering / L06 — Performance & Quality  
**Status:** PROPOSED (Awaiting Final Approval)

---

## 1. Key Technical Decisions & Architectural Resolutions (v2.1)

| Decision Area | Options Evaluated | Selected Architecture & Rationale |
|---|---|---|
| **1. Website Inventory vs. Internal Link Graph** | A) Store both in `internal_links`<br>B) Separate `site_pages` (inventory) and `internal_links` (directed edges) | **Option B: Dedicated `site_pages` + Directed `internal_links` Edges**. Cleanly models the graph theory separation between **Vertices/Nodes (`site_pages`)** and **Directed Edges (`internal_links`: `sourcePageId -> targetPageId`)**, allowing accurate orphan detection, inlink/outlink counting, and silo cannibalization checks. |
| **2. Bilingual Article Modeling** | A) JSON translations inside one row<br>B) Separate `Article` rows linked via `TranslationGroup` (`translationGroupId`) | **Option B: First-Class `TranslationGroup` + Distinct Language `Article` Rows (`@@unique([translationGroupId, language])`)**. Gives French (`/blog/:slug/`) and English (`/en/blog/:slug/`) articles independent UUIDs, slugs, content ASTs, keyword targets, SEO scores, and revision histories while linking them for automatic bidirectional `hreflang` and 1-click translation switching. |
| **3. Local Draft Crash Recovery** | A) Per-keystroke `localStorage`<br>B) Debounced Async `IndexedDB` (`400ms`) + Debounced PG Autosave (`2000ms`) | **Option B: Asynchronous IndexedDB (`yc_cms_recovery_db`) + Mutex-Locked PostgreSQL Autosave**. Eliminates main-thread JSON serialization stalls during fast typing while protecting against browser crashes and network drops. |
| **4. Public Blog SEO & Crawlability** | A) Client-side React fetch only<br>B) Fastify SSR HTML Injection + Dynamic `/sitemap-articles.xml` + Live `url_redirects` 301 Handler | **Option B: Fastify SSR HTML Injection & Dynamic Sitemap**. Proxying `/blog/*`, `/en/blog/*`, and `/sitemap-articles.xml` through Fastify (with Redis HTML caching invalidated on publish/slug-change) guarantees search engine crawlers receive complete HTML, canonicals, JSON-LD, bidirectional `hreflang`, and instant HTTP 301 redirects on the first request without waiting for client JS or static Vite rebuilds. |
| **5. Keyword Uniqueness with Optional Country** | A) Nullable `country` column<br>B) Non-nullable `country` with `@default("GLOBAL")` | **Option B: Non-Nullable `country` (`@default("GLOBAL")`)**. Prevents PostgreSQL `NULL != NULL` uniqueness bypasses, guaranteeing `@@unique([normalizedKeyword, language, country])` is 100% enforced at the database engine level. |
| **6. Automated Unit, API, DB & E2E Testing Stack** | A) Jest + Supertest + Manual Browser Checks<br>B) Vitest + React Testing Library + Fastify `server.inject()` + Isolated `portfolio_db_test` + Playwright (Chromium/Firefox/WebKit) | **Option B: Vitest + RTL + Fastify `inject()` + Isolated PG Test DB + Multi-Browser Playwright**. Vitest shares Vite 8's native ES2022 pipeline; Fastify `inject()` runs API integration tests in-memory with zero port collisions; and `portfolio_db_test` guarantees destructive tests never touch development/production data. |

---

## 2. Risk Register & Mitigation Matrix

| Risk ID | Risk Description | Severity | Mitigation Strategy |
|---|---|---|---|
| **RSK-CMS-01** | **Free AI Model Churn, Rate Limits, or Silent Pricing Changes:** Providers periodically change free model tiers or impose strict RPM/RPD quotas. | High | 1) Refresh provider catalog every 15m and re-verify `prompt === 0 && completion === 0 && request === 0 && image === 0` on the server before every call.<br>2) Pass `provider: { allow_fallbacks: false }` on OpenRouter.<br>3) Support fallback only to another server-verified zero-cost model.<br>4) Keep 100% of core CMS functionality independent of AI availability. |
| **RSK-CMS-02** | **Redirect Chains or Loops on Repeated Slug Edits:** Renaming a published slug multiple times (`A -> B -> C -> A`) could cause redirect chains or infinite loops. | High | Implement atomic redirect chain flattening in the slug-update transaction (verified by `redirectChainFlattener.test.ts` and `06-publishing-301-ssr-sitemap.spec.ts`). |
| **RSK-CMS-03** | **Accidental Data Loss from Admin Deletion or Automated Tests:** Accidental bulk deletion or test runner wiping live database records. | Critical | 1) Enforce **Soft Deletion (`deletedAt = now()`)** as the default across `articles`, `client_leads`, and `audit_inquiries` with 1-click **Restaurer**.<br>2) Enforce strict test database guard in `testDbSetup.ts`: abort immediately if `DATABASE_URL` does not end with `_test` (`portfolio_db_test`). |
| **RSK-CMS-04** | **Keyword Cannibalization Against the 62 Commercial Silo Pages:** A blog article targeting a commercial money keyword could dilute silo rankings. | High | Seed `site_pages` with all 62 routes from `docs/04-seo-engineering/inventory/inventory.json` and run Tier-2 Silo Cannibalization checks whenever a primary keyword is assigned. |
| **RSK-CMS-05** | **Fragile CSS Selectors in Playwright E2E Tests:** UI styling refinements breaking automated E2E tests. | Medium | Enforce Page Object Models (`tests/e2e/pages/`) using accessible ARIA roles (`getByRole`, `getByLabel`) and explicit `data-testid` attributes across all admin and blog components. |
| **RSK-CMS-06** | **Frontend Bundle Bloat on Public Pages:** Tiptap and CMS views could increase public page JS size. | Medium | Isolate all admin and Tiptap modules behind `React.lazy()` dynamic imports so public routes download **0 bytes** of CMS JavaScript. |

---

## 3. New NPM Dependencies Required (Upon Final Approval Only)

- **Frontend Editorial & Testing Dependencies (`package.json`):**
  - *Runtime (Lazy-loaded strictly inside Admin Editor chunk):* `@tiptap/react`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/extension-link`, `@tiptap/extension-image`, `@tiptap/extension-table`, `@tiptap/extension-table-row`, `@tiptap/extension-table-cell`, `@tiptap/extension-table-header`, `@tiptap/extension-placeholder`, `@tiptap/extension-character-count`.
  - *DevDependencies (Testing & Coverage):* `vitest`, `@vitest/coverage-v8`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `fake-indexeddb` (for deterministic IndexedDB unit tests in Vitest). (`@playwright/test` `^1.65.0` is already installed).
- **Backend Media, Security & Testing Dependencies (`backend/package.json`):**
  - *Runtime:* `@fastify/multipart`, `sharp`, `sanitize-html`.
  - *DevDependencies:* `vitest`, `@vitest/coverage-v8`, `@types/sanitize-html`.
