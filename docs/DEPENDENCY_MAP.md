# Dependency Map — Yassine Chouraichi Portfolio

## Layer dependencies (universal)
```
01 Codebase ──► 02 Architecture ──► 03 Backend & Data
      │                │                    │
      │                ├──────► 04 SEO ◄────┤ (dynamic routes need data)
      │                └──────► 05 Design ──┤
      └────────────────────────► 06 Quality ◄┘ (validates all)
```
| Layer | Reads from | Feeds |
|---|---|---|
| 01 | repository | all |
| 02 | 01 | 03, 04, 05, 06 |
| 03 | 01, 02 | 04 (data-driven pages), 05 (forms/states), 06 |
| 04 | 01, 02, 03 | 05 (page patterns), 06 (SEO tests) |
| 05 | 01, 02, 04 | 06 (visual/a11y tests) |
| 06 | all | orchestrator gates |

## Project dependencies (written by each layer)
Canonical pattern → implementation → consumers → validation.

<!-- WEE:L01:DEPS:START -->
### Layer 01 — Dependency Mapping

- **Shared State & Copy:**
  - Pattern: Multilingual in-memory data store
  - Implementation: `src/data/portfolioData.ts`, `src/data/pricingConfig.ts`, `src/data/bookingConfig.ts`
  - Consumers: `src/App.tsx`, `src/components/Navbar.tsx`, `src/components/Hero.tsx`, all service and legal pages in `src/pages/`.
- **Button Design Primitive:**
  - Pattern: High-conversion interactive button with glow/shimmer
  - Implementation: `src/components/ui/Button.tsx`
  - Consumers: `src/components/Hero.tsx`, `src/components/Navbar.tsx`, `src/components/CtaSection.tsx`, `src/components/QuickAuditModal.tsx`, service pages.
- **Privacy & Consent System:**
  - Pattern: Consent lifecycle with GPC auto-opt-out and Google Consent Mode v2
  - Implementation: `src/services/consentManager.ts`
  - Consumers: `src/App.tsx:107`, `src/components/compliance/CookieConsentBanner.tsx`, `src/components/compliance/CookiePreferencesModal.tsx`, `src/components/Footer.tsx`.
- **Build-Time Prerendering:**
  - Pattern: Vite plugin HTML & schema compiler
  - Implementation: `scripts/seoPlugin.ts`
  - Consumers: `vite.config.ts:5`, production output in `dist/`.
<!-- WEE:L01:DEPS:END -->

<!-- WEE:L02:DEPS:START -->
### Layer 02 — Dependency & Component Mapping

- **Canonical Shared Components & Consumers:**
  - `Button` (`src/components/ui/Button.tsx`) ──> Used across `Hero.tsx`, `Navbar.tsx`, `CtaSection.tsx`, `QuickAuditModal.tsx`, and all service pages.
  - `Navbar` (`src/components/Navbar.tsx`) ──> Mounted at root `src/App.tsx`; navigates across all 22 routes.
  - `Footer` (`src/components/Footer.tsx`) ──> Mounted at root `src/App.tsx`; houses persistent cookie settings trigger.
  - `LegalLayout` (`src/components/compliance/LegalLayout.tsx`) ──> Wraps all 7 legal pages in `src/pages/legal/`.
  - `ConsentManager` (`src/services/consentManager.ts`) ──> Controls `CookieConsentBanner.tsx` and Google Consent Mode v2.
- **Allowed Module Import Direction:**
  - `src/index.css` (Tokens) ──> Imported by `src/main.tsx`
  - `src/data/` (Models) ──> Imported by `src/pages/`, `src/components/*Section.tsx`, `src/App.tsx`
  - `src/services/` (Services) ──> Imported by `src/App.tsx`, `src/components/compliance/`
  - `src/components/ui/` (Primitives) ──> Imported by `src/components/`, `src/pages/`
  - `src/components/` (Organisms/Visuals) ──> Imported by `src/pages/`, `src/App.tsx`
  - `src/pages/` (Views) ──> Lazy-imported exclusively by `src/App.tsx`
