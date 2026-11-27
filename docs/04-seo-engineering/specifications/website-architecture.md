# Website Architecture Specification (Silos and Topic Clusters)

**Last verified:** 2026-11-15  
**Authority:** [ORCHESTRATOR.md](../../ORCHESTRATOR.md) · WEE Layer 04 (SEO Engineering)

---

## 1. Topical Silo Architecture Diagram

```mermaid
flowchart TD
    subgraph RootLevel ["Domain Root"]
        HomeFR["/ (Homepage FR)"]
        HomeEN["/en/ (Homepage EN)"]
    end

    subgraph SEOSiloFR ["SEO Architecture Silo (French)"]
        SeoHubFR["/seo/ (Mother Hub: Stratégie SEO)"]
        LocalFR["/seo/referencement-local/"]
        TechFR["/seo/referencement-technique/"]
        AuditFR["/seo/audit-seo/"]
        EcomFR["/seo/seo-ecommerce/"]
        IntlFR["/seo/seo-international/"]
        KeyFR["/seo/recherche-mots-cles-contenu/"]
        GeoFR["/seo/geo-recherche-ia/"]
        MarocFR["/seo/seo-maroc/"]
        PriceFR["/seo/tarifs-consultant-seo/"]
    end

    subgraph SEOSiloEN ["SEO Architecture Silo (English)"]
        SeoHubEN["/en/seo/ (Mother Hub: International SEO)"]
        LocalEN["/en/seo/local-seo/"]
        TechEN["/en/seo/technical-seo/"]
        AuditEN["/en/seo/seo-audit/"]
        EcomEN["/en/seo/ecommerce-seo/"]
        IntlEN["/en/seo/international-seo/"]
        KeyEN["/en/seo/keyword-research-content/"]
        GeoEN["/en/seo/geo-ai-search/"]
        MarocEN["/en/seo/seo-morocco/"]
        PriceEN["/en/seo/consulting-pricing/"]
    end

    subgraph ConversionSilo ["Conversion & Transactional Hubs"]
        Pricing["/pricing/ & /en/pricing/"]
        Book["/book-a-call/ & /en/book-a-call/ (noindex)"]
    end

    subgraph LegalSilo ["Compliance & Legal Silo (7 Bilingual Pairs)"]
        Legal["/privacy-policy/, /cookie-policy/, /terms-and-conditions/, etc."]
    end

    HomeFR --> SeoHubFR
    HomeEN --> SeoHubEN
    SeoHubFR --> LocalFR & TechFR & AuditFR & EcomFR & IntlFR & KeyFR & GeoFR & MarocFR & PriceFR
    SeoHubEN --> LocalEN & TechEN & AuditEN & EcomEN & IntlEN & KeyEN & GeoEN & MarocEN & PriceEN
    SeoHubFR & SeoHubEN --> Pricing --> Book
    HomeFR & HomeEN --> Legal
```

---

## 2. URL Depth & Hierarchy Standards

- **Maximum Depth: 2–3 Segments:** To maximize PageRank distribution from root, no service URL exceeds three subdirectory segments (e.g. `/seo/referencement-technique/` or child `/seo/referencement-local/casablanca/`).
- **Topical Isolation:** Internal linking flows vertically within each topic silo (e.g. articles on crawl budget link up to `Technical SEO`, while articles on Google Business Profile link up to `Local SEO`).
- **Orphan Page Prevention:** Every page in the site must be accessible within a maximum of 3 clicks from the homepage.
- **Scaling to 500 Pages:** When child pages scale programmatically under each Mother Page, each Mother Page serves as the hub index distributing link equity to its children while maintaining strict silo isolation.
