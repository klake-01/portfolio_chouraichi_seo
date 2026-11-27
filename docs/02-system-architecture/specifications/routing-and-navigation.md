# Routing and Navigation Specification (Authoritative Route Registry)

**Last verified:** 2026-11-14

## 1. Authoritative Route Registry Table

| Route (FR / Canonical) | Route (EN Alternate) | Component File | Route Type | Rendering | Data Source | Auth | Indexable | Owner Spec |
|---|---|---|---|---|---|---|---|---|
| `/` | `/en/` | Homepage (`src/App.tsx`) | Hub | SSG + CSR | `portfolioData.ts` | No | Yes | Layer 04 |
| `/seo/` | `/en/seo/` | `src/pages/SeoStrategyPage.tsx` | Hub | SSG + CSR | `portfolioData.ts` | No | Yes | Layer 04 |
| `/seo/referencement-local` | `/en/seo/local-seo` | `src/pages/LocalSeoPage.tsx` | Service | SSG + CSR | `portfolioData.ts` | No | Yes | Layer 04 |
| `/seo/referencement-technique` | `/en/seo/technical-seo` | `src/pages/TechnicalSeoPage.tsx` | Service | SSG + CSR | `portfolioData.ts` | No | Yes | Layer 04 |
| `/seo/audit-seo` | `/en/seo/seo-audit` | `src/pages/SeoAuditPage.tsx` | Service | SSG + CSR | `portfolioData.ts` | No | Yes | Layer 04 |
| `/seo/seo-ecommerce` | `/en/seo/ecommerce-seo` | `src/pages/EcommerceSeoPage.tsx` | Service | SSG + CSR | `portfolioData.ts` | No | Yes | Layer 04 |
| `/seo/seo-international` | `/en/seo/international-seo` | `src/pages/InternationalSeoPage.tsx` | Service | SSG + CSR | `portfolioData.ts` | No | Yes | Layer 04 |
| `/seo/recherche-mots-cles-contenu` | `/en/seo/keyword-research-content` | `src/pages/KeywordResearchPage.tsx` | Service | SSG + CSR | `portfolioData.ts` | No | Yes | Layer 04 |
| `/seo/geo-recherche-ia` | `/en/seo/geo-ai-search` | `src/pages/GeoAiSearchPage.tsx` | Service | SSG + CSR | `portfolioData.ts` | No | Yes | Layer 04 |
| `/seo/seo-maroc` | `/en/seo/seo-morocco` | `src/pages/SeoMoroccoPage.tsx` | Service | SSG + CSR | `portfolioData.ts` | No | Yes | Layer 04 |
| `/seo/tarifs-consultant-seo` | `/en/seo/consulting-pricing` | `src/pages/ConsultingPricingPage.tsx` | Pricing | SSG + CSR | `pricingConfig.ts` | No | Yes | Layer 04 |
| `/pricing` | `/en/pricing` | `src/pages/PricingPage.tsx` | Pricing | SSG + CSR | `pricingConfig.ts` | No | Yes | Layer 04 |
| `/book-a-call` | `/en/book-a-call` | `src/pages/BookCallPage.tsx` | Conversion | SSG + CSR | `bookingConfig.ts` | No | No (Noindex) | Layer 04 |
| `/blog` | `/en/blog` | Blog Hub (Prerendered) | Content | SSG + CSR | Static | No | Yes | Layer 04 |
| `/privacy-policy` | `/en/privacy-policy` | `src/pages/legal/PrivacyPolicyPage.tsx` | Legal | SSG + CSR | Static | No | Yes | Layer 04 |
| `/cookie-policy` | `/en/cookie-policy` | `src/pages/legal/CookiePolicyPage.tsx` | Legal | SSG + CSR | Static | No | Yes | Layer 04 |
| `/terms-and-conditions` | `/en/terms-and-conditions` | `src/pages/legal/TermsPage.tsx` | Legal | SSG + CSR | Static | No | Yes | Layer 04 |
| `/legal-notice` | `/en/legal-notice` | `src/pages/legal/LegalNoticePage.tsx` | Legal | SSG + CSR | Static | No | Yes | Layer 04 |
| `/accessibility` | `/en/accessibility` | `src/pages/legal/AccessibilityPage.tsx` | Legal | SSG + CSR | Static | No | Yes | Layer 04 |
| `/privacy-requests` | `/en/privacy-requests` | `src/pages/legal/PrivacyRequestsPage.tsx` | Legal | SSG + CSR | Static | No | No (Noindex) | Layer 04 |
| `/disclaimer` | `/en/disclaimer` | `src/pages/legal/DisclaimerPage.tsx` | Legal | SSG + CSR | Static | No | Yes | Layer 04 |
| `*` (404 Fallback) | `*` (404 Fallback) | `src/pages/NotFoundPage.tsx` | Error | SSG + CSR | Static | No | No (404) | Layer 02 |

## 2. Navigation Architecture & Source Files
- **Header & Navbar:** `src/components/Navbar.tsx` controls top-level links, services dropdown menu, quick audit CTA, and bilingual toggle (`fr` ↔ `en`).
- **Footer Navigation:** `src/components/Footer.tsx` categorizes links by Services, Pricing, Company, Legal, and houses the persistent Cookie Settings trigger.
- **Language Switch Mechanism:**
  - Clicking `FR` or `EN` updates `localStorage.setItem('yc_lang_choice', lang)` and switches the route prefix (`/` ↔ `/en/`, `/seo/seo-audit` ↔ `/en/seo/seo-audit`).
  - Hreflang headers ensure search engines navigate directly to the correct linguistic variant.

## 3. Procedure for Adding a New Route
When adding any new page or service to the portfolio:
1. Create `src/pages/[Name]Page.tsx` with lazy-loading export.
2. Add the route string to `type RouteType` in `src/App.tsx`.
3. Add the route match inside `parseRoute()` in `src/App.tsx`.
4. Register the page metadata and static HTML generation inside `scripts/seoPlugin.ts` (defining `title`, `description`, `canonical`, and `jsonLd`).
5. Add `<url>` entries with bidirectional `xhtml:link` hreflang tags to `public/sitemap.xml`.
6. Add the route to this authoritative table and run `validate_docs.py`.
