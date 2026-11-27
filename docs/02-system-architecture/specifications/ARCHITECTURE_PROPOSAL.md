# ARCHITECTURE PROPOSAL — Y.CHOURAICHI SEO Content Management System

**Date:** 2026-11-18 (Revised v2.0 — Final Architecture Corrections)  
**Layer:** L02 — System Architecture  
**Status:** PROPOSED (Awaiting Approval)  
**Related Specs:** `CURRENT_STATE_AUDIT.md`, `DATABASE_SCHEMA_PLAN.md`, `UI_UX_PLAN.md`

---

## 1. Architectural Vision & Core Invariants

The **Y.CHOURAICHI SEO Content Management System** extends the existing administration dashboard into a complete **Bilingual Editorial & Forensic SEO Intelligence Platform** while keeping existing CRM operations (**Track A: Prospects & Audits Soft-Delete / Bulk-Delete**) cleanly decoupled from the CMS rollout (**Track B: Articles & Content**).

### Ten Architectural Invariants (v2.0)
1. **Strict Separation of Website Inventory (`site_pages`) vs. Internal Link Edges (`internal_links`):**
   - `site_pages` stores the catalog of all indexable website URLs (the 62 static commercial pages from `inventory.json` + published CMS articles).
   - `internal_links` stores only the actual directed hyperlink edges (`sourcePageId -> targetPageId`, `anchorText`, `isContextual`, `httpStatus`).
2. **First-Class Bilingual Architecture (`translation_groups`):**
   - French (`fr`) and English (`en`) articles are distinct `Article` records with their own UUID `id`, `slug`, `title`, `contentJson`, `contentHtml`, metadata, and `canonicalUrl`, linked via `translationGroupId` (FK to `translation_groups.id`) with `@@unique([translationGroupId, language])` for automatic bidirectional `hreflang` generation.
3. **IndexedDB Crash Recovery + Debounced PostgreSQL Autosave:**
   - Zero synchronous per-keystroke `localStorage` writes. The editor writes asynchronously to **IndexedDB** (`400ms` idle debounce) for instant local crash recovery and executes a mutex-locked debounced (`2000ms`) PostgreSQL autosave with optimistic concurrency (`versionNumber`).
4. **Evidence-Based SEO Scoring (Zero Arbitrary Keyword Density):**
   - No mechanical keyword density percentage rules. Metadata character counts (`50–60` title, `120–155` description) are scored as SERP truncation advisories (`WARNING`/`NOTICE`), and deterministic technical checks (**Score A**) are strictly separated from qualitative editorial evaluation (**Score B**) and GSC organic metrics (**Score C**).
5. **Dedicated `url_redirects` Table & Live HTTP 301 Engine:**
   - Renaming a published article's slug automatically writes a `301` rule to `url_redirects` (with automatic chain flattening so `A -> B -> C` collapses to `A -> C` and `B -> C`) and serves real HTTP 301 responses.
6. **Crawlable Public Blog SSR/Prerender & Dynamic XML Sitemaps:**
   - Public `/blog/` and `/blog/:slug/` (plus `/en/blog/` and `/en/blog/:slug/`) are served via Fastify HTML SSR/Prerendering so search crawlers receive 100% populated `<head>` (title, meta, canonical, bidirectional `hreflang`, JSON-LD) and semantic `<article>` HTML inside `#root` on initial HTTP response, plus automatic `/sitemap-articles.xml` regeneration.
7. **Hardened Server-Side Zero-Cost AI Execution:**
   - OpenRouter and Gemini calls verify live zero-cost eligibility (`prompt === 0 && completion === 0 && request === 0`) on the server before execution, enforce `allow_fallbacks: false`, and handle free-model churn or quota exhaustion gracefully.
8. **Soft Deletion (`deletedAt`) & Restoration Default:**
   - All delete and bulk-delete actions default to soft deletion (moving items to Trash / Corbeille with 1-click Restore). Permanent deletion requires explicit confirmation from the Trash view and never deletes shared keywords, media assets, categories, or templates.

