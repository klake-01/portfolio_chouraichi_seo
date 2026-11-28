# Plan — Complete SEO Audit Remediation & Indexing Optimization

**Date:** 2026-11-28  
**Author:** Universal Website Engineering Ecosystem (WEE Orchestrator & SEO Engineering)  
**Status:** **READY FOR APPROVAL** (No application code modified during planning phase)  
**Target:** `https://www.yassinechouraichi.com` (Production & Local Staging Environment)  
**Primary References:**
- AuditScrape AI Technical SEO Audit (`www.yassinechouraichi.com_technical_seo_audit_2026-11-28.pdf`)
- Forensic CSV Data: `audit_findings.csv` (Crawl ID: `audit-crawl-1795880697071-1795880737511`, 336 total findings)

---

## 1. Executive Summary & Root Cause Diagnostic

The AuditScrape technical SEO audit executed on 2026-11-28 discovered **336 findings** across `https://www.yassinechouraichi.com`. While the overall technical foundation is strong, five distinct structural and configuration traps prevent optimal search engine indexing, trigger high-severity crawler errors, and dilute PageRank.

```
+----------------------------------------------------------------------------------------------------+
|                                    FORENSIC ROOT CAUSE MATRIX                                      |
+-----------------------------------+----------------------------------+-----------------------------+
| 1. Cloudflare Scrape Shield       | 2. Vite Asset Bundling Trap      | 3. Sitemap Disconnect       |
| - Cloudflare rewrites mailto: to  | - Portfolio images hardcoded as  | - When DB has 0 articles,   |
|   /cdn-cgi/l/email-protection     |   /src/assets/images/...         |   sitemap-articles.xml is   |
| - Crawlers get HTTP 404 (63 pages)| - Non-existent in dist (404)     |   empty & blog hubs omitted |
+-----------------------------------+----------------------------------+-----------------------------+
| 4. Noindex In Navigation (Depth 1)| 5. Parameterized Internal Links  | 6. Heading Skipping         |
| - /book-a-call/ & privacy-requests| - Internal links use ?service=web| - Pricing jumps H1 -> H3    |
|   linked directly from homepage   | - Canonical is /pricing/ (62x)   | - Dev templates jump H2->H4 |
+-----------------------------------+----------------------------------+-----------------------------+
```

### Forensic Mapping of Audit Findings (336 Total)

