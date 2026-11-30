# Plan — Unified Bilingual Blog Hub with `FR` / `EN` Language Tags & Filter

**Date:** 2026-11-29  
**Author:** Universal Website Engineering Ecosystem (WEE Orchestrator, Backend/Data, SEO Engineering & Impeccable Design System)  
**Status:** **COMPLETED & VERIFIED** (All 3 batches executed and verified against live staging)  
**Target:** `/blog/`, `/en/blog/`, Backend Public Blog API, Nginx SSI Fragment, E2E Spec 10.6  
**Methodology:** WEE V2 Plan Protocol (`/wee-plan`) & Impeccable UI/UX Design System (`/impeccable`)  

---

## 1. Forensic Diagnosis & Root Cause

Publishing an English (`en`) article made it invisible on `/blog/` (FR blog hub), and publishing a French (`fr`) article made it invisible on `/en/blog/` (EN blog hub). Three coordinated code layers caused this strict isolation:

1. **Backend Public API (`backend/src/routes/publicBlog.ts`):**
   - `GET /api/v1/public/articles` (line 66–75) coerces `lang` strictly to `'en' | 'fr'` and applies `where.language = lang`. It has no `lang=all` option to return both languages together.
   - `GET /api/v1/public/blog-hub-fragment` (line 206–207) queries only that single `lang`, so the nginx SSI payload injected into `/blog/` and `/en/blog/` excludes the other language completely.
2. **Blog Hub Frontend (`src/pages/BlogHubPage.tsx`):**
   - Line 95 fetches `/api/v1/public/articles?lang=${lang}&limit=50` (single language only).
   - Line 70 (`readIncludedArticles`) ignores `__ycBlogHubData` unless `data.lang === lang`.
   - Line 142 (`hrefFor`) computes links from the hub's `isEn` instead of `article.urlPath` / `article.language`. Showing an `EN` article on `/blog/` with `hrefFor` unchanged would generate a broken `/blog/<en-slug>/` URL that returns 404 (`?lang=fr` lookup fails) instead of `/en/blog/<en-slug>/`.
3. **Prerender SSI Plumbing (`scripts/prerenderContent.ts` & `backend/src/utils/blogHubFragment.ts`):**
   - `scripts/prerenderContent.ts` line 116 injects `/__ssi/blog-hub?lang=fr` on `/blog/` and `?lang=en` on `/en/blog/`.
   - `renderBlogHubFragment` does not currently render visual `FR` / `EN` badges on the SSR crawlable list items.

---

## 2. Target UI & UX Design (`/impeccable` Specification)

### 2.1 Unified Visibility + Non-Intrusive Language Segmentation
- Both `/blog/` and `/en/blog/` display **all published articles (`FR` + `EN`) together by default**, sorted newest-first (`publishedAt: 'desc'`), without requiring visitors to switch website language.
- Clicking any card navigates directly to that article's true canonical URL (`article.urlPath`: `/blog/<slug>/` for FR, `/en/blog/<slug>/` for EN), preserving strict SEO self-canonicalization, `hreflang` integrity, and 0 broken links.

### 2.2 Editorial `FR` & `EN` Language Tags (Per Card & Lead Story)
- Placed cleanly inline in the card metadata row directly above the headline (`[Tag] Category · Date · Reading time`), leaving featured artwork 100% unobstructed:
  - **`FR` Tag:** Crisp editorial stone-ink pill (`bg-[#F1F2EE] text-[#171916] border border-[#DDE0D8]`, height `22px`, `px-2`, `rounded-md`, `11px` uppercase semibold, `0.04em` tracking, `#171916` 6px status dot, accessible `aria-label`).
  - **`EN` Tag:** Crisp pistachio-sage pill aligned with the portfolio's `#92CC64` / `#9AD76B` brand palette (`bg-[#F1F9E9] text-[#276A3C] border border-[#C8E5B4]`, `#6FAE42` 6px dot), delivering instant visual distinction during grid scanning without neon clutter or heavy shadows.

