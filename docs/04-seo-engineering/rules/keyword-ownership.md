# Keyword Ownership Rules

**Last verified:** 2026-11-14

## 1. The Single Ownership Rule
**One primary keyword cluster maps to exactly one indexable URL.**
Under no circumstances may two separate URLs target the same core commercial or informational search intent. Competing internally for the same keyword divides authority, confuses Googlebot, and degrades SERP rankings.

## 2. Core Keyword Ownership Registry (Current Implementation)

| Primary Target Keyword | Linguistic Market | Canonical Owning URL | Search Intent | Owning Template |
|---|---|---|---|---|
| `consultant SEO Maroc` | FR (Morocco) | `https://www.yassinechouraichi.com/` | Commercial / Brand | `src/App.tsx` (Home FR) |
| `SEO consultant` | EN (Global) | `https://www.yassinechouraichi.com/en/` | Commercial / Brand | `src/App.tsx` (Home EN) |
| `expert SEO Maroc` / `stratégie SEO` | FR (Morocco) | `https://www.yassinechouraichi.com/seo/` | Commercial Hub | `SeoStrategyPage.tsx` |
| `international SEO consulting` | EN (Global) | `https://www.yassinechouraichi.com/en/seo/` | Commercial Hub | `SeoStrategyPage.tsx` |
| `SEO local Maroc` / `Google Business Profile` | FR (Morocco) | `https://www.yassinechouraichi.com/seo/referencement-local` | Commercial / Local | `LocalSeoPage.tsx` |
| `local SEO services` | EN (Global) | `https://www.yassinechouraichi.com/en/seo/local-seo` | Commercial / Local | `LocalSeoPage.tsx` |
| `SEO technique` / `Core Web Vitals Maroc` | FR (Morocco) | `https://www.yassinechouraichi.com/seo/referencement-technique` | Commercial / Tech | `TechnicalSeoPage.tsx` |
| `technical SEO consultant` | EN (Global) | `https://www.yassinechouraichi.com/en/seo/technical-seo` | Commercial / Tech | `TechnicalSeoPage.tsx` |
| `audit SEO Maroc` | FR (Morocco) | `https://www.yassinechouraichi.com/seo/audit-seo` | Commercial / Audit | `SeoAuditPage.tsx` |
| `comprehensive SEO audit` | EN (Global) | `https://www.yassinechouraichi.com/en/seo/seo-audit` | Commercial / Audit | `SeoAuditPage.tsx` |
| `SEO e-commerce Maroc` | FR (Morocco) | `https://www.yassinechouraichi.com/seo/seo-ecommerce` | Commercial / Store | `EcommerceSeoPage.tsx` |
| `ecommerce SEO services` | EN (Global) | `https://www.yassinechouraichi.com/en/seo/ecommerce-seo` | Commercial / Store | `EcommerceSeoPage.tsx` |
| `SEO international` / `hreflang` | FR (Morocco) | `https://www.yassinechouraichi.com/seo/seo-international` | Commercial / Global | `InternationalSeoPage.tsx` |
| `multilingual SEO strategy` | EN (Global) | `https://www.yassinechouraichi.com/en/seo/international-seo` | Commercial / Global | `InternationalSeoPage.tsx` |
| `recherche de mots-clés SEO` / `cocon sémantique` | FR (Morocco) | `https://www.yassinechouraichi.com/seo/recherche-mots-cles-contenu` | Commercial / Content | `KeywordResearchPage.tsx` |
| `search intent keyword research` | EN (Global) | `https://www.yassinechouraichi.com/en/seo/keyword-research-content` | Commercial / Content | `KeywordResearchPage.tsx` |
| `GEO AEO référencement IA` / `Google AI Overviews` | FR (Global) | `https://www.yassinechouraichi.com/seo/geo-recherche-ia` | Commercial / AI | `GeoAiSearchPage.tsx` |
| `generative engine optimization` | EN (Global) | `https://www.yassinechouraichi.com/en/seo/geo-ai-search` | Commercial / AI | `GeoAiSearchPage.tsx` |
| `tarifs SEO Maroc` / `prix référencement` | FR (Morocco) | `https://www.yassinechouraichi.com/seo/tarifs-consultant-seo` | Transactional / Pricing | `ConsultingPricingPage.tsx` |
| `SEO consulting pricing` | EN (Global) | `https://www.yassinechouraichi.com/en/seo/consulting-pricing` | Transactional / Pricing | `ConsultingPricingPage.tsx` |
| `référencement naturel Maroc` | FR (Morocco) | `https://www.yassinechouraichi.com/seo/seo-maroc` | Commercial / Market | `SeoMoroccoPage.tsx` |
| `SEO services Morocco` | EN (MENA) | `https://www.yassinechouraichi.com/en/seo/seo-morocco` | Commercial / Market | `SeoMoroccoPage.tsx` |
| `création de site web Maroc` | FR (Morocco) | `https://www.yassinechouraichi.com/web-development/` | Commercial Hub | `WebDevelopmentPage.tsx` |
| `custom web development services` | EN (Global) | `https://www.yassinechouraichi.com/en/web-development/` | Commercial Hub | `WebDevelopmentPage.tsx` |
| `développement web sur mesure` | FR (Morocco) | `https://www.yassinechouraichi.com/web-development/custom-development/` | Commercial / Custom | `CustomDevelopmentPage.tsx` |
| `bespoke web software development` | EN (Global) | `https://www.yassinechouraichi.com/en/web-development/custom-development/` | Commercial / Custom | `CustomDevelopmentPage.tsx` |
| `création site e-commerce Maroc` | FR (Morocco) | `https://www.yassinechouraichi.com/web-development/ecommerce/` | Commercial / Store | `EcommerceDevPage.tsx` |
| `ecommerce website development` | EN (Global) | `https://www.yassinechouraichi.com/en/web-development/ecommerce/` | Commercial / Store | `EcommerceDevPage.tsx` |
| `développement application web React` | FR (Morocco) | `https://www.yassinechouraichi.com/web-development/web-applications/` | Commercial / SaaS | `WebApplicationsPage.tsx` |
| `React web application development` | EN (Global) | `https://www.yassinechouraichi.com/en/web-development/web-applications/` | Commercial / SaaS | `WebApplicationsPage.tsx` |
| `développement application mobile` | FR (Morocco) | `https://www.yassinechouraichi.com/web-development/mobile-apps/` | Commercial / Mobile | `MobileAppsPage.tsx` |
| `mobile app development services` | EN (Global) | `https://www.yassinechouraichi.com/en/web-development/mobile-apps/` | Commercial / Mobile | `MobileAppsPage.tsx` |
| `développement WordPress sur mesure` | FR (Morocco) | `https://www.yassinechouraichi.com/web-development/wordpress/` | Commercial / CMS | `WordpressDevPage.tsx` |
| `custom WordPress development` | EN (Global) | `https://www.yassinechouraichi.com/en/web-development/wordpress/` | Commercial / CMS | `WordpressDevPage.tsx` |
| `conception UX UI design` | FR (Morocco) | `https://www.yassinechouraichi.com/web-development/ux-ui-design/` | Commercial / Design | `UxUiDesignPage.tsx` |
| `UX UI design services` | EN (Global) | `https://www.yassinechouraichi.com/en/web-development/ux-ui-design/` | Commercial / Design | `UxUiDesignPage.tsx` |
| `maintenance site web et performance` | FR (Morocco) | `https://www.yassinechouraichi.com/web-development/maintenance-performance/` | Commercial / Retainer | `MaintenancePerformancePage.tsx` |
| `website maintenance and optimization` | EN (Global) | `https://www.yassinechouraichi.com/en/web-development/maintenance-performance/` | Commercial / Retainer | `MaintenancePerformancePage.tsx` |
| `refonte de site web SEO` | FR (Morocco) | `https://www.yassinechouraichi.com/web-development/website-redesign/` | Commercial / Migration | `WebsiteRedesignPage.tsx` |
| `SEO website redesign services` | EN (Global) | `https://www.yassinechouraichi.com/en/web-development/website-redesign/` | Commercial / Migration | `WebsiteRedesignPage.tsx` |
| `tarif création site web Maroc` | FR (Morocco) | `https://www.yassinechouraichi.com/web-development/pricing/` | Transactional / Pricing | `DevPricingPage.tsx` |
| `web development cost estimate` | EN (Global) | `https://www.yassinechouraichi.com/en/web-development/pricing/` | Transactional / Pricing | `DevPricingPage.tsx` |

## 3. Ownership Collision Resolution Protocol
When a new article or landing page is drafted:
1. Grep the proposed primary keyword against `inventory/inventory.json`.
2. If an existing URL already owns the keyword:
   - **Do NOT create the page.**
   - Either expand the existing owner URL with the new content, or pivot the new article toward an informational sub-topic (e.g. an in-depth case study or tutorial) that contextually links back to the commercial mother page.
