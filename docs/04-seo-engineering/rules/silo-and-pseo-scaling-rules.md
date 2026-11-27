# Silo Architecture & Programmatic SEO (pSEO) Scaling Rules

**Last verified:** 2026-11-15  
**Authority:** [ORCHESTRATOR.md](../../ORCHESTRATOR.md) · WEE Layer 04 (SEO Engineering)

---

## 1. Context & Scaling Objective

As the platform scales from 42 pages to 500+ pages (spanning programmatic local landing pages, niche industry guides, e-commerce platform comparisons, and comprehensive case studies), this governance framework guarantees that Google Search Console (GSC) indexation, crawl efficiency, and topical authority remain uncompromised.

---

## 2. Strict Architectural Hierarchy (Mother ↔ Silo ↔ Child)

```mermaid
flowchart TD
    subgraph Level0["Level 0: Domain Roots"]
        RootFR["https://www.yassinechouraichi.com/"]
        RootEN["https://www.yassinechouraichi.com/en/"]
    end

    subgraph Level1["Level 1: Mother Service Hubs"]
        HubFR["/seo/"]
        HubEN["/en/seo/"]
    end

    subgraph Level2["Level 2: Mother Specialized Service Pages (10 Pillars)"]
        M_Local["/seo/referencement-local/"]
        M_Tech["/seo/referencement-technique/"]
        M_Ecom["/seo/seo-ecommerce/"]
        M_Audit["/seo/audit-seo/"]
    end

    subgraph Level3["Level 3: Programmatic & Supporting Child Pages (Scaling to 500+)"]
        C_Local_Casa["/seo/referencement-local/casablanca/"]
        C_Local_Rabat["/seo/referencement-local/rabat/"]
        C_Tech_CWV["/seo/referencement-technique/core-web-vitals/"]
        C_Ecom_Shopify["/seo/seo-ecommerce/shopify/"]
    end

    RootFR --> HubFR --> M_Local & M_Tech & M_Ecom & M_Audit
    M_Local --> C_Local_Casa & C_Local_Rabat
    M_Tech --> C_Tech_CWV
    M_Ecom --> C_Ecom_Shopify
```

### URL Naming Conventions:
1. **Clean Directory Depth:** Max URL depth is 3 levels (`/seo/<mother-slug>/<child-slug>/`).
2. **Trailing Slashes:** Strictly enforced on all directory levels.
3. **No Language Prefix on French:** Never prefix French child pages with `/fr/`. French paths live at root (`/seo/...`), English paths live under `/en/seo/...`.

---

## 3. The 7 Golden Rules for New Page Development (Mother & Child)

Every newly developed Mother, Silo, or Supporting page must pass this automated checklist before deployment:

| Rule # | Requirement | Implementation Target | Automated CI Validation |
|---|---|---|---|
| **Rule 1** | **Title Length Gate** | Strictly **50 to 60 characters**. Brand suffix at the end. | `python scratch/audit_metadata_lengths.py` |
| **Rule 2** | **Description Length Gate** | Strictly **120 to 155 characters**. Must contain target keyword + CTA. | `python scratch/audit_metadata_lengths.py` |
| **Rule 3** | **Single H1 Keyword Injection** | Exactly one `<h1>`. Must contain primary target search keyword. | `python scratch/run_seo_audit.py` |
| **Rule 4** | **Bilingual Parity & Hreflang** | Bidirectional reciprocal hreflang + `x-default`. Never asymmetry. | `python scratch/check_hreflang_tags.py` |
| **Rule 5** | **Self-Referential Canonical** | Exact HTTPS URL matching canonical URL in inventory. | `python scratch/run_seo_audit.py` |
| **Rule 6** | **Static HTML Prerender** | Content, H1, Breadcrumbs, and JSON-LD present in initial HTML. | `check_html_seo.py` |
| **Rule 7** | **Silo Link Purity** | Upward link to parent Mother Page; 3–5 sibling links; 0 cross-silo leaks. | `internal_linking_audit.py` |

---

## 4. Programmatic SEO (pSEO) Data & Quality Governance

When deploying pages via automated data sources or datasets (e.g. 50 Moroccan cities, 30 CMS platforms):

### 4.1 Minimum Unique Content Threshold
- Programmatic pages that simply swap city or tool names while keeping 90% identical boilerplate text will be flagged by Google for **"Thin content with little or no added value"**.
- Every programmatic page must incorporate:
  - At least **400 words of unique, localized, or data-driven content** (e.g. local market search volumes, specific local competition benchmarks, platform-specific code snippets).
  - Unique localized FAQs with valid `FAQPage` schema.
  - Unique case study reference or localized testimonial snippet.

### 4.2 Automated Inventory Synchronization
- No page may be generated programmatically without being registered in `inventory.json`.
- When generating programmatic pages, the build script must update both `inventory.json` and rebuild `website-inventory.xlsx`.

---

## 5. Technical Scalability at 500+ Pages

### 5.1 Client Router Architecture
- Current React router uses static definitions in `routeParser.ts`.
- At 500 pages, static arrays bloat bundle size. Routes must be organized into parametric route patterns:
  ```typescript
  // Parametric Silo Route Matching
  path: '/seo/:siloSlug/:childSlug/'
  component: React.lazy(() => import('@/pages/SiloChildPage'))
  ```
- This ensures code-splitting is preserved and client chunk sizes remain under 50kB.

### 5.2 Sitemap Index & Partitioning
- Generate a root `sitemap_index.xml` referencing chunked sitemaps:
  - `sitemap-core.xml`
  - `sitemap-local-seo.xml`
  - `sitemap-ecommerce-seo.xml`
  - `sitemap-technical-seo.xml`
- Each sub-sitemap is capped at 1,000 URLs to optimize Googlebot crawl scheduling.

### 5.3 O(1) Nginx Redirect Engine
- Replace sequential `rewrite` lines with an Nginx `map $uri $redirect_target` block to ensure zero CPU overhead even with thousands of URL redirect mappings.
