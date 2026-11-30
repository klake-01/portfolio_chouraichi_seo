# Plan — Ahrefs SEO Audit Remediation (HTTP Redirection & Cloudflare Email Protection 404s)

**Date:** 2026-11-29  
**Author:** Universal Website Engineering Ecosystem (WEE Orchestrator & SEO Engineering)  
**Status:** **COMPLETED & VERIFIED** (All batches executed and tested)  
**Target:** `https://www.yassinechouraichi.com` (Production & Local Staging Environment)  
**Source Datasets Analyzed:**
1. `yassinechouraichi_29-nov-2026_404-page_2026-11-29_12-40-27.csv` (2 rows)
2. `yassinechouraichi_29-nov-2026_page-has-links_2026-11-29_12-40-51.csv` (6 rows)
3. `yassinechouraichi_29-nov-2026_page-has-links_2026-11-29_12-41-01.csv` (6 rows)
4. `yassinechouraichi_29-nov-2026_canonical-from_2026-11-29_12-40-44.csv` (61 rows)
5. `yassinechouraichi_29-nov-2026_3xx-redirect_2026-11-29_12-41-09.csv` (4 rows)

---

## 1. Forensic Audit Diagnostic & Root Cause Matrix

The comprehensive Ahrefs Site Audit executed on **2026-11-29** flagged three core issues across the domain:

```
+----------------------------------------------------------------------------------------------------+
|                                    AHREFS AUDIT ROOT CAUSE MATRIX                                  |
+-------------------------------------------------+--------------------------------------------------+
| 1. Plaintext Emails & Scrape Shield (404 Links) | 2. HTTP 200 Canonical Mismatch (61 Pages)       |
| - Ahrefs discovered 404 on:                     | - 61 URLs on http://www.yassinechouraichi.com/   |
|   /cdn-cgi/l/email-protection                   |   returned HTTP 200 instead of 301 to HTTPS.     |
| - Linked from 6 legal/compliance pages.         | - Each page specifies canonical: https://...     |
| - Root Cause: Plaintext emails in page body were| - Root Cause: nginx.conf port 80 lacks an        |
|   not wrapped in <!--email_off--> comments.     |   X-Forwarded-Proto = "http" 301 redirect rule.   |
+-------------------------------------------------+--------------------------------------------------+
| 3. Apex Domain 301 Redirects (4 Rows)                                                              |
| - http(s)://yassinechouraichi.com/ & /robots.txt correctly 301-redirect to www.                    |
| - Expected canonical consolidation; 0 loops, 0 chains.                                            |
+----------------------------------------------------------------------------------------------------+
```

### Forensic Mapping of Audit Findings (79 Total Rows)

| Audit CSV Source | Issue Type | Severity | Count | Affected URLs / Scope | Exact Codebase Root Cause | Engineering Solution |
|---|---|---|---|---|---|---|
| **404-page** | `404 Not Found` | **HIGH** | 2 | `http(s)://www.yassinechouraichi.com/cdn-cgi/l/email-protection` | Cloudflare Email Address Obfuscation intercepts bare email addresses and replaces them with an endpoint that 404s when crawled by headless bots. | 1. Wrap all plaintext emails in `<!--email_off-->` in source pages & SSR post-processor.<br>2. Add Nginx rewrite rule for `/cdn-cgi/l/email-protection` $\to$ 301 redirect to homepage/contact. |
| **page-has-links** (12-40-51 & 12-41-01) | `Page has links to broken page` | **HIGH** | 12 (6 HTTPS + 6 HTTP) | `/legal-notice/`, `/accessibility/`, `/privacy-policy/` (and their `/en/` pairs) | Plaintext `contact@yassinechouraichi.com` in [LegalNoticePage.tsx](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/legal/LegalNoticePage.tsx), [AccessibilityPage.tsx](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/legal/AccessibilityPage.tsx), and [PrivacyPolicyPage.tsx](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/legal/PrivacyPolicyPage.tsx) was rendered as raw text without `<!--email_off-->`. | Wrap plain email text in `<!--email_off-->` comments in all three components. |
| **canonical-from** | `Canonical points to different URL` | **MEDIUM / WARNING** | 61 | All 61 pages on `http://www.yassinechouraichi.com/...` | Port 80 in [nginx.conf](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/nginx.conf) answers HTTP requests directly with HTTP 200 without checking `X-Forwarded-Proto = "http"`. | Add Nginx rule to 301 redirect `http://` to `https://` for `www.yassinechouraichi.com` (while allowing `localhost` for dev). |
| **3xx-redirect** | `301 Redirect` | **INFO / NOTICE** | 4 | `http(s)://yassinechouraichi.com/` and `/robots.txt` | Apex domain correctly 301-redirects to `www.yassinechouraichi.com`. | Keep verified. Ensure robots.txt always references the canonical `https://www.yassinechouraichi.com/` sitemaps. |

---

## 2. Batched Implementation Plan

