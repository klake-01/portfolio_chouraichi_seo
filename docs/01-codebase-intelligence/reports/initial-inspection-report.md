# Initial Codebase Inspection Report — Layer 01

**Date:** 2026-11-14  
**Project:** Yassine Chouraichi Portfolio (`ychouraichi-portfolio`)  
**Domain:** `https://www.yassinechouraichi.com/`  
**Inspector:** WEE Codebase Intelligence Agent  
**Status:** Complete with known limitations  

---

## 1. Executive Summary
This report establishes the baseline codebase intelligence for the **Yassine Chouraichi Portfolio** website. The repository comprises 270 files (~36,500 lines of code) built on React 19, Vite 8, Tailwind CSS v4, and TypeScript. The application operates as a high-speed, bilingual (French & English) client-side Single Page Application augmented with build-time prerendering via a custom Vite plugin (`scripts/seoPlugin.ts`) generating static HTML, metadata, and JSON-LD structured data for search engines.

The codebase features strong UI design tokens, extensive international privacy compliance (GDPR, CNDP, CCPA, UAE law), and dedicated SEO landing pages. However, several critical technical issues were identified: an oversized monolithic router (`src/App.tsx`), broken E2E test scripts pointing to missing files, dead dependencies leftover from previous scaffolding (`express`, `@google/genai`), dual lockfiles, and an empty `_redirects` file that threatens client-side routing on CDN deployments.

---

## 2. Scope
### Inspected:
- Project root manifests: `package.json`, `package-lock.json`, `bun.lock`, `tsconfig.json`, `vite.config.ts`, `metadata.json`, `.env.example`.
- Pre-existing documentation: `README.md`, `COMPLIANCE_IMPLEMENTATION_REPORT.md`, `COOKIE_AUDIT_REPORT.md`, `LEGAL_INFORMATION_REQUIRED.md`.
- Application source code (`src/`): 54 `.tsx` components and pages, 6 `.ts` service/data files, `src/index.css`, `src/main.tsx`, `src/App.tsx`.
- Public assets (`public/`): Favicon bundles, `robots.txt`, `sitemap.xml`, `_redirects`.
- Build and tooling scripts (`scripts/`): `seoPlugin.ts`, Python Core Web Vitals analyzers, Lighthouse baselines in `reports/performance/`.

### Excluded:
- `node_modules/` (third-party package binaries).
- `dist/` (compiled build outputs).
- `.git/` (internal version control history).
- Large raw performance run history JSON files in `reports/performance/history/`.

---

## 3. Current State
- **Stack:** Modern React 19 SPA powered by Vite 8 and Tailwind CSS v4.
- **Routing:** Handled via browser `window.location.pathname` inspection in `src/App.tsx` across 14 service/conversion routes and 7 legal routes.
- **Prerendering:** Handled at build time by `scripts/seoPlugin.ts` outputting static HTML into `dist/`.
- **Data & State:** 100% static in-memory data structures (`src/data/portfolioData.ts`, `pricingConfig.ts`, `bookingConfig.ts`). No runtime database or server-side API.
- **Privacy & Compliance:** Complete client-side consent management engine (`src/services/consentManager.ts`) with Google Consent Mode v2 and GPC auto-opt-out.
- **Testing:** Playwright package installed in `node_modules`, but 0 test spec files exist in the project.

---

## 4. Findings

### 4.1 Strengths
1. **Modern Core Stack:** Pinned to latest major versions (React 19, Vite 8, Tailwind v4, Motion 12).
2. **SEO & Prerendering Architecture:** Comprehensive static generation with complete Schema.org JSON-LD, localized `<title>` / `<meta>`, and bidirectional hreflangs.
3. **Rigorous Compliance Foundation:** Production-grade cookie consent center, GPC detection, and 7 bilingual legal documents already drafted.
4. **Refined UI Primitives:** Accessible, GPU-accelerated button component with custom hover glow, shimmer sweep, and spring animations.

### 4.2 Problems & Technical Debt
1. **Monolithic `App.tsx`:** 1590 lines intertwining routing, DOM head mutation, JSON-LD serialization, and page rendering (`TD-001`).
2. **Broken E2E Test Command:** `npm run test:e2e` fails immediately due to missing config file `docs/codebase-quality-system/playwright/playwright.config.ts` (`TD-002`).
3. **Orphaned Dependencies:** `express`, `@google/genai`, and `dotenv` bloat `dependencies` without a single import statement (`TD-003`).
4. **Empty `_redirects` File:** 0 bytes in `public/_redirects`, leaving client-side page refreshes unprotected against 404 errors on Netlify/Cloudflare (`TD-005`).
5. **Dual Lockfiles:** Both `package-lock.json` and `bun.lock` exist in root (`TD-004`).
6. **Duplicated Asset Folders:** Redundant directories under `public/pages_componente/` (`TD-008`).

