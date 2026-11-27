# URL Structure and Localization Specification

**Last verified:** 2026-11-15  
**Authority:** [ORCHESTRATOR.md](../../ORCHESTRATOR.md) · WEE Layer 04 (SEO Engineering)

---

## 1. Bilingual URL Mapping Matrix

The platform maintains complete functional and semantic parity between French and English routes, enforcing strict trailing slashes on all directory routes:

| Feature / Service | French Canonical URL | English Canonical URL | Legacy 301 Redirect Target |
|---|---|---|---|
| **Homepage** | `https://chouraichi-seo.com/` | `https://chouraichi-seo.com/en/` | `https://chouraichi-seo.com/fr/` ──> `/` |
| **SEO Strategy Hub** | `https://chouraichi-seo.com/seo/` | `https://chouraichi-seo.com/en/seo/` | `https://chouraichi-seo.com/fr/seo/` ──> `/seo/` |
| **Local SEO** | `https://chouraichi-seo.com/seo/referencement-local/` | `https://chouraichi-seo.com/en/seo/local-seo/` | `/seo/local-seo/` ──> `/seo/referencement-local/` |
| **Technical SEO** | `https://chouraichi-seo.com/seo/referencement-technique/` | `https://chouraichi-seo.com/en/seo/technical-seo/` | `/seo/technical-seo/` ──> `/seo/referencement-technique/` |
| **SEO Audit** | `https://chouraichi-seo.com/seo/audit-seo/` | `https://chouraichi-seo.com/en/seo/seo-audit/` | `/seo/seo-audit/` ──> `/seo/audit-seo/` |
| **E-commerce SEO** | `https://chouraichi-seo.com/seo/seo-ecommerce/` | `https://chouraichi-seo.com/en/seo/ecommerce-seo/` | `/seo/ecommerce-seo/` ──> `/seo/seo-ecommerce/` |
| **International SEO** | `https://chouraichi-seo.com/seo/seo-international/` | `https://chouraichi-seo.com/en/seo/international-seo/` | `/seo/international-seo/` ──> `/seo/seo-international/` |
| **Keyword Research** | `https://chouraichi-seo.com/seo/recherche-mots-cles-contenu/` | `https://chouraichi-seo.com/en/seo/keyword-research-content/` | `/seo/keyword-research-content/` ──> `/seo/recherche-mots-cles-contenu/` |
| **GEO / AI Search** | `https://chouraichi-seo.com/seo/geo-recherche-ia/` | `https://chouraichi-seo.com/en/seo/geo-ai-search/` | `/seo/geo-ai-search/` ──> `/seo/geo-recherche-ia/` |
| **Morocco Market SEO** | `https://chouraichi-seo.com/seo/seo-maroc/` | `https://chouraichi-seo.com/en/seo/seo-morocco/` | `/en/seo/seo-maroc/` ──> `/en/seo/seo-morocco/` |
| **Consulting Pricing** | `https://chouraichi-seo.com/seo/tarifs-consultant-seo/` | `https://chouraichi-seo.com/en/seo/consulting-pricing/` | `/seo/consulting-pricing/` ──> `/seo/tarifs-consultant-seo/` |
| **Central Pricing** | `https://chouraichi-seo.com/pricing/` | `https://chouraichi-seo.com/en/pricing/` | `/fr/pricing/` ──> `/pricing/` |
| **Booking Page** | `https://chouraichi-seo.com/book-a-call/` | `https://chouraichi-seo.com/en/book-a-call/` | `/fr/book-a-call/` ──> `/book-a-call/` |
| **Blog Hub** | `https://chouraichi-seo.com/blog/` | `https://chouraichi-seo.com/en/blog/` | — |

---

## 2. Localization Standards & Hreflang Implementation

### 2.1 Hreflang Tags Definition
Every bilingual page must output bidirectional hreflang tags in the HTML `<head>`:
```html
<link rel="alternate" hreflang="fr" href="https://chouraichi-seo.com/seo/referencement-technique/" />
<link rel="alternate" hreflang="en" href="https://chouraichi-seo.com/en/seo/technical-seo/" />
<link rel="alternate" hreflang="x-default" href="https://chouraichi-seo.com/seo/referencement-technique/" />
```

### 2.2 Canonicalization Rules
- The French page declares a self-referential canonical to `https://chouraichi-seo.com/seo/referencement-technique/`.
- The English page declares a self-referential canonical to `https://chouraichi-seo.com/en/seo/technical-seo/`.
- Never point the canonical of an English page to the French version (this causes Google to drop localized pages from international indexes).

---

## 3. Formatting & Case Sensitivity
- **All Lowercase:** URLs must be strictly lowercase. Any request containing uppercase characters must be rewritten to lowercase.
- **Hyphen Delimiters:** Use hyphens (`-`) to separate words. Underscores (`_`) or spaces are forbidden in URLs.
- **Trailing Slash Standardization:** All directories enforce trailing slash `/` across server redirects, sitemaps, and canonical tags.
