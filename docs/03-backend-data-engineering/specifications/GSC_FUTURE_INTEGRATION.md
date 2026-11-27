# GOOGLE SEARCH CONSOLE (GSC) FUTURE INTEGRATION ARCHITECTURE

**Date:** 2026-11-18 (Revised v2.0 — Final Architecture Corrections)  
**Layer:** L03 — Backend & Data Engineering / L04 — SEO Engineering  
**Implementation Phase:** Strictly Modular & Dormant in Initial CMS Phases (Schema & Interfaces Prepared)  
**Status:** PROPOSED (Awaiting Approval)

---

## 1. Strict Modular Isolation Principle

In accordance with Requirement #9 of the Final Architecture Corrections:
- **Do not implement live Google OAuth or Search Analytics API polling during the initial CMS phases (Phases 1–6).**
- **Do prepare the 4 isolated database tables (`gsc_connections`, `gsc_properties`, `gsc_performance`, `gsc_sync_logs`) and the `GscServiceAdapter` interface** so that future activation requires zero schema alterations to `articles`, `site_pages`, or `keywords`.

---

## 2. Canonical Mapping via `site_pages` (Not Conflated with `keywords`)

```mermaid
flowchart LR
    subgraph CoreCMS["Core Editorial, Inventory & Keyword Domain"]
        Article["Article Record (articles)\nid: UUID | translationGroupId: UUID\nlanguage: 'fr' | 'en'"]
        SitePage["Website Inventory (site_pages)\nid: UUID | articleId: UUID?\ncanonicalUrl: https://www.yassinechouraichi.com/blog/audit-seo-maroc/"]
        Keyword["Planned Keyword (keywords)\nnormalizedKeyword: audit seo maroc\ncountry: 'MA' (Non-Nullable)"]
        Article -->|1:1 Sync on Publish| SitePage
        Article -->|article_keywords| Keyword
    end

    subgraph GSCDomain["Isolated Dormant GSC Domain"]
        GSCProp["GscProperty (gsc_properties)\nsc-domain:www.yassinechouraichi.com"]
        GSCPerf["GscPerformance (gsc_performance)\nsitePageId: UUID? -> site_pages.id\ncanonicalUrl: https://www.yassinechouraichi.com/blog/audit-seo-maroc/\nqueryText: 'prix audit technique site web casablanca'\nimpressions: 1,420 | clicks: 84 | ctr: 5.91% | pos: 3.4"]
        GSCProp --> GSCPerf
    end

    SitePage <-->|Normalized Canonical URL Join| GSCPerf
    GSCPerf -.->|Future 1-Click 'Promote Query to Keyword Vault'| Keyword
```

### Key Architectural Boundaries
1. **`site_pages` as the Universal URL Bridge:** Because `site_pages` holds every indexable page on the site (both the 62 static commercial silos and all published CMS articles), `gsc_performance.sitePageId` references `site_pages.id` (`onDelete: SetNull`). This allows future GSC performance tracking across **both** blog articles and commercial service pages!
2. **Search Queries vs. Planned Keywords:** A GSC `queryText` is raw user search telemetry stored in `gsc_performance`. It is never auto-inserted into `keywords` without explicit administrator promotion.
3. **Graceful Dormant UI State:** Until GSC is connected in a future phase, **Score C (Performance Organique)** displays a clean, unobtrusive `Non connecté (Prêt pour Google Search Console)` badge without affecting Score A or Score B.
