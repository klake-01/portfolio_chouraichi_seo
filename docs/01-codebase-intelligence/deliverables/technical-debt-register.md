# Technical Debt Register

**Last verified:** 2026-11-14

| ID | Description | Evidence | Severity | Effort | Owner Layer | Status |
|---|---|---|---|---|---|---|
| **TD-001** | **Monolithic `src/App.tsx` (1590 lines):** Combines route parsing, meta tag injection, JSON-LD schema manipulation, and page layout rendering in a single massive file. | `src/App.tsx:1-1590` | High | M | Layer 02 | Open |
| **TD-002** | **Broken E2E Test Runner Script:** `npm run test:e2e` points to non-existent file path `docs/codebase-quality-system/playwright/playwright.config.ts`. | `package.json:13` | High | S | Layer 06 | Open |
| **TD-003** | **Unused Runtime Dependencies Bloat:** `express` (`^4.21.2`), `@google/genai` (`^2.4.0`), `@types/express` (`^4.17.21`), and `dotenv` (`^17.2.3`) are declared in `package.json` but never imported in application code. | `package.json:16,19,20,30` | Medium | S | Layer 01 / 03 | Open |
| **TD-004** | **Dual Lockfile Redundancy:** Both `package-lock.json` and `bun.lock` exist simultaneously in the root directory. | Root folder listing | Medium | S | Layer 01 | Open |
| **TD-005** | **Empty `public/_redirects` File:** `public/_redirects` is a 0-byte file. On Netlify/Cloudflare, client-side SPA route reloads will 404 without a wildcard rewrite rule (`/* /index.html 200`). | `public/_redirects` (0 bytes) | Medium | S | Layer 02 / 06 | Open |
| **TD-006** | **Misplaced Dependency (`xlsx`):** `xlsx` is declared in production `dependencies` but only used in offline script `scripts/generate_excel.js`. | `package.json:26`, `scripts/generate_excel.js:1` | Low | S | Layer 01 | Open |
| **TD-007** | **Robots.txt Crawl Smells:** `robots.txt` explicitly allows `/src/` and disallows `/node_modules/` and `/dist/`, which are build artifacts irrelevant on static production CDNs. | `public/robots.txt:22,23,26,27` | Low | S | Layer 04 | Open |
| **TD-008** | **Duplicated Asset Folders in `public/`:** Scan detected identical asset names duplicated between `public/pages_componente/` subfolders (e.g. `ecommerce-seo/` vs `page of ecommerce seo/`). | `docs/01-codebase-intelligence/evidence/repo-scan.md:79-110` | Low | M | Layer 05 | Open |