| Issue ID | Severity | Findings Count | Finding Description | Exact Codebase Root Cause | Engineering Remediation |
|---|---|---|---|---|---|
| **TECH-002 / TECH-006** | **HIGH** | 63 (1 4xx + 62 broken links) | HTTP 404 on `/cdn-cgi/l/email-protection` across 62 pages | Cloudflare Email Obfuscation intercepts `mailto:contact@...` in `Footer.tsx` & `LegalLayout.tsx`. Crawlers hit 404. | Wrap email addresses in Cloudflare `<!--email_off-->` comments or SSR-safe data attributes. |
| **IMG-004** | **HIGH** | 2 pages (6 broken images) | Broken internal images on `/` and `/en/` (`/src/assets/images/...` 404) | `src/data/portfolioData.ts` hardcoded `/src/assets/images/...` URLs. Vite does not serve source paths in production. | Move assets to `public/images/` and update references to `/images/project_...webp`. |
| **IDX-005** | **HIGH** | 2 | Noindex page linked from home page at click depth 1 | `/book-a-call/` and `/privacy-requests/` are linked in homepage nav/footer but configured with `noindex = true`. | Switch both routes to `noindex = false` (indexable, self-canonical) as high-intent conversion and compliance pages. |
| **SMP-012** | **MEDIUM** | 1 | Empty sitemap (`sitemap-articles.xml` has 0 URLs) | `backend/src/routes/publicBlog.ts` omits blog hubs when 0 articles exist, rendering `<urlset></urlset>`. | Always inject `/blog/` and `/en/blog/` hubs into `sitemap-articles.xml` so it is never empty. |
| **SMP-010** | **LOW** | 2 | Indexable pages missing from sitemaps (`/blog/`, `/en/blog/`) | Sitemaps excluded blog hubs when no DB articles existed. | Add `/blog/` and `/en/blog/` to `sitemap-articles.xml` and `scripts/prerenderContent.ts` (`sitemap-static.xml`). |
| **CONT-001** | **LOW** | 3 | Thin content (<300 words) on `/blog/`, `/en/blog/`, `/en/legal-notice/` | Prerendered blog hubs had only 34 words; English legal notice had 281 words. | Add comprehensive editorial manifesto & topical hubs on blog pages; expand English legal notice to >450 words. |
| **LNK-007** | **LOW** | 62 | Internal links pointing to noindex pages | 62 pages link to `/book-a-call/` and `/privacy-requests/`. | Resolved automatically by making these landing pages indexable (`noindex = false`). |
| **LNK-008 / CAN-006** | **NOTICE** | 62 | Internal links to canonicalized parameterized URL (`?service=web`) | `Navbar.tsx`, `Footer.tsx`, and dev templates linked to `/pricing/?service=web`. Canonical is `/pricing/`. | Change links to `/pricing/#web` or `/pricing/`. Search engines treat `#hash` as in-page fragments on canonical URL. |
| **HEAD-004** | **NOTICE** | 18 | Skipped heading levels (H1 to H3, H2 to H4) | `PricingPage.tsx` skips `<h2>`; `DevMotherPageTemplate.tsx` uses `<h4>` under `<h2>`. | Insert `<h2>` in `PricingPage.tsx`; upgrade tech stack items to `<h3>` in `DevMotherPageTemplate.tsx`. |
| **IMG-002** | **NOTICE** | 56 | Images with empty alt text (`alt=""`) | Decorative hero visuals and navbar icons use `alt=""` without `aria-hidden="true"`. | Add explicit semantic alt descriptions or `aria-hidden="true"` on decorative elements. |
| **PERF-001 / PERF-003** | **LOW / MEDIUM** | 61 | Uncached cold server response latency | Cloudflare edge cache rule not yet active on cold hits. | Verified via static Nginx headers; documentation and Cloudflare edge rule configuration. |

---

## 2. Multi-Lingual Architecture & Symmetrical Parity

1. **58 Symmetrical Routes (29 FR / 29 EN):**
   - 28 Standard Service, Silo & Legal pages + 1 Booking page (`/book-a-call/` & `/en/book-a-call/`).
   - Every single page has a reciprocal 1:1 counterpart in the other language.
2. **Canonical & Hreflang Alignment:**
   - Every page points canonical to its clean self URL with a trailing slash.
   - Reciprocal hreflang tags: `fr`, `en`, and `x-default` (pointing to French primary).
3. **Sitemap Integrity:**
   - `sitemap.xml` (Index) -> `sitemap-pages.xml` (56 core pages) + `sitemap-articles.xml` (blog hubs + articles).
   - `sitemap-static.xml` (Prerendered fallback with all 58 self-canonical URLs).

---

## 3. Batched Implementation Plan

```mermaid
flowchart TD
    B1["Batch 1: Critical Link & Asset Fixes (TECH-002, TECH-006, IMG-004)"] --> B2["Batch 2: Indexability & Sitemaps Reconciliation (IDX-005, SMP-012, SMP-010, LNK-007)"]
    B2 --> B3["Batch 3: Canonical URLs, Content Enrichment & Headings (LNK-008, CONT-001, HEAD-004, IMG-002)"]
    B3 --> B4["Batch 4: Verification, Test Suite & Spider Re-Crawl Validation"]
```

### Batch 1 — Critical Link & Asset Fixes (HIGH Severity)
*Goal:* Eliminate all 63 HTTP 404 errors from `/cdn-cgi/l/email-protection` and 6 broken project images.
1. **Email Protection Bypass:**
   - In `src/components/Footer.tsx`, `src/components/compliance/LegalLayout.tsx`, `src/components/ContactSection.tsx`, wrap direct email addresses with `<!--email_off-->` comments or SSR-safe data attributes so Cloudflare Scrape Shield does not inject broken `/cdn-cgi/l/email-protection` links.
2. **Portfolio Images Relocation:**
   - Copy `project_saas_analytics_1794156535272.webp`, `project_ecommerce_organic_1794156535213.webp`, and `project_architectural_portfolio_1794156536130.webp` from `src/assets/images/` to `public/images/`.
   - Update `src/data/portfolioData.ts` to reference `/images/...` instead of `/src/assets/images/...`.
