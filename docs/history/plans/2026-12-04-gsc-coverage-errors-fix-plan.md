# PLAN: Google Search Console Coverage Errors — Root Cause Fix & Ranking Hardening

- **Date:** 2026-12-04
- **Status:** AWAITING_APPROVAL (no application code changed yet)
- **Request:** Analyse the GSC coverage exports (Coverage, Drilldown ×2, Validation), fix every page with these errors and make the pages rank correctly.
- **Domains selected:** L04 SEO engineering (canonicals, redirects, indexation), L02/L03 architecture (nginx, SSR shell, route aliases), L06 quality (rendered-DOM guard tests). Not selected: design system, database (nothing there is involved).
- **Note:** the repo has no `docs/00-control-center` (WEE V2 not bootstrapped), so this plan follows the existing `docs/history/plans/` convention.

## 1. What the GSC files say

| Export | Reason | Pages | Validation | URLs |
|---|---|---|---|---|
| Critical issues | Alternate page with proper canonical tag | 10 | **Failed** | 6× `http://www…` (home EN, `/seo/`, `/privacy-policy/`, `/disclaimer/`, `/web-development/website-redesign/`, `/en/web-development/maintenance-performance/`), `https://…/en/pricing/?service=web`, **3 blog articles** |
| Critical issues | Redirect error | 1 | Not started | `http://yassinechouraichi.com/` |
| Critical issues | Page with redirect | 1 | Not started | `http://www…/seo/seo-maroc/` |
| Chart | Indexed 73 / Not indexed 12 | | | impressions start 29 Nov (17→20/day) |

Failed validation URLs (the only ones Google re-crawled and rejected): `/blog/delai-resultats-seo/` (1 Dec), `/blog/preparer-audit-seo/` (30 Nov). Pending: `/blog/balise-canonical/`.

## 2. Evidence (verified against code and live site on 2026-12-04)

| ID | Finding | Evidence | Severity |
|---|---|---|---|
| F1 | **Blog articles lose their canonical after JavaScript runs.** `updateClientMeta()` (called by `App.tsx` on every route) sets `canonical`, `og:url`, title, description and `robots` for route `blog-article` to the **blog hub** (`/blog/`), and `BlogArticlePage.tsx` only fixes title/description, never canonical/og/robots. Raw HTML (SSR shell) is correct (`curl` shows self-canonical) but Google's rendered DOM says "canonical = /blog/", so each article is reported as an *alternate of the hub* and is excluded from the index. | `src/router/routeMeta.ts` lines 271-280 and 379-392; `BlogArticlePage.tsx` 171-184; raw HTML of the 3 articles | **Critical** (all 7 article URLs affected, 3 reported so far) |
| F2 | Same code forces `robots = index, follow` on every non-admin route, overwriting an article-level `noindex`. | `routeMeta.ts` 387-392 | High (latent) |
| F3 | `http://www…` URLs were crawled with HTTP 200 + canonical to https ("alternate page"). Today they return a single 301 to https (Cloudflare), so this is a historical state, but nginx only redirects when `X-Forwarded-Proto`/scheme says http, so the tunnel can hide the real scheme. No HSTS header exists. | `nginx.conf` 33-49; `curl -I http://www…` → 301 now; `deploy/nginx/security-headers.conf` has no HSTS | Medium |
| F4 | `https://…/en/pricing/?service=web` is the 301 target of `/en/web-development/pricing/` (nginx + `routeAliases.json` + `routeAliasBuilder.ts`). Google indexes the parameter URL as an alternate of `/en/pricing/`. Canonical is already correct; the parameter is noise. `PricingPage.tsx` already honours `#web`. | `nginx.conf` 278-279; `routeAliases.json` 70, 164, 224 | Low |
| F5 | `http://yassinechouraichi.com/` "Redirect error": today it is one clean hop (`301 → https://www…/`) on both http and https, so the error is a past state (domain migration 27 Nov). Needs a validation request, not a code change; add a guard test so it cannot regress. | `curl -I` of apex http/https | Low (resolved, unvalidated) |
| F6 | `http://www…/seo/seo-maroc/` "Page with redirect" is the expected http→https 301. Not an error; disappears once F3 is hardened and Google recrawls. | live probe | Info |
| F7 | `routeMeta.ts` still carries a stale canonical for `web-dev-pricing` (`/web-development/pricing/`, a redirecting URL). | `routeMeta.ts` 131-140 | Low |
| F8 | `balise-canonical` (FR) exposes hreflang `fr` + `x-default` only, although an EN twin (`/en/blog/canonical-tag/`) exists in the sitemap: pairing looks broken. **To verify in the editor/DB before fixing.** | live HTML of the article | Medium (ranking) |

Root cause summary: only F1 is a real defect causing de-indexation (the failed validation). F3-F6 are redirect/alternate noise that is expected after a migration and is cleared by hardening plus GSC validation.