### 2.3 Segmented Language Filter Bar in Toolbar
- Native segmented pill bar styled after the portfolio's header language switcher (`bg-[#F1F2EE] border border-[#E8EAE5] rounded-full p-1`):
  - `Toutes` / `All` (active default, white surface pill `bg-white text-[#171916] shadow-2xs`) + total count.
  - `FR` + FR article count.
  - `EN` + EN article count.
- **Smart Filter Interaction:**
  - Category chips dynamically derive from the articles matching the active language filter (`ALL`, `FR`, or `EN`). Switching language resets `selectedCategory` to `'ALL'` if the previously chosen category does not exist in the selected language, preventing dead-end empty states.
  - Search (`searchQuery`) filters across title, excerpt, category, and language label simultaneously.

---

## 3. Batched Implementation Plan

### Batch 1 — Backend Unified Query (`lang=all`) & SSI Hub Fragment
*Goal:* Enable unified cross-language article retrieval while keeping `?lang=fr` / `?lang=en` contracts intact for existing consumers and tests.
1. **`backend/src/routes/publicBlog.ts`:**
   - Update `GET /api/v1/public/articles`: support `query.lang === 'all'` (when `'all'`, omit `where.language` filter so all `PUBLISHED`, non-deleted articles across `fr` and `en` are returned sorted by `publishedAt: 'desc'`). Keep `?lang=fr` and `?lang=en` filtering strictly when specified (preserving `phase6PublishingAndRedirects.integration.test.ts` parity).
   - Update `GET /api/v1/public/blog-hub-fragment`: read `lang` (`uiLang = req.query.lang === 'en' ? 'en' : 'fr'`), fetch `/api/v1/public/articles?lang=all&limit=50`, and pass `{ uiLang, scope: 'all', articles }` to `renderBlogHubFragment`.
2. **`backend/src/utils/blogHubFragment.ts`:**
   - Update `HubArticle` interface to include `language: 'fr' | 'en' | string`.
   - Render crisp inline `[FR]` / `[EN]` tag badges inside the crawlable `#blog-hub-ssr` list items and embed `{ lang: uiLang, scope: 'all', articles }` inside `#blog-hub-data`.
3. **Sync Unit/Integration Safety:** Rebuild backend container / verify TypeScript compiles cleanly (`backend/`).

---

### Batch 2 — Frontend `BlogHubPage.tsx` Multi-Language UI, Tags & Canonical Routing
*Goal:* Upgrade `BlogHubPage.tsx` with unified article loading, Impeccable `FR`/`EN` tags, segmented language filter, and exact canonical article URLs.
1. **Data Loading (`src/pages/BlogHubPage.tsx`):**
   - Update `readIncludedArticles(lang)` to accept `__ycBlogHubData` when `Array.isArray(data.articles)` and `data.scope === 'all'` (or `data.lang === lang`).
   - Update client `fetch(...)` call to `/api/v1/public/articles?lang=all&limit=50`.
2. **Canonical Card Linking (`hrefFor`):**
   - Change `hrefFor(a)` from `isEn ? ...` to `a.urlPath || (a.language === 'en' ? \`/en/blog/${a.slug}/\` : \`/blog/${a.slug}/\`)`. Ensures zero broken 404 links regardless of whether an EN article is opened from `/blog/` or an FR article from `/en/blog/`.
3. **Language Tag Component (`LanguageBadge`):**
   - Render distinctive `FR` (`#F1F2EE` / `#171916`) and `EN` (`#F1F9E9` / `#276A3C`) inline editorial tags on both the featured Lead Story and every article card in `gridItems`.
   - Format article dates cleanly (`a.language === 'en' ? 'en-US' : 'fr-FR'` or hub-appropriate localized format) so dates look natural for each article's language.
4. **Segmented Language Filter & Smart Category Derivation:**
   - Add `selectedLanguage: 'ALL' | 'fr' | 'en'` state defaulting to `'ALL'`.
   - Render the crisp `[Toutes · N | FR · nFr | EN · nEn]` (EN: `[All · N | FR · nFr | EN · nEn]`) segmented pill control in the toolbar alongside category filters and search input, plus `resetFilters()` clearing `selectedLanguage` too.
   - Derive available `categories` from articles matching `selectedLanguage` so category pills stay uncluttered and relevant.

---

