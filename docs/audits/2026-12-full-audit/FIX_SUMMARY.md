# What was fixed: short summary (2026-12)

Full details for each problem: [REMEDIATION_LOG.md](REMEDIATION_LOG.md). Original findings: [INSPECTION_LOG.md](INSPECTION_LOG.md).

## Security
- **Other websites can no longer call the API with your login.** Before, the API accepted requests from any website, including the visitor's cookies. Now it only answers your own domain.
- **Login brute-force protection can no longer be bypassed.** Before, faking an IP header gave unlimited login attempts. Now the limit (50 tries per 15 min) really applies.
- **Security headers on every page.** They were missing on normal pages at the server. Added a basic Content-Security-Policy too, and the server version is hidden.
- **No known vulnerable packages left.** Updated the backend libraries (JWT, image processing, validation) and the server images. Vulnerability scans now show 0 high/critical issues (before: about 120).
- **Containers no longer run as administrator (root).**
- **Encrypted API keys are checked more strictly** when they are decrypted.

## SEO and HTML
- **Broken mobile hero images on 8 SEO pages fixed.** Folder names contained spaces. The old addresses redirect to the new ones.
- **HTML is now valid:** 0 errors (before: 215) and 0 lint warnings (before: 2,185).
- **Links fixed:** dead anchors on the English privacy page, `/pricing/#web`, and a missing `x-default` on English-only articles.
- **Service cards are now real links**, which Google can follow.

## Accessibility
- **0 accessibility errors on all 72 pages** with both checkers (before: about 2,400 problems, including one critical).
- Text that was too pale is darker; buttons with white text on green now use dark text.
- The cookie settings switches and the WhatsApp button now have proper names for screen readers.
- The menu works with keyboard and screen readers, and its labels are in English on English pages.

## Speed
- **Google Tag Manager loads after the first click or scroll**, so it no longer slows the first display. Consent rules are unchanged.
- **Main JavaScript about half the size** (370 → 191 kB). The WhatsApp widget loads later.
- **Admin dashboard 5× lighter** (791 → 141 kB). Each tab loads only when you open it.
- **Page jumps fixed (CLS 0.16 → 0).** Fonts are now served from your own site instead of Google, which is also better for privacy.
- **Images lighter:** smaller versions of hero images for normal screens. Decorative images are 70% smaller.
- **The cookie banner text is shorter** and no longer the slowest element on mobile.

## Tests before deploy
- **New pre-deploy test (spec 11).** It checks that pages load without errors, have no accessibility problems, carry the security headers, and that the API blocks other websites.
- **Tests clean up after themselves.** Test articles no longer stay published in the database.
- **GitHub pipeline checks more:** vulnerable packages (now blocking), code security scan, image scan, HTML validity, a Lighthouse report, and a security check on the live site after each deploy.
- **Results:** 120 unit tests, 41 API tests, 33 backend tests and 37 browser tests, all passing.

## Still to do (outside the code)
1. **Cloudflare:** set Minimum TLS to 1.2 (raises the TLS grade from B).
2. **Cloudflare:** create the HTML cache rule (DEPLOYMENT.md, step 5).
3. **On the server, once:** `docker exec portfolio_backend node dist/scripts/backfillMediaMetadata.js`, so older blog images get small versions.
4. **In the CMS:** shorten two article titles over 60 characters (`delai-resultats-seo`, `preparer-audit-seo`).
5. **Deploy, then run Lighthouse on the live site.** Locally, without Google Tag Manager and Cloudflare, scores are 77–100 on mobile, but only the live site gives real numbers.
