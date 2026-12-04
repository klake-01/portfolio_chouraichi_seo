# Plan: Analytics & Behavior Branded ZIP Export (PDF + Excel) & Full E2E Suite

**Status:** `IMPLEMENTED` · **Date:** `2026-12-04`
**Layers:** `02 System Architecture (S)` · `03 Backend & Data (P)` · `05 Design System & UX (P)` · `06 Performance, Security & Quality (P)`

## 1. Objective
Provide an intuitive, brand-aligned export workflow in the Admin `ANALYTICS & BEHAVIOR` section that generates a downloadable `.zip` archive containing:
1. A branded editorial A4 **PDF** report (`rapport-analytics-behavior_<from>_<to>.pdf`) aligned with `DESIGN.md` tokens (`#92CC64`, `#276A3C`, `#171B19`, `#FAFAF8`, `#E8EAE5`), embedded official YC logo (`logo-mark.png`), `Plus Jakarta Sans` / `Inter` / `JetBrains Mono` typography, native vector trend chart, KPI cards, and zero emojis.
2. A styled multi-sheet **Excel** workbook (`donnees-analytics-behavior_<from>_<to>.xlsx`) with frozen headers, AutoFilters, native numeric/percentage formatting, and OWASP formula-injection neutralization (`sanitizeExcelCell()`).
3. Full automated backend, frontend RTL component, CI security hardening, and Playwright E2E verification including PDF visual canvas QA.

## 2. Implemented Architecture & Files
- **Brand Assets (`backend/src/assets/brand/`):** `logo-mark.png` (256×256 rasterized from `public/logo-256.webp`) + 6 SIL OFL `.ttf` fonts (`PlusJakartaSans-SemiBold.ttf`, `PlusJakartaSans-Bold.ttf`, `Inter-Regular.ttf`, `Inter-Medium.ttf`, `Inter-SemiBold.ttf`, `JetBrainsMono-Regular.ttf`), copied into `dist/assets/` via `backend/package.json` `build` script.
- **Shared Query & Snapshot Engine:**
  - `backend/src/utils/behaviorExportLabels.ts` — FR labels, formatters, `sanitizeExcelCell()`
  - `backend/src/services/behaviorQuery.ts` — shared range parsing, period loading, page catalog, and GSC aggregation reused by both live routes and export
  - `backend/src/services/behaviorExportData.ts` — Zod validation, `buildBehaviorExportSnapshot()`, deterministic French executive insights, non-PII CRM lead fields
- **Document & Archive Builders:**
  - `backend/src/services/behaviorExcelBuilder.ts` — 9 styled worksheets (`01_Synthese` … `09_Conversions_Leads`), 5,000-session cap
  - `backend/src/services/behaviorPdfBuilder.ts` — branded PDFKit editorial report with running headers/footers (`Page X / Y`)
  - `backend/src/services/behaviorZipExporter.ts` — `ZipArchive` bundler (`yassinechouraichi-analytics-behavior_<scope>_<from>_to_<to>.zip`)
- **API & Security:**
  - `backend/src/routes/behavior.ts` — `POST /api/v1/admin/behavior/export` (`requireAdminAuth`, `15 req / min` rate limit, `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`)
  - `backend/src/server.ts` — `exposedHeaders: ['Content-Disposition', 'X-Export-Scope']`
  - `scripts/ci/verify-security-hardening.cjs` — unauthenticated `401` probe for export route
- **Frontend UI & UX:**
  - `src/pages/admin/behavior/api.ts` — `downloadBehaviorExport()` with `AbortController` and `Content-Disposition` filename parsing
  - `src/pages/admin/behavior/BehaviorExportModal.tsx` — accessible Radix Dialog with filter summary, scope selector (`Rapport complet` / `Vue actuelle`), section toggles, ZIP preview, busy/cancel/success/error states
  - `src/pages/admin/behavior/BehaviorSection.tsx` — responsive `Exporter le rapport (.zip)` CTA and lifted heatmap/funnel selection state
- **Tests:**
  - `backend/src/tests/behaviorExportFixture.ts`, `behaviorExportData.test.ts`, `behaviorExcelBuilder.test.ts`, `behaviorPdfBuilder.test.ts`, `behaviorExportRoute.test.ts`
  - `tests/components/behaviorExportModal.test.tsx`
  - `tests/e2e/pages/BehaviorAnalyticsPage.ts`
  - `tests/e2e/specs/12-analytics-behavior-export-zip-pdf-excel.spec.ts`

## 3. Verified Results
- Backend `tsc --noEmit`, `npm run build`, and `node --test dist/tests/behavior*.test.js`: **18/18 passed**.
- Frontend `tsc --noEmit` and `npm run build`: **passed** (60 prerendered pages, zero public bundle impact).
- Vitest component re-run (`behaviorExportModal`, `ArticleCtaFaq`, `SeoAuditsView`, `BlogArticlePage`, `ContentTemplatesView`): **5/5 files, 16/16 tests passed**.
- CI security hardening (`npm run ci:security`): **18/18 passed**.
- Playwright E2E `spec 12`: **1/1 passed** (`38.1s` / `53.2s` after PDF polish), including `JSZip`, `xlsx`, `pdfjs-dist` text/logo XObject checks, visual canvas rendering QA screenshots (`behavior_export_pdf_page1.png`, `behavior_export_pdf_page2.png`), formula neutralization, scoped mobile export, empty-period resilience, 390 px overflow check, and `@axe-core/playwright` WCAG 2.2 AA gate.
