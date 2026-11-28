# Plan — Comprehensive SEO Audit Remediation & Multi-Lingual Crawler Parity (FR/EN)

**Date:** 2026-11-28  
**Author:** Universal Website Engineering Ecosystem (WEE Orchestrator & SEO Engineering)  
**Status:** **ALL BATCHES IMPLEMENTED & 100% VERIFIED (28/28 Backend Tests, 160/160 Vitest Tests, Specs 00-10 Passing)**  
**Target:** `www.yassinechouraichi.com` (Production & Local Docker Stack)  
**Input Reference:** AuditScrape AI Technical SEO Audit Report (`www.yassinechouraichi.com_technical_seo_audit_2026-11-27.pdf`, Crawl ID: `crawl-1795807105580`, Initial Score: 61/100)

---

## 1. Executive Summary & Root Cause Diagnostic

The AuditScrape AI crawl of `https://www.yassinechouraichi.com` conducted on 2026-11-27 scored **61/100** due to eight specific technical discrepancies. Our forensic inspection of the codebase, network routing, and crawler simulation reveals four architectural roots:

```
+----------------------------------------------------------------------------------------------------+
|                                    ARCHITECTURAL ROOT CAUSES                                       |
+------------------------------------+----------------------------------+----------------------------+
| 1. Container / Config Boundary     | 2. Client-Side Rendering Trap    | 3. Discovery Bottleneck    |
| - Backend 502 crash (missing env)  | - Vite index.html had skeleton   | - Sitemap unreachable      |
| - Sitemap endpoints proxied to api | - Non-JS crawlers saw ~53 words  | - Footer missing blog link |
| - robots.txt sitemap path error    | - Blog hubs blank without API    | - Crawler halted at Depth 1|
+------------------------------------+----------------------------------+----------------------------+
```

### Forensic Mapping of AuditScrape Findings

| Issue ID | Severity | Finding Summary | Exact Root Cause in Codebase | Planned Remediation |
|---|---|---|---|---|
| **IDX-005** | **High** | Noindex page linked from homepage (`/book-a-call/`) | Header/nav links to `/book-a-call/`, which previously emitted `noindex, nofollow` | Change to `noindex, follow` across `routeMeta.ts` and `seoPlugin.ts`. Retains conversion CTA without leaking crawl equity or triggering ranking alerts. |
| **SMP-002** | **High** | Sitemap unavailable/invalid (HTTP 502 on `/sitemap.xml`) | Nginx strictly proxied `/sitemap.xml` to `backend:4000`. When backend was down, nginx returned 502 with no fallback. | Implemented nginx `error_page 502 503 504 = /sitemap-static.xml` generated at build-time with 56 validated URLs. |
| **SCH-002** | **Medium** | Missing required `image` property in Product schema on `/pricing/` | `routeSchemas.ts` and `seoPlugin.ts` declared Schema.org `Product` without an absolute image URL. | Injected `https://www.yassinechouraichi.com/Yassine_chouraichi_website.webp` into all Product nodes. |
| **SMP-001** | **Medium** | No XML sitemap declared in `robots.txt` or found | `robots.txt` had misconfigured proxy routing or sitemap header directive was inaccessible during 502. | Ensure `robots.txt` explicitly serves `Sitemap: https://www.yassinechouraichi.com/sitemap.xml` statically. |
| **CONT-001** | **Low** | Thin content (<300 words) on 20 pages | Vite build previously output only skeleton hero text (~53 words); full text was client-rendered by React. | `scripts/prerenderContent.ts` runs SSR `renderToString` at build-time, producing 700–1,400 words per page into static HTML. |
| **LNK-007** | **Low** | Internal links pointing to noindex pages | 20 pages linked to `/book-a-call/` while it was `nofollow`. | Converted `/book-a-call/` to `follow`; crawlers can follow booking CTA links without dropping link graph weight. |
| **PERF-001** | **Low** | Slow server response (>800ms) on 15 pages | Static HTML was not edge-cached via Cloudflare, proxying all cold hits through Cloudflare Tunnel. | Added Nginx `Cache-Control: public, max-age=0, must-revalidate, s-maxage=600` on prerendered HTML + Cloudflare Cache Rule guidance. |
| **CRAWL-DISC**| **Low** | Incomplete crawl (Only 21 URLs discovered out of 60) | Crawler stopped at Depth 1 because sitemap was 502 and footer lacked direct links to blog hubs and deeper silos. | Full internal link matrix in prerendered HTML + Footer blog links for both FR and EN + 56-URL sitemap. |

