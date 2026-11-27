# File Responsibility Map

**Last verified:** 2026-11-14

## 1. Core Application Files

| File | Purpose | Key Exports | Used By | Owner Layer | Notes |
|---|---|---|---|---|---|
| `src/main.tsx` | React 19 application mount point | None (root execution) | `index.html:146` | Layer 02 | Renders `<App />` into `#root` |
| `src/App.tsx` | Central client router, metadata dispatcher & layout | `App` (default) | `src/main.tsx:2` | Layer 02 | Contains 1590 lines; handles routing, SEO tags, JSON-LD schemas |
| `src/index.css` | Global styling, Tailwind v4 directives & animations | CSS custom properties | `src/main.tsx:3` | Layer 05 | Defines `--brand-green`, keyframes, `.cv-auto` |
| `index.html` | Baseline HTML template, preloads, fonts & noscript | HTML document | Vite server/build | Layer 04 / 06 | Preloads critical LCP laptop image; contains noscript fallback |
| `vite.config.ts` | Vite bundler config, manual chunking & plugins | Config object (default) | Vite CLI | Layer 02 / 06 | Configures chunk splitting for react, motion, lucide |
| `scripts/seoPlugin.ts` | Build-time prerender plugin generating static HTML routes | `seoPrerenderPlugin` | `vite.config.ts:5` | Layer 04 | 2256 lines; writes static HTML for all bilingual routes |

## 2. Shared Data Models

| File | Purpose | Key Exports | Used By | Owner Layer | Notes |
|---|---|---|---|---|---|
| `src/data/portfolioData.ts` | Master multilingual text dictionary | `CONTENT`, `Language`, `Project`, `Metric` | `src/App.tsx`, `Hero.tsx`, `Navbar.tsx`, pages | Layer 03 / 04 | 74KB+ bilingual dictionary for French and English copy |
| `src/data/pricingConfig.ts` | Structured pricing tiers, scopes, deliverables & add-ons | `PRICING_PLANS`, `PricingTier` | `PricingPage.tsx`, `ConsultingPricingPage.tsx` | Layer 03 / 04 | Full pricing tables with deliverable breakdowns |
| `src/data/bookingConfig.ts` | Consultation formats, booking rules & availability options | `BOOKING_CONFIG`, `BookingFormat` | `BookCallPage.tsx` | Layer 03 / 04 | Authoritative source for call scheduling rules |

## 3. Services and Governance

| File | Purpose | Key Exports | Used By | Owner Layer | Notes |
|---|---|---|---|---|---|
| `src/services/consentManager.ts` | Privacy consent lifecycle & Google Consent Mode v2 | `initGoogleConsentModeDefaults`, `getStoredConsent`, `saveConsent` | `src/App.tsx:107`, `CookieConsentBanner.tsx` | Layer 03 | Implements GDPR, CNDP, CCPA, UAE compliance & GPC detection |
| `src/components/compliance/CookieConsentBanner.tsx` | Non-intrusive cookie banner with 3-action choice | `CookieConsentBanner` | `src/App.tsx:105` | Layer 05 | Complies with equal-prominence refusal requirements |
| `src/components/compliance/CookiePreferencesModal.tsx` | Granular modal to toggle cookie categories | `CookiePreferencesModal` | `src/App.tsx:106` | Layer 05 | Category switches: necessary, functional, analytics, marketing |
| `src/components/compliance/LegalLayout.tsx` | Standard layout wrapper for legal pages | `LegalLayout` | `src/pages/legal/*.tsx` | Layer 05 | Shared legal header, TOC, breadcrumbs and disclaimer |

## 4. Key UI Components & Visuals