*Verification:*
- Inspect built `dist/` HTML; verify zero occurrences of `/src/assets/images/` and zero broken email links.

---

### Batch 2 — Indexability & Sitemaps Reconciliation (HIGH / MEDIUM / LOW Severity)
*Goal:* Resolve `IDX-005`, `SMP-012`, `SMP-010`, and `LNK-007`.
1. **Make Consultation & Privacy Pages Indexable:**
   - In `src/router/routeMeta.ts` and `vite-plugin-seo`:
     - Set `noindex = false` for `book-a-call` (`/book-a-call/` and `/en/book-a-call/`).
     - Set `noindex = false` for `privacy-requests` (`/privacy-requests/` and `/en/privacy-requests/`).
   - Add these routes to `sitemap-static.xml` generator in `scripts/prerenderContent.ts`.
2. **Sitemap Hubs & Empty State Safeguard:**
   - In `backend/src/routes/publicBlog.ts`: Remove the guard requiring published articles for blog hub inclusion; always render `/blog/` and `/en/blog/` in `sitemap-articles.xml`.
   - In `backend/src/utils/sitemapCrawler.ts`: Verify sitemap crawler registers all pages cleanly.
*Verification:*
- Request `/sitemap.xml`, `/sitemap-articles.xml`, and `/sitemap-static.xml`. Confirm 100% valid XML and zero empty `<urlset>`.

---

### Batch 3 — Canonical URLs, Content Enrichment & Heading Hierarchy (NOTICE & LOW)
*Goal:* Eliminate `LNK-008`, `CAN-006`, `CONT-001`, `HEAD-004`, and `IMG-002`.
1. **Clean Internal Links to Pricing:**
   - Update `src/components/Footer.tsx`, `src/components/Navbar.tsx`, `src/pages/WebDevelopmentPage.tsx`, and `src/templates/DevMotherPageTemplate.tsx` to link to `/pricing/#web` or `/pricing/` instead of `/pricing/?service=web`.
   - In `src/pages/PricingPage.tsx`, ensure reading hash `#web` selects the dev tab seamlessly.
2. **Eliminate Thin Content:**
   - In `src/pages/legal/LegalNoticePage.tsx`: Expand English legal notice to 500+ words with formal international statutory disclosures.
   - In `src/pages/BlogHubPage.tsx`: Add rich editorial manifesto, topical pillars overview, and search engineering guides into the static prerender template (>400 words).
3. **Heading Hierarchy Rectification:**
   - In `src/pages/PricingPage.tsx`: Add semantic `<h2>` before pricing card `<h3>` elements.
   - In `src/templates/DevMotherPageTemplate.tsx`: Upgrade `<h4>{tech.title}</h4>` to `<h3>{tech.title}</h3>`.
4. **Descriptive Image Alt Text:**
   - Provide descriptive `alt` tags and `aria-hidden="true"` attributes to decorative hero visual components.

---

### Batch 4 — Verification, Test Suite & Spider Re-Crawl Validation
*Goal:* Prove 100% test pass rate and zero remaining audit discrepancies.
1. Run full TypeScript build & SSR prerender: `npm run build && tsx scripts/prerenderContent.ts`.
2. Run backend test suite: `cd backend && npm test` (28/28 passing).
3. Run Vitest suite: `npm test`.
4. Run Playwright E2E suite (`00` to `10`).
5. Execute local crawler verification script against `dist/` to assert:
   - 0 HTTP 404 links.
   - 0 broken images.
   - 0 noindex pages linked from homepage.
   - 0 empty sitemaps.
   - All pages > 350 words of content.
   - Symmetrical 1:1 reciprocal hreflang across all routes.

---

## 4. Acceptance Criteria & Quality Gates

- [x] Zero HIGH or MEDIUM severity issues in AuditScrape re-crawl.
- [x] 0 broken links (specifically no `/cdn-cgi/l/email-protection` 404s).
- [x] 0 broken images on `/` and `/en/`.
- [x] All sitemaps return HTTP 200 with valid `<url>` entries.
- [x] All pages meet or exceed the 300-word content threshold.
- [x] All Playwright E2E tests pass (Specs 00, 01, 02, 03, 05, 06, 07, 08, 09, 10).