---

## 2. Target System Architecture Diagram

```mermaid
flowchart TB
    subgraph AdminPortal["Admin Dashboard (/my-admin-portfolio-dashboard)"]
        Shell["Admin Shell (Full-Height Collapsible Sidebar + Header)"]
        CRM["Track A: Existing CRM Modules\nOverview | Prospects (Soft Delete, Trash & Bulk Purge)\nAudits (Soft Delete, Trash & Bulk Purge) | Analytics"]
        
        subgraph CMSGroup["Track B: NEW ARTICLES & CONTENT Workspace"]
            CMS1["1. Content Overview"]
            CMS2["2. Articles Library (FR/EN + Trash) & 3-Pane Tiptap Editor"]
            CMS3["3. Keyword Research & Cannibalization"]
            CMS4["4. AI Content Studio (Zero-Cost Verified)"]
            CMS5["5. SEO Audits & Rule Engine"]
            CMS6["6. Internal Linking (site_pages + internal_links Graph)"]
            CMS7["7. Media Library (WebP/AVIF + Usage Lock)"]
            CMS8["8. Content & CTA Templates"]
        end

        IDB[("Browser IndexedDB\nyc_cms_recovery_db\n(400ms Async Draft Recovery)")]
        Settings["Enhanced Settings & Security\nArgon2id Password | Session Revocation | Encrypted AI Keys"]
    end

    subgraph PublicSite["Public Bilingual Frontend & Crawlers"]
        Crawler["Googlebot / Social Crawler / Browser\nGET /blog/:slug/ or /en/blog/:slug/\nGET /sitemap-articles.xml"]
    end

    subgraph Edge["Docker Container: portfolio_frontend (Nginx Port 3000)"]
        Nginx["Nginx 1.27 Reverse Proxy\n• /api/v1/* -> Fastify\n• /blog/* & /en/blog/* -> Fastify SSR/Prerender\n• /sitemap-articles.xml -> Fastify XML\n• /uploads/* -> Static Media Volume"]
    end

    subgraph FastifyAPI["Docker Container: portfolio_backend (Fastify 5 Port 4000)"]
        AuthMiddleware["requireAdminAuth Middleware (JWT + tokenVersion)"]
        CRMDeleteRoutes["CRM Soft-Delete, Restore & Bulk-Purge Routes"]
        ArticleRoutes["/api/v1/admin/articles/*\nCRUD + TranslationGroup + Autosave + Revisions + Soft-Delete"]
        RedirectService["301 Redirect Resolver & Chain Flattener\n(url_redirects + Redis Cache)"]
        BlogSSRService["Public Blog SSR & Sitemap Engine\nInjects Hreflang, Canonical, JSON-LD & <article> HTML"]
        KeywordRoutes["/api/v1/admin/keywords/*\nNormalized Vault (country='GLOBAL' default) + Cannibalization"]
        AIRoutes["/api/v1/admin/ai/*\nLive Zero-Cost Validator + 18 Editorial Tasks"]
        SEORoutes["/api/v1/admin/seo-audits/* & /internal-links/*\nDeterministic Scorer + site_pages Graph"]
        MediaRoutes["/api/v1/admin/media/*\nMultipart Upload + Sharp WebP/AVIF"]
    end

    subgraph Storage["Persistence & Object Storage"]
        PG[("PostgreSQL 16\n5 Existing + 20 Core CMS + 4 GSC Prep Tables")]
        RedisCache[("Redis 7\n301 Redirect Map + SSR HTML Cache + Free Model Catalog Cache")]
        MediaVolume[("Persistent Volume /app/uploads\nOriginals + WebP/AVIF Derivatives")]
    end

    CMS2 <--> IDB
    AdminPortal --> Nginx
    Crawler --> Nginx
    Nginx --> FastifyAPI
    FastifyAPI --> AuthMiddleware
    AuthMiddleware --> CRMDeleteRoutes
    AuthMiddleware --> ArticleRoutes
    AuthMiddleware --> KeywordRoutes
    AuthMiddleware --> AIRoutes
    AuthMiddleware --> SEORoutes
    AuthMiddleware --> MediaRoutes
    Nginx --> RedirectService
    RedirectService --> BlogSSRService

    CRMDeleteRoutes --> PG
    ArticleRoutes --> PG
    RedirectService --> PG
    RedirectService --> RedisCache
    BlogSSRService --> PG
    BlogSSRService --> RedisCache
    KeywordRoutes --> PG
    AIRoutes --> PG
    SEORoutes --> PG
    MediaRoutes --> PG
    MediaRoutes --> MediaVolume
```