| File | Purpose | Key Exports | Used By | Owner Layer | Notes |
|---|---|---|---|---|---|
| `src/components/ui/Button.tsx` | Design system button primitive with glow/shimmer | `Button`, `ButtonVariant` | Throughout `src/components` & `src/pages` | Layer 05 | WCAG AAA compliant, fine-tuned pointer glow, directional icons |
| `src/components/Navbar.tsx` | Responsive header with desktop/mobile navigation | `Navbar` | `src/App.tsx:7` | Layer 05 | Language switch (`fr`/`en`), quick audit trigger, service menu |
| `src/components/Footer.tsx` | Site footer with navigation, credits & cookie trigger | `Footer` | `src/App.tsx:12` | Layer 05 | Contains persistent cookie preference button |
| `src/components/QuickAuditModal.tsx` | Interactive modal allowing users to request an audit | `QuickAuditModal` | `src/App.tsx:40` | Layer 05 | Form modal with URL and contact input fields |
| `src/components/LaptopVisual.tsx` | Interactive 3D/vector styled laptop showcasing GSC | `LaptopVisual` | `src/components/Hero.tsx` | Layer 05 | Visual anchor for homepage hero |
| `src/components/*HeroVisual.tsx` | Dedicated hero visual vector components for services | Various visual components | Individual service pages | Layer 05 | Custom abstract blob and dashboard graphics |

## 5. Primary Page Templates

| File | Route Path (FR / EN) | Key Exports | Owner Layer |
|---|---|---|---|
| `src/pages/SeoStrategyPage.tsx` | `/seo/` / `/en/seo/` | `SeoStrategyPage` | Layer 04 |
| `src/pages/LocalSeoPage.tsx` | `/seo/referencement-local` / `/en/seo/local-seo` | `LocalSeoPage` | Layer 04 |
| `src/pages/TechnicalSeoPage.tsx` | `/seo/referencement-technique` / `/en/seo/technical-seo` | `TechnicalSeoPage` | Layer 04 |
| `src/pages/SeoAuditPage.tsx` | `/seo/audit-seo` / `/en/seo/seo-audit` | `SeoAuditPage` | Layer 04 |
| `src/pages/EcommerceSeoPage.tsx` | `/seo/seo-ecommerce` / `/en/seo/ecommerce-seo` | `EcommerceSeoPage` | Layer 04 |
| `src/pages/InternationalSeoPage.tsx` | `/seo/seo-international` / `/en/seo/international-seo` | `InternationalSeoPage` | Layer 04 |
| `src/pages/KeywordResearchPage.tsx` | `/seo/recherche-mots-cles-contenu` / `/en/seo/keyword-research-content` | `KeywordResearchPage` | Layer 04 |
| `src/pages/GeoAiSearchPage.tsx` | `/seo/geo-recherche-ia` / `/en/seo/geo-ai-search` | `GeoAiSearchPage` | Layer 04 |
| `src/pages/SeoMoroccoPage.tsx` | `/seo/seo-maroc` / `/en/seo/seo-morocco` | `SeoMoroccoPage` | Layer 04 |
| `src/pages/ConsultingPricingPage.tsx` | `/seo/tarifs-consultant-seo` / `/en/seo/consulting-pricing` | `ConsultingPricingPage` | Layer 04 |
| `src/pages/PricingPage.tsx` | `/pricing` / `/en/pricing` | `PricingPage` | Layer 04 |
| `src/pages/BookCallPage.tsx` | `/book-a-call` / `/en/book-a-call` | `BookCallPage` | Layer 04 |
| `src/pages/legal/PrivacyPolicyPage.tsx` | `/privacy-policy` / `/en/privacy-policy` | `PrivacyPolicyPage` | Layer 04 |
| `src/pages/legal/CookiePolicyPage.tsx` | `/cookie-policy` / `/en/cookie-policy` | `CookiePolicyPage` | Layer 04 |
| `src/pages/legal/TermsPage.tsx` | `/terms-and-conditions` / `/en/terms-and-conditions` | `TermsPage` | Layer 04 |
| `src/pages/legal/LegalNoticePage.tsx` | `/legal-notice` / `/en/legal-notice` | `LegalNoticePage` | Layer 04 |
| `src/pages/legal/AccessibilityPage.tsx` | `/accessibility` / `/en/accessibility` | `AccessibilityPage` | Layer 04 |
| `src/pages/legal/PrivacyRequestsPage.tsx` | `/privacy-requests` / `/en/privacy-requests` | `PrivacyRequestsPage` | Layer 04 |
| `src/pages/legal/DisclaimerPage.tsx` | `/disclaimer` / `/en/disclaimer` | `DisclaimerPage` | Layer 04 |
| `src/pages/NotFoundPage.tsx` | `*` (404 Fallback) | `NotFoundPage` | Layer 02 |