### Batch 1 — Full-Spectrum Email Obfuscation Shield (HIGH)
*Goal:* Completely eliminate `/cdn-cgi/l/email-protection` 404 errors across all pages.
1. **Source Legal Components Remediation:**
   - [LegalNoticePage.tsx](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/legal/LegalNoticePage.tsx): Wrap `contact@yassinechouraichi.com` (lines 61, 164) with `<!--email_off-->` comments.
   - [AccessibilityPage.tsx](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/legal/AccessibilityPage.tsx): Wrap `contact@yassinechouraichi.com` (lines 123, 205) with `<!--email_off-->` comments.
   - [PrivacyPolicyPage.tsx](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/legal/PrivacyPolicyPage.tsx): Wrap `contact@yassinechouraichi.com` (lines 69, 336) with `<!--email_off-->` comments.
2. **SSR Prerender Engine Global Protection:**
   - In [scripts/prerenderContent.ts](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/scripts/prerenderContent.ts): Upgrade post-render regex to detect **both** `mailto:` tags and raw email patterns (`contact@yassinechouraichi.com`), automatically wrapping any unwrapped email in `<!--email_off-->...<!--/email_off-->`.
3. **Nginx 404 Fallback Shield:**
   - In [nginx.conf](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/nginx.conf): Add a dedicated location block:
     ```nginx
     location = /cdn-cgi/l/email-protection {
         return 301 https://www.yassinechouraichi.com/#contact;
     }
     ```
     Guarantees that even if an old crawler or third-party cache hits this URL directly on the origin, it receives a 301 redirect to `#contact` rather than a 404 error.

---

### Batch 2 — Strict HTTP to HTTPS Redirection & Canonical Alignment (MEDIUM)
*Goal:* Enforce 301 redirects from HTTP to HTTPS for all 61 URLs, eliminating duplicate HTTP responses and canonical mismatch warnings.
1. **Nginx HTTPS Enforcement:**
   - In [nginx.conf](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/nginx.conf):
     ```nginx
     # Enforce HTTPS on production domain when requested over plain HTTP
     set $redirect_https 0;
     if ($http_x_forwarded_proto = "http") {
         set $redirect_https 1;
     }
     if ($scheme = "http") {
         set $redirect_https 1;
     }
     # Exempt local testing/dev environments (localhost, 127.0.0.1, *.localhost)
     if ($host ~* "^(localhost|127\.0\.0\.1|.*\.localhost)$") {
         set $redirect_https 0;
     }
     if ($http_x_forwarded_proto = "https") {
         set $redirect_https 0;
     }
     if ($redirect_https = 1) {
         return 301 https://www.yassinechouraichi.com$request_uri;
     }
     ```
2. **Cloudflare Edge Guidance:**
   - Instruct the user to verify that **"Always Use HTTPS"** is enabled in Cloudflare (`SSL/TLS` -> `Edge Certificates` -> `Always Use HTTPS`) to enforce 301 redirects at edge before reaching origin.

---

### Batch 3 — Rebuild, Prerender & Quality Gate Verification
*Goal:* Verify that all static HTML files, unit tests, and spider simulations pass with 100% accuracy.
1. Rebuild and prerender: `npm run build`.
2. Update local Nginx staging container: `docker cp dist/. portfolio_frontend:/usr/share/nginx/html/`.
3. Run forensic audit script:
   - Verify 0 unwrapped emails in all 104 files in `dist/`.
   - Verify 0 links to `/cdn-cgi/l/email-protection`.
   - Verify HTTP $\to$ HTTPS redirection via simulated curl headers.
4. Execute Vitest unit tests (77/77) and Playwright E2E regression specs.

---

## 3. Acceptance Criteria & Quality Gates

- [x] 0 broken links (specifically zero occurrences of `/cdn-cgi/l/email-protection` in any generated HTML).
- [x] 100% of email occurrences (both `mailto:` and plaintext) wrapped in `<!--email_off-->` comments across all 104 `dist/` files.
- [x] Direct requests to `/cdn-cgi/l/email-protection` return 301 redirect to `/#contact` instead of 404 (verified via curl.exe).
- [x] Plain HTTP requests with `X-Forwarded-Proto: http` or `$scheme = http` for `yassinechouraichi.com` return HTTP 301 to `https://www.yassinechouraichi.com$request_uri` (verified via curl.exe).
- [x] Local development environments (`localhost:3000`) remain functional without unwanted SSL redirection loops.
- [x] All 14 Vitest unit test suites pass (77/77 tests passed).
- [x] Forensic crawl verification achieves a 100/100 score (`scratch/full_audit_recrawl.cjs`).
- [x] Playwright E2E Spec 07 passed (5/5 tests).
- [x] Playwright E2E Spec 10 passed (7/7 tests, 0 hydration mismatches, 100% prerender compliance).
- [x] Floating WhatsApp button deployed across all pages (`https://wa.me/212681345765`) replacing the old SEO audit button.
- [x] Email updated across all components and legal templates to `chouraichi116@gmail.com`.
- [x] Phone number updated to `0681345765` (`+212 681 345 765`).
