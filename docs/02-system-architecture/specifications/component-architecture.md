# Component Architecture

**Last verified:** 2026-11-14

## 1. Component Hierarchy & Classification

Components in the codebase are classified into a 5-tier atomic hierarchy:

```
Tier 1: Primitives (Atoms)        ──> src/components/ui/ (Button.tsx)
Tier 2: Visual Elements           ──> src/components/*Visual.tsx (LaptopVisual, SeoHeroVisual)
Tier 3: Fold Sections (Organisms) ──> src/components/*Section.tsx (Hero, ServicesSection, CtaSection)
Tier 4: Layout Shells             ──> src/components/Navbar.tsx, Footer.tsx, LegalLayout.tsx
Tier 5: Page Templates (Views)    ──> src/pages/*.tsx, src/pages/legal/*.tsx
```

## 2. Registry of Canonical Shared Components

| Component | Level | Path | Client/Server | Props Contract | Data Ownership | Consumers | Layer Owner |
|---|---|---|---|---|---|---|---|
| `Button` | Primitive (Tier 1) | `src/components/ui/Button.tsx` | Client | `ButtonProps` (variant, size, icon, glow, href) | Stateless / Pure presentation | All sections and pages | Layer 05 |
| `BrandLogo` | Primitive (Tier 1) | `src/components/BrandLogo.tsx` | Client | None | Internal brand SVG | `Navbar.tsx`, `Footer.tsx` | Layer 05 |
| `PageLoader` | Primitive (Tier 1) | `src/components/PageLoader.tsx` | Client | None | Pure visual spinner | `App.tsx` (Suspense fallback) | Layer 05 |
| `LaptopVisual` | Visual (Tier 2) | `src/components/LaptopVisual.tsx` | Client | None | Internal SVG/CSS keyframes | `Hero.tsx` | Layer 05 |
| `*HeroVisual` | Visual (Tier 2) | `src/components/*HeroVisual.tsx` | Client | None | Vector illustrations & mockups | Corresponding service pages | Layer 05 |
| `Navbar` | Layout (Tier 4) | `src/components/Navbar.tsx` | Client | `lang`, `onLanguageChange`, `onQuickAudit` | Reads route and toggles menu | `src/App.tsx:7` | Layer 05 |
| `Footer` | Layout (Tier 4) | `src/components/Footer.tsx` | Client | `lang`, `onOpenCookieSettings` | Static links & copyright | `src/App.tsx:12` | Layer 05 |
| `LegalLayout` | Layout (Tier 4) | `src/components/compliance/LegalLayout.tsx` | Client | `title`, `lastUpdated`, `breadcrumbs`, `children` | Structural layout wrapper | All 7 legal pages in `src/pages/legal/` | Layer 05 |
| `CookieConsentBanner` | Composite (Tier 3) | `src/components/compliance/CookieConsentBanner.tsx` | Client | `onCustomize` | Listens to consent status | `src/App.tsx:105` | Layer 05 |
| `CookiePreferencesModal` | Composite (Tier 3) | `src/components/compliance/CookiePreferencesModal.tsx` | Client | `isOpen`, `onClose` | Interacts with `consentManager.ts` | `src/App.tsx:106` | Layer 05 |
| `QuickAuditModal` | Composite (Tier 3) | `src/components/QuickAuditModal.tsx` | Client | `isOpen`, `onClose` | Form input states | `src/App.tsx:40` | Layer 05 |
| `Hero` | Section (Tier 3) | `src/components/Hero.tsx` | Client | `lang`, `onQuickAudit` | Consumes `src/data/portfolioData.ts` | Homepage in `src/App.tsx` | Layer 05 |
| `ServicesSection` | Section (Tier 3) | `src/components/ServicesSection.tsx` | Client | `lang` | Consumes `src/data/portfolioData.ts` | Homepage in `src/App.tsx` | Layer 05 |
| `TrustStrip` | Section (Tier 3) | `src/components/TrustStrip.tsx` | Client | None | Static partner logos | Homepage in `src/App.tsx` | Layer 05 |
| `ProblemSection` | Section (Tier 3) | `src/components/ProblemSection.tsx` | Client | `lang` | Consumes `src/data/portfolioData.ts` | Homepage in `src/App.tsx` | Layer 05 |
| `ProcessSection` | Section (Tier 3) | `src/components/ProcessSection.tsx` | Client | `lang` | Consumes `src/data/portfolioData.ts` | Homepage in `src/App.tsx` | Layer 05 |
| `ResultsSection` | Section (Tier 3) | `src/components/ResultsSection.tsx` | Client | `lang` | Consumes `src/data/portfolioData.ts` | Homepage in `src/App.tsx` | Layer 05 |
| `TestimonialsSection` | Section (Tier 3) | `src/components/TestimonialsSection.tsx` | Client | `lang` | Consumes `src/data/portfolioData.ts` | Homepage in `src/App.tsx` | Layer 05 |
| `FaqSection` | Section (Tier 3) | `src/components/FaqSection.tsx` | Client | `lang` | Consumes `src/data/portfolioData.ts` | Homepage in `src/App.tsx` | Layer 05 |
| `CtaSection` | Section (Tier 3) | `src/components/CtaSection.tsx` | Client | `lang`, `onQuickAudit` | Consumes `src/data/portfolioData.ts` | Homepage in `src/App.tsx` | Layer 05 |
| `ContactSection` | Section (Tier 3) | `src/components/ContactSection.tsx` | Client | `lang` | Contact form state | Homepage in `src/App.tsx` | Layer 05 |

## 3. Code-Splitting Protocol
Every section component below the fold and all subpages must be loaded exclusively via `React.lazy()` with named import wrappers (e.g. `const ProblemSection = React.lazy(() => import('./components/ProblemSection').then(m => ({ default: m.ProblemSection })))`). Direct synchronous imports of subpages or below-the-fold sections into `src/App.tsx` are forbidden to prevent bundle bloat.