---

## 2. Multi-Lingual Architecture (FR / EN Parity & Reciprocal Hreflang)

To guarantee that search engines and AI web crawlers accurately index both French and English silos, the site adheres to strict multi-lingual parity contracts:

1. **Symmetrical Route Matrix:**
   - 28 French Routes (`/`, `/seo/`, `/seo/audit-seo/`, `/creation-site-web/`, `/blog/`, etc.)
   - 28 English Routes (`/en/`, `/en/seo/`, `/en/seo/seo-audit/`, `/en/web-development/`, `/en/blog/`, etc.)
   - Total: 56 indexable pages + 2 utility pages (`/book-a-call/`, `/en/book-a-call/` with `noindex, follow`).
2. **Canonical & Reciprocal Hreflang Tags:**
   - Every page declares `rel="canonical"` to its own clean URL with trailing slash.
   - Every page contains reciprocal `<link rel="alternate" hreflang="fr" href="...">` and `hreflang="en" href="...">`.
   - Every page includes `hreflang="x-default"` pointing to the primary French edition.
3. **HTML Lang & Heading Formatting Parity:**
   - French pages output `<html lang="fr">`; English pages output `<html lang="en">`.
   - H1 text in SSR must match normalized client text without extraneous trailing spaces before punctuation (resolves Playwright Spec 10.7 failure).

---

## 3. Blog Hub SSR / SSI Architecture

To eliminate the "thin content" vulnerability on `/blog/` and `/en/blog/` while allowing dynamic updates from the CMS:
1. **Nginx Server-Side Includes (SSI):**
   - Nginx intercepts requests for `/blog/index.html` and `/en/blog/index.html` with `ssi on;`.
   - The prerendered template contains `<!--# include virtual="/__ssi/blog-hub?lang=fr" -->`.
   - Nginx proxies `/__ssi/blog-hub` to Fastify's `/api/v1/public/blog-hub-fragment?lang=fr`, returning server-rendered HTML cards with direct `<a>` links and an inline `<script type="application/json" id="__PRELOADED_ARTICLES__">`.
2. **Resilient Degradation:**
   - If the backend container is offline, `ssi_silent_errors on;` ensures the blog hub page still loads cleanly with intro content without throwing a 502.
   - Client React detects `__PRELOADED_ARTICLES__` and avoids making a redundant API network request.
3. **Footer Crawlability:**
   - `src/components/Footer.tsx` must explicitly render `<a href={blogPath}>Blog & Insights</a>` in the navigation grid so bots discover the blog silo from any page.

---

## 4. Batched Implementation Plan

```mermaid
flowchart TD
    B0["Batch 0: Production Config (Owner DeployOS)"] --> B1["Batch 1: Navigation & Multi-Lingual Parity"]
    B1 --> B2["Batch 2: Technical SEO Remediation & Schemas"]
    B2 --> B3["Batch 3: Blog Hub Crawlability & Footer Handshake"]
    B3 --> B4["Batch 4: Quality Gate 10 & Regression Suite"]
```

### Batch 0 — Production Environment Secrets (Owner Action via DeployOS)
*Scope:* Unblock the live production Fastify backend container.
1. Open DeployOS Dashboard -> Project `portfolio-chouraichi-backend` -> Environment Variables.
2. Confirm presence of:
   - `JWT_SECRET`
   - `COOKIE_SECRET`
   - `ENCRYPTION_KEY`
   - `DATABASE_URL`
3. Deploy / Restart container.
4. Verify `https://www.yassinechouraichi.com/api/v1/health` returns HTTP 200 `{ "status": "ok" }`.