### Batch 3 — Tests Alignment, Rebuild, Docker Staging Sync & Visual QA
*Goal:* Verify zero regressions across SSR prerendering, SEO integrity, backend API, Vitest, Playwright E2E, and multi-viewport visuals.
1. **Component / Unit Tests:**
   - Add `tests/components/BlogHubPage.test.tsx` verifying:
     - FR + EN articles render together in the same grid by default (`Toutes` / `All`).
     - Distinct `FR` and `EN` tags render on cards.
     - Clicking `FR` or `EN` language filter pills isolates matching articles and resets filters cleanly.
     - Cards link to their authentic canonical `urlPath` (`/blog/...` for FR, `/en/blog/...` for EN).
2. **Playwright Spec 10 (`tests/e2e/specs/10-prerender-resilience.spec.ts`):**
   - Update test `10.6` so:
     - Hub HTML assertions verify ALL published articles (`lang=all`) appear in both `/blog/` and `/en/blog/` SSR HTML with zero API calls on initial load.
     - Client navigation check awaits `/api/v1/public/articles?lang=all`.
3. **Full Release Gate Execution:**
   - Rebuild production bundle & prerender (`npm run build`), rebuild/restart Docker `backend` and `frontend` containers (`docker compose -f docker-compose.yml -f docker-compose.local.yml up -d --build`).
   - Run `npm run lint` (0 errors).
   - Run `npx vitest run tests/unit tests/components/WhatsAppWidget.test.tsx tests/components/BlogHubPage.test.tsx --maxWorkers=2`.
   - Run `node scratch/full_audit_recrawl.cjs` (100/100 score).
   - Run Playwright Spec 07 (`5/5`) and Spec 10 (`7/7`).
   - Capture desktop (`1440px`) and mobile (`390px`) screenshots of `/blog/` and `/en/blog/` showing mixed `FR` + `EN` cards, language filter pills, and tags for visual inspection.

---

## 4. Acceptance Criteria & Quality Gates

- [x] **Unified Feed:** Publishing an EN article immediately displays it on `/blog/` and `/en/blog/`; publishing an FR article displays it on both `/blog/` and `/en/blog/` (verified with 7 FR + 1 EN published articles in staging).
- [x] **Zero Broken Article Links:** Every card links to its true canonical path (`/blog/<slug>/` for FR, `/en/blog/<slug>/` for EN), returning HTTP 200 with full article content.
- [x] **Impeccable Tags:** Crisp `FR` (`#F1F2EE`/`#171916`) and `EN` (`#F1F9E9`/`#276A3C`) inline editorial tags are visibly distinct on both lead stories and grid cards without obstructing cover thumbnails.
- [x] **Language Filter UI/UX:** Segmented `[Toutes | FR | EN]` / `[All | FR | EN]` filter pill with live counts allows 1-click filtering without leaving the hub or changing site locale.
- [x] **SSR / SSI Preservation:** Initial HTML from nginx (`/__ssi/blog-hub`) contains all FR + EN articles (`lang=all`), hydrates cleanly without duplicate fetch (`apiCalls === 0`), and passes Spec 10.6 & Spec 10.2.
- [x] **Backwards-Compatible API:** `?lang=fr` and `?lang=en` still strictly filter by language; `?lang=all` returns all published articles.
- [x] **Verification:**
  - `npm run lint` (`tsc --noEmit`): **0 errors**.
  - `npx vitest run tests/unit tests/components/WhatsAppWidget.test.tsx tests/components/BlogHubPage.test.tsx --maxWorkers=2`: **16/16 suites passed (82/82 tests)**.
  - `npm run build` + `Dockerfile` Alpine musl build: **60/60 pages prerendered cleanly**.
  - `node scratch/full_audit_recrawl.cjs`: **0 issues / 100/100 score**.
  - Playwright Spec 07: **5/5 passed (`43.9s`)**.
  - Playwright Spec 10: **7/7 passed (`3.1m`, including updated `10.6` unified hub SSR/hydration check)**.
  - Visual QA screenshots inspected across `1440×900` (`/blog/`, `/en/blog/`, `EN` filter active) and `390×844` with **0 horizontal overflow**.

---

## 5. Implementation Status

All 3 batches completed cleanly with zero regressions.