<!-- WEE:L02:DEPS:END -->

<!-- WEE:L03:DEPS:START -->
### Layer 03 — Data & Backend Dependencies

- **Data Models ──> Consumer UI Routes & Forms:**
  - `client_leads` entity ◄── Consumed by `ContactSection.tsx` (`POST /api/v1/client-leads`)
  - `audit_requests` entity ◄── Consumed by `QuickAuditModal.tsx` (`POST /api/v1/quick-audits`)
  - `bookings` entity ◄── Consumed by `BookCallPage.tsx` (`POST /api/v1/bookings`)
  - `privacy_requests` entity ◄── Consumed by `PrivacyRequestsPage.tsx` (`POST /api/v1/privacy-requests`)
  - `articles` & `article_translations` entities ◄── Consumed by `/blog` & dynamic article pages
- **Backend & Storage ──> Infrastructure Dependencies:**
  - Fastify API Service ──> Depends on PostgreSQL (Port 5432) & Redis (Port 6379)
  - Nginx Reverse Proxy ──> Routes `/api/v1/*` to Fastify container; serves static `dist/` for all other paths
  - Transactional Email (Resend) ──> Invoked by `client_leads` and `bookings` services upon mutation.
<!-- WEE:L03:DEPS:END -->

<!-- WEE:L04:DEPS:START -->
### Layer 04 — SEO Architecture & Linking Dependencies

- **Mother Hub Pages ──> Child Service Routes:**
  - `/seo/` (FR) ──> Links down to `/seo/referencement-local`, `/seo/referencement-technique`, `/seo/audit-seo`, `/seo/seo-ecommerce`, `/seo/seo-international`, `/seo/recherche-mots-cles-contenu`, `/seo/geo-recherche-ia`, `/seo/seo-maroc`, `/seo/tarifs-consultant-seo`.
  - `/en/seo/` (EN) ──> Links down to corresponding 9 English localized service routes.
- **Service Pages ──> Conversion Hubs:**
  - Specialized service pages ──> Contextual CTA links to `/pricing` and `/book-a-call`.
- **Sitemap & Prerender ──> Route Dependencies:**
  - `scripts/seoPlugin.ts` ──> Compiles static HTML for all 42 inventory routes into `dist/`.
  - `public/sitemap.xml` ──> Indexes all 40 indexable routes.
<!-- WEE:L04:DEPS:END -->

<!-- WEE:L05:DEPS:START -->
- **Inbound Dependencies:**
  - Layer 01 (`docs/01-codebase-intelligence`): Base technology stack, Tailwind v4 engine, project folder conventions.
  - Layer 02 (`docs/02-system-architecture`): React 19 component boundary rules, layout architecture, routing.
  - Layer 04 (`docs/04-seo-engineering`): Metadata schemas, URL structures, topic silo architecture, FAQ schema bindings.
- **Outbound Dependencies:**
  - Layer 06 (`docs/06-performance-quality`): Design system provides zero-CLS font strategy, lightweight CSS animations, and visual regression targets for Playwright.
  - Runtime UI: All future route implementations depend on tokens in `src/index.css` and primitives in `src/components/ui/`.
<!-- WEE:L05:DEPS:END -->

<!-- WEE:L06:DEPS:START -->
- **Inbound Dependencies:**
  - Validates all preceding layers: L01 (codebase & deps), L02 (architecture & SSR), L03 (API latency & caching), L04 (42 prerendered routes & inventory), L05 (tokens, zero-CLS containers & motion rules).
- **Outbound Dependencies:**
  - Root Orchestrator: Layer 06 provides the mandatory test matrix, performance budgets, and release checklist executed before any future change is merged or deployed.
  - CI/CD Pipeline: Governs automated linting, build verification, and Playwright smoke testing.
<!-- WEE:L06:DEPS:END -->