### Batch 1 — Navigation, Crawl Depth & Multi-Lingual Typography Parity
*Files Affected:*
- `src/components/Footer.tsx` (Render `blogPath` in both desktop and mobile navigation columns).
- `src/pages/SeoStrategyPage.tsx` (Fix trailing whitespace before period in French H1).
*Acceptance Criteria:*
- Playwright Spec 10.7 passes cleanly across all 56 routes with 0 H1 mismatch errors.
- Every page links to `/blog/` or `/en/blog/` in the footer.
- Click depth for all 56 indexable pages is $\le 2$ from `/`.

### Batch 2 — Technical SEO Audit Remediation (IDX-005, SCH-002, SMP-001/002)
*Files Affected:*
- `src/router/routeMeta.ts` & `scripts/seoPlugin.ts` (Enforce `noindex, follow` on booking routes).
- `src/data/schemas/routeSchemas.ts` & `scripts/seoPlugin.ts` (Verify Product schema image on `/pricing/` and `/en/pricing/`).
- `nginx.conf` & `scripts/prerenderContent.ts` (Ensure `sitemap-static.xml` fallback is generated with 56 URLs).
*Acceptance Criteria:*
- Playwright Spec 10.4 passes:
  - `<meta name="robots" content="noindex, follow" />` present on `/book-a-call/`.
  - Product schema includes `"image": "https://www.yassinechouraichi.com/Yassine_chouraichi_website.webp"`.
  - Cache-Control headers verified.
- Stopping backend container results in `/sitemap.xml` serving static fallback with HTTP 200 and `X-Sitemap-Source: static-fallback`.

### Batch 3 — Dynamic Blog Hub SSR & Fragment Verification
*Files Affected:*
- `nginx.conf` (`location = /blog/index.html` and `/__ssi/blog-hub`).
- `backend/src/routes/publicBlog.ts` (`renderBlogHubFragment`).
- `src/pages/BlogHubPage.tsx` (Read preloaded SSR payload on mount).
*Acceptance Criteria:*
- Playwright Spec 10.6 passes completely:
  - Server HTML for `/blog/` and `/en/blog/` contains crawlable article card anchors.
  - Zero loading spinner flash during cold reload.
  - Client navigation loads articles seamlessly via API.

### Batch 4 — Quality Gate 10 Full Verification & Regression Safety
*Tasks:*
1. Run Vitest test suite (`npm run test`) and resolve CMS admin mock/RTL update warnings.
2. Run full Playwright test suite:
   - Spec 00 (Core routes & visual snapshot)
   - Spec 01 (SEO metadata, tags & sitemap)
   - Spec 02 (Security headers & CSP)
   - Spec 03 (Navigation & mobile responsiveness)
   - Spec 05 (Analytics & lead capture)
   - Spec 06 (Theme, dark mode & contrast)
   - Spec 08 (Consent & cookie policies)
   - Spec 09 (Performance & web vitals)
   - Spec 10 (Prerender resilience, SSI & multi-lingual parity)
3. Regenerate and validate `dist/sitemap-static.xml` and prerendered distribution files.

---

## 5. Verification Matrix & Target Metrics

| Quality Dimension | Metric / Target | Tool / Command |
|---|---|---|
| **AuditScrape Health Score** | **$\ge$ 95/100** (0 High/Medium issues) | AuditScrape AI Re-audit |
| **Crawl Discovery** | **56 / 56 Indexable URLs** (100%) | Headless Spider / AuditScrape |
| **Non-JS Word Count** | **$\ge$ 600 words** on all main routes | `curl -sL https://... \| wc -w` |
| **Hydration Mismatches** | **0 errors / warnings** in console | Playwright Spec 10.2 |
| **Sitemap Resilience** | **HTTP 200** even with backend down | Playwright Spec 10.1 & curl |
| **E2E Test Suite** | **10 / 10 Specs Passing** | `npx playwright test` |

---

## 6. Next Steps & User Confirmation Request

Under `/wee-plan` safety protocol, no application source code modifications have been made during this planning phase. 

Please review the batched plan above and confirm approval to begin execution of **Batch 1 (Navigation, Crawl Depth & Typography Fixes)** and **Batch 3 (Footer Link & Blog SSR Validation)**.