---

## 3. Public Blog SEO, SSR HTML Delivery & Sitemap Architecture

To ensure published articles rank immediately without requiring a full Vite static rebuild (`npm run build`):

```mermaid
sequenceDiagram
    participant Bot as Googlebot / Browser
    participant Nginx as Nginx (Port 3000)
    participant Fastify as Fastify Blog SSR Handler
    participant Redis as Redis Cache
    participant PG as PostgreSQL (articles + translation_groups + url_redirects)

    Bot->>Nginx: GET /blog/audit-seo-technique-maroc/
    Nginx->>Fastify: Proxy request to Fastify SSR Handler
    Fastify->>Redis: Check `cms:redirect:/blog/audit-seo-technique-maroc/`
    alt Path is in url_redirects (Old Slug)
        Redis-->>Fastify: Target: /blog/guide-audit-seo-maroc-2026/
        Fastify-->>Bot: HTTP 301 Moved Permanently (Location: /blog/guide-audit-seo-maroc-2026/)
    else Active Article Path
        Fastify->>Redis: Check cached SSR HTML `cms:ssr:fr:audit-seo-technique-maroc`
        alt Cache Miss
            Fastify->>PG: Fetch Article + TranslationGroup Sibling (EN) + ArticleSchema + Author
            Fastify->>Fastify: Inject into index.html template:\n1. <title> & <meta description>\n2. <link rel="canonical">\n3. Bidirectional <link rel="alternate" hreflang="fr|en|x-default">\n4. Validated JSON-LD (BlogPosting, BreadcrumbList, FAQPage)\n5. Full semantic <article> HTML inside <div id="root">
            Fastify->>Redis: Cache rendered HTML (invalidated instantly on article update)
        end
        Fastify-->>Bot: HTTP 200 OK (100% Crawlable Semantic HTML + React Hydration Bundle)
    end
```

### Dynamic XML Sitemap Architecture (`/sitemap.xml` & `/sitemap-articles.xml`)
- Nginx proxies `/sitemap-articles.xml` to Fastify (`GET /api/v1/blog/sitemap.xml`).
- Fastify generates standards-compliant XML containing every `PUBLISHED` (`deletedAt IS NULL`) article with `<loc>`, `<lastmod>`, and `<xhtml:link rel="alternate" hreflang="fr|en|x-default" />` attributes linked via `translation_groups`.
- The root `public/sitemap.xml` references both the 62 static commercial silo pages and `/sitemap-articles.xml`.

---

## 4. Governed Codebase, Automated Test Suites & Quality Audit Directory Layout

All implementation files, automated tests (Vitest, React Testing Library, Fastify `inject()`, Isolated PostgreSQL `portfolio_db_test`, and Multi-Browser Playwright POMs), and WEE quality reports are organized deterministically:

- **Backend Source & Tests:** `backend/src/{middleware,utils,services,routes}/` and `backend/tests/{setup,unit,integration}/`
- **Frontend Source & Tests:** `src/pages/admin/{components,cms}/`, `src/pages/{BlogHubPage,BlogArticlePage}.tsx`, `tests/components/`, and `tests/e2e/{fixtures,pages,specs}/`
- **Quality Gate Reports & Coverage Archive:** `docs/06-performance-quality/history/quality-audits/phase-<0.5..6>-test-report.md` and `final-e2e-regression-report.md`.
