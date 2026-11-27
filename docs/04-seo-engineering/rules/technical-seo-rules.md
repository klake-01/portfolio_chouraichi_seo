# Technical SEO Rules

**Last verified:** 2026-11-15  
**Authority:** [ORCHESTRATOR.md](../../ORCHESTRATOR.md) · WEE Layer 04 (SEO Engineering)

---

## 1. Canonical & Hreflang Integrity

### 1.1 Canonical Tag Standards
- **Strictly Absolute URLs:** Relative canonical paths (`href="/seo/seo-audit"`) are **strictly forbidden**. All canonical tags must declare the full HTTPS origin (`href="https://www.yassinechouraichi.com/seo/audit-seo/"`).
- **Self-Referential by Default:** Every indexable URL must declare a self-referential canonical tag matching its exact URL.
- **Strict Trailing Slash Rule:**
  - All directory and routing paths must end with a trailing slash (`/`).
  - Example: `https://www.yassinechouraichi.com/`, `https://www.yassinechouraichi.com/en/`, `https://www.yassinechouraichi.com/seo/referencement-local/`.
  - Inconsistent slashes (`/seo/referencement-local` vs `/seo/referencement-local/`) cause duplicate crawl cycles and split link equity.

### 1.2 Homepage Routing & The Rogue `/fr/` Prohibition
- **The Golden Rule:** The French homepage canonical is strictly `https://www.yassinechouraichi.com/`.
- **Rogue `/fr/` Elimination:** The URL path `/fr/` must **NEVER** serve HTTP 200 or render HTML directly. It must issue an immediate **HTTP 301 Permanent Redirect** to `/`.
- **Language Switcher Behavior:**
  - When clicking "EN" from the homepage: navigate to `/en/`.
  - When clicking "FR" from the English homepage: navigate to `/` (never `/fr/`).
- **Subpage Multilingual Paths:**
  - French subpages reside at root: `/seo/referencement-technique/` (never `/fr/seo/...`).
  - English subpages reside under `/en/`: `/en/seo/technical-seo/`.

### 1.3 Multilingual Hreflang Tags
- Every multilingual page must declare reciprocal `<link rel="alternate" hreflang="...">` tags for all linguistic counterparts.
- **x-default Requirement:** Every page cluster must designate an `x-default` fallback pointing to the international root or French canonical:
  ```html
  <link rel="alternate" hreflang="fr" href="https://www.yassinechouraichi.com/seo/audit-seo/" />
  <link rel="alternate" hreflang="en" href="https://www.yassinechouraichi.com/en/seo/seo-audit/" />
  <link rel="alternate" hreflang="x-default" href="https://www.yassinechouraichi.com/seo/audit-seo/" />
  ```
- **Hreflang Reciprocity:** If Page A points to Page B as English, Page B **MUST** point back to Page A as French. Any asymmetry results in Google dropping hreflang annotations.

---

## 2. Server Configuration & Nginx Redirect Standards

### 2.1 Preserving Host and Port on Redirects
- When running behind Docker, reverse proxies, or custom ports (e.g. `localhost:3000`), Nginx's default behavior creates absolute redirects using the container's internal port 80.
- `nginx.conf` must always declare:
  ```nginx
  absolute_redirect off;
  ```
- This ensures Nginx outputs relative `Location: /path/` headers, perfectly preserving client ports and host headers.

### 2.2 Redirect Map Architecture
- All legacy aliases, deprecated endpoints, or alternate linguistic paths must issue HTTP 301 Permanent Redirects.
- Never use client-side JavaScript redirects for SEO migrations. Search engines require explicit HTTP 301 status codes.

---

## 3. Prerendered HTML Quality Gate

During every build (`npm run build`) and continuous integration (CI) pipeline:
1. Static HTML files are generated in `dist/` with complete semantic DOM trees.
2. Initial pre-rendered HTML must contain:
   - Complete `<title>` and `<meta name="description">` tags.
   - Exact self-canonical and reciprocal hreflang tags.
   - Fully hydrated Schema.org JSON-LD graph.
   - Pre-rendered `<h1>` headline containing primary target search keywords.
   - Crawlable internal navigation links inside `<div id="root">`.
3. The build passes only when 0 errors and 0 missing meta tags are reported across all canonical inventory pages.

---

## 4. Scaling Architecture to 500+ Pages (pSEO & Silos)

When scaling from 42 pages to 500+ pages (programmatic city pages, industry verticals, sub-service hubs):

### 4.1 Sitemap Index & Chunking
- When the page count exceeds 100 pages, split `sitemap.xml` into a **Sitemap Index** (`sitemap_index.xml`) referencing topical sub-sitemaps:
  - `sitemap-core.xml` (Home, Hubs, Legal)
  - `sitemap-seo-local.xml` (Programmatic local SEO landing pages)
  - `sitemap-seo-ecommerce.xml` (E-commerce niche pages)
  - `sitemap-blog.xml` (Informational guides)
- Sitemaps must list only canonical, indexable URLs with `<lastmod>` timestamps matching the latest content update.

### 4.2 Nginx Map Engine for Large-Scale Redirects
- For projects exceeding 50 redirects, avoid sequential `rewrite ^/...` directives.
- Use Nginx `map` blocks:
  ```nginx
  map $uri $redirect_target {
      /services/ /seo/;
      /local-seo/ /seo/referencement-local/;
      # ... up to thousands of O(1) hash lookups
  }
  if ($redirect_target) {
      return 301 $redirect_target;
  }
  ```

### 4.3 Build-Time Concurrency
- For 500+ pages, replace sequential static file writing with asynchronous chunked pools (`Promise.all` batches of 50 pages) to ensure total build time remains under 20 seconds.