## 3. Batches

### B1 — Stop the client from overwriting article SEO tags (fixes F1, F2)
- **Files:** `src/router/routeMeta.ts`, `src/pages/BlogArticlePage.tsx`, public article API payload (`backend/src/routes/publicBlog.ts`, only if canonical/robots are not already returned).
- **Work:** `updateClientMeta` returns early for `blog-article` (never touches canonical, og:url, title, description, robots, twitter); `BlogArticlePage` applies, after the fetch, the article's own canonical (self URL), `og:*`, `twitter:*`, robots directive and hreflang from the API response so SPA navigation (no SSR) is also correct; cleanup on unmount restores nothing (next route sets its own).
- **Acceptance:** rendered DOM of every article has `canonical` = its own https URL, `og:url` identical, `robots` = article directive, one H1, title equal to the server title.
- **Tests:** Vitest unit on `updateClientMeta('blog-article')` (no mutation) and on `BlogArticlePage` meta application; extended in B2 by Playwright.

### B2 — Rendered-DOM SEO guard (prevents every similar regression)
- **Files:** new `tests/e2e/specs/14-rendered-seo-invariants.spec.ts`, shared helper.
- **Work:** read `sitemap.xml` → all child sitemaps; for each URL (and a Googlebot user-agent pass) compare raw HTML head vs rendered DOM after hydration: canonical = self, `og:url` = canonical, robots parity, title/description non-empty and unchanged by JS, hreflang reciprocal; fail on any mismatch. Includes the 7 articles and `/blog/`.
- **Acceptance:** spec fails on the pre-fix code (proves it detects F1) and passes after B1.

### B3 — Redirect hygiene (F3, F4, F5, F6, F7)
- **Files:** `nginx.conf`, `deploy/nginx/security-headers.conf`, `backend/src/data/routeAliases.json`, `scripts/routeAliasBuilder.ts`, `src/router/routeMeta.ts`, `scripts/ci/verify-nginx-contracts.mjs`, `backend/src/tests/sitemapCrawler.test.ts`, `scripts/ci/verify-seo-prerender.cjs`.
- **Work:**
  1. nginx: also redirect to https when Cloudflare reports `CF-Visitor` scheme http (defence in depth against the tunnel hiding the scheme); keep apex → www single hop.
  2. Legacy pricing aliases redirect to `/pricing/#web` and `/en/pricing/#web` (fragment ignored by Google, honoured by `PricingPage`); update tests/contracts expecting `?service=web`.
  3. Fix stale `web-dev-pricing` canonical (F7).
  4. HSTS (`max-age=31536000`) on the production host only — **decision D2**.
- **Acceptance:** contracts script proves: `http://www/*` and `http://apex/*` → exactly one 301 to `https://www`; legacy pricing alias → `/pricing/#web`; no `?service=` target remains.
- **Tests:** `node scripts/ci/verify-nginx-contracts.mjs`, `npm run ci:security`, backend tests.

### B4 — Deploy, verify live, GSC validation runbook
- Rebuild Docker, run all gates, then live probes (`curl -I` for apex/http/pricing alias; rendered-DOM check of the 7 articles against production).
- Runbook (manual, in Search Console): *Validate fix* for "Alternate page with proper canonical tag", "Redirect error" and "Page with redirect"; URL Inspection → *Test live URL* → *Request indexing* for the 7 articles, `/blog/`, `/en/blog/`; re-submit `sitemap.xml`; confirm in Cloudflare that "Always Use HTTPS" is on. Expected: blog articles move to Indexed within days; http/param URLs remain listed as expected-alternate/redirect and can be ignored.

### B5 — Ranking enhancements (needs decision D3)
- Verify and repair the FR↔EN article pairing (F8) and hreflang reciprocity; check Article/Breadcrumb JSON-LD on each article; add contextual links from the matching service pages to each article and back (Maillage view already audits this).
- After the Google account is connected in Settings, use the new `Search Console` view (Pages / Requêtes / Assignations & Opportunités) to assign the real queries to each article and service page and review cannibalisation, so each page targets its own keyword.

## 4. Decisions needed
- **D1** Legacy pricing redirects: use `/pricing/#web` (recommended, no parameter URL) or keep `?service=web`.
- **D2** Add HSTS on the production host (recommended; irreversible for a year once browsers cache it, safe because the site is https-only).
- **D3** Include B5 now, or only B1-B4 first (B5 depends on connecting the Google account).

## 5. Risks
- B1 touches every article page: covered by B2 plus production rendered-DOM check before requesting indexing.
- Redirect changes (B3) are verified by contracts and live probes; Cloudflare dashboard settings are manual and listed in the runbook.
- GSC re-validation takes days; the "Failed" status will not clear instantly.
