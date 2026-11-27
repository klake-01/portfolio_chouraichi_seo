# URL Structure and Localization Specification

**Last verified:** 2026-11-15  
**Authority:** [ORCHESTRATOR.md](../../ORCHESTRATOR.md) · WEE Layer 04 (SEO Engineering)

---

## 1. Bilingual URL Mapping Matrix

The platform maintains complete functional and semantic parity between French and English routes, enforcing strict trailing slashes on all directory routes:

| Feature / Service | French Canonical URL | English Canonical URL | Legacy 301 Redirect Target |
|---|---|---|---|
| **Homepage** | `https://www.yassinechouraichi.com/` | `https://www.yassinechouraichi.com/en/` | `https://www.yassinechouraichi.com/fr/` ──> `/` |
| **SEO Strategy Hub** | `https://www.yassinechouraichi.com/seo/` | `https://www.yassinechouraichi.com/en/seo/` | `https://www.yassinechouraichi.com/fr/seo/` ──> `/seo/` |
| **Local SEO** | `https://www.yassinechouraichi.com/seo/referencement-local/` | `https://www.yassinechouraichi.com/en/seo/local-seo/` | `/seo/local-seo/` ──> `/seo/referencement-local/` |
| **Technical SEO** | `https://www.yassinechouraichi.com/seo/referencement-technique/` | `https://www.yassinechouraichi.com/en/seo/technical-seo/` | `/seo/technical-seo/` ──> `/seo/referencement-technique/` |
| **SEO Audit** | `https://www.yassinechouraichi.com/seo/audit-seo/` | `https://www.yassinechouraichi.com/en/seo/seo-audit/` | `/seo/seo-audit/` ──> `/seo/audit-seo/` |
| **E-commerce SEO** | `https://www.yassinechouraichi.com/seo/seo-ecommerce/` | `https://www.yassinechouraichi.com/en/seo/ecommerce-seo/` | `/seo/ecommerce-seo/` ──> `/seo/seo-ecommerce/` |
| **International SEO** | `https://www.yassinechouraichi.com/seo/seo-international/` | `https://www.yassinechouraichi.com/en/seo/international-seo/` | `/seo/international-seo/` ──> `/seo/seo-international/` |
| **Keyword Research** | `https://www.yassinechouraichi.com/seo/recherche-mots-cles-contenu/` | `https://www.yassinechouraichi.com/en/seo/keyword-research-content/` | `/seo/keyword-research-content/` ──> `/seo/recherche-mots-cles-contenu/` |
| **GEO / AI Search** | `https://www.yassinechouraichi.com/seo/geo-recherche-ia/` | `https://www.yassinechouraichi.com/en/seo/geo-ai-search/` | `/seo/geo-ai-search/` ──> `/seo/geo-recherche-ia/` |
| **Morocco Market SEO** | `https://www.yassinechouraichi.com/seo/seo-maroc/` | `https://www.yassinechouraichi.com/en/seo/seo-morocco/` | `/en/seo/seo-maroc/` ──> `/en/seo/seo-morocco/` |
| **Consulting Pricing** | `https://www.yassinechouraichi.com/seo/tarifs-consultant-seo/` | `https://www.yassinechouraichi.com/en/seo/consulting-pricing/` | `/seo/consulting-pricing/` ──> `/seo/tarifs-consultant-seo/` |
| **Central Pricing** | `https://www.yassinechouraichi.com/pricing/` | `https://www.yassinechouraichi.com/en/pricing/` | `/fr/pricing/` ──> `/pricing/` |
| **Booking Page** | `https://www.yassinechouraichi.com/book-a-call/` | `https://www.yassinechouraichi.com/en/book-a-call/` | `/fr/book-a-call/` ──> `/book-a-call/` |
| **Blog Hub** | `https://www.yassinechouraichi.com/blog/` | `https://www.yassinechouraichi.com/en/blog/` | — |

---

## 2. Localization Standards & Hreflang Implementation

### 2.1 Hreflang Tags Definition
Every bilingual page must output bidirectional hreflang tags in the HTML `<head>`:
```html
<link rel="alternate" hreflang="fr" href="https://www.yassinechouraichi.com/seo/referencement-technique/" />
<link rel="alternate" hreflang="en" href="https://www.yassinechouraichi.com/en/seo/technical-seo/" />
<link rel="alternate" hreflang="x-default" href="https://www.yassinechouraichi.com/seo/referencement-technique/" />
```

### 2.2 Canonicalization Rules
- The French page declares a self-referential canonical to `https://www.yassinechouraichi.com/seo/referencement-technique/`.
- The English page declares a self-referential canonical to `https://www.yassinechouraichi.com/en/seo/technical-seo/`.
- Never point the canonical of an English page to the French version (this causes Google to drop localized pages from international indexes).

---

## 3. Formatting & Case Sensitivity
- **All Lowercase:** URLs must be strictly lowercase. Any request containing uppercase characters must be rewritten to lowercase.
- **Hyphen Delimiters:** Use hyphens (`-`) to separate words. Underscores (`_`) or spaces are forbidden in URLs.
- **Trailing Slash Standardization:** All directories enforce trailing slash `/` across server redirects, sitemaps, and canonical tags.