### 4.3 Missing Elements
1. Executable automated test suite (unit, component, or E2E).
2. Centralized shared route definition object unifying `src/App.tsx` and `scripts/seoPlugin.ts`.
3. Valid rewrite configuration in `public/_redirects`.

---

## 5. Evidence
- Technology stack: [specifications/technology-stack.md](../specifications/technology-stack.md)
- Repository tree and responsibilities: [specifications/repository-structure.md](../specifications/repository-structure.md)
- File responsibility mapping: [specifications/file-responsibility-map.md](../specifications/file-responsibility-map.md)
- Dependency audit: [specifications/dependency-analysis.md](../specifications/dependency-analysis.md)
- Automated scan output: [evidence/repo-scan.md](../evidence/repo-scan.md)

---

## 6. Risks
- **RSK-001 (High):** Absence of automated tests exposes routing, prerender, and hydration to undetected regressions.
- **RSK-002 (High):** Empty `_redirects` risks 404 errors when visitors refresh deep links on static CDN hosts.
- **RSK-003 (Medium):** Unreplaced corporate placeholders in legal pages violate local commercial transparency requirements.
- **RSK-004 (Medium):** Metadata drift between `src/App.tsx` and `scripts/seoPlugin.ts` caused by duplicated route configurations.

---

## 7. Recommendations

### P0 — Immediate / Structural
1. **Fix `public/_redirects`:** Add `/* /index.html 200` to guarantee SPA routing resilience on Netlify and Cloudflare.
2. **Clean Dead Dependencies:** Uninstall unused packages `express`, `@types/express`, `@google/genai`, and `dotenv`.

### P1 — Architectural & Quality
3. **Establish Playwright E2E Suite:** Rebuild a minimal test config and smoke tests in Layer 06 (`wee-performance-quality`) to test 200 HTTP statuses, bilingual switches, and schema rendering.
4. **Decompose `src/App.tsx`:** Extract meta tag management and JSON-LD serialization into dedicated utilities in Layer 02 (`wee-system-architecture`).

### P2 — Maintainability
5. **Consolidate Package Manager:** Standardize on npm or Bun and remove the redundant lockfile.
6. **Centralize Route Metadata:** Create a single source of truth for route paths and metadata shared by both Vite prerender and React client routing.

### P3 — Cleanup
7. **Consolidate Public Image Assets:** Clean up duplicated folder structures in `public/pages_componente/`.
8. **Replace Legal Placeholders:** Populate official commercial registration numbers in `src/pages/legal/`.

---

## 8. Deliverables
All deliverables for Layer 01 are generated and validated in `docs/01-codebase-intelligence/`:
- `README.md` (Layer contract A–J)
- `SKILL.md` (Project copy of skill v1.0)
- `rules/inspection-rules.md`
- `rules/evidence-and-analysis-rules.md`
- `specifications/technology-stack.md`
- `specifications/repository-structure.md`
- `specifications/file-responsibility-map.md`
- `specifications/dependency-analysis.md`
- `specifications/existing-documentation-audit.md`
- `deliverables/codebase-analysis.md`
- `deliverables/technical-debt-register.md`
- `deliverables/risk-register.md`
- `validation/inspection-completeness-checklist.md`
- `reports/initial-inspection-report.md`
- `evidence/repo-scan.md` & `evidence/repo-scan.json`

---

## 9. Validation
- Structural audit: 100% of required specifications, rules, deliverables, and checklists generated.
- All template placeholders (`{{...}}`) resolved.
- Markdown cross-links verified.

---

## 10. Outstanding Issues & User Decisions
1. **Package Manager Choice:** Does the team prefer standardizing on `npm` (`package-lock.json`) or `bun` (`bun.lock`)?
2. **Hosting Target Confirmation:** Can the deployment platform (Netlify, Cloudflare, Vercel, or custom server) be confirmed to configure `_redirects` and server headers properly?
3. **Legal Placeholders:** Are official commercial registration numbers available to substitute into `src/pages/legal/`?

---

## 11. Completion Status
**Complete with known limitations** (all readable codebase areas inspected; external hosting environment and uncommitted legal details documented under unknowns).
