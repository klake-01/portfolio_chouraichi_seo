# Layer 05 — Design System & UI/UX Engineering

| Field | Value |
|---|---|
| Status | NEEDS_REVIEW |
| Version | 1.0 |
| Skill | `wee-design-system` |
| Created | 2026-11-14 |
| Target Scale | 500+ Programmatic SEO Pages, Mother Hubs, Child Services & Silos |
| WCAG Compliance | Level AA / AAA Compliant |

---

## A. Layer Identity & Purpose
Layer 05 establishes the authoritative design system, token dictionary, canonical UI component inventory, responsive ergonomics, and conversion-optimized page patterns for `portfolio_version_2`. 

Its primary strategic mission is to provide an engineering-grade design framework capable of powering **500+ future programmatic SEO pages, mother hubs, and topical silos** without code duplication, design drift, or performance regressions.

---

## B. Architectural Principles & Non-Negotiables
1. **Extract, Don't Invent:** The design system formalizes the existing high-contrast obsidian and mint aesthetic rather than imposing arbitrary redesigns.
2. **Canonical Primitive Rule:** All buttons must be imported from `src/components/ui/Button.tsx`. Raw `<button>` elements with inline Tailwind styles are prohibited.
3. **The 8-Part Mother Page Formula:** Every commercial and topic landing page adheres to the standardized 8-part section sequence defined in [mother-page-blueprint.md](page-patterns/mother-page-blueprint.md).
4. **Mobile-First Responsive Layout:** Guaranteed zero horizontal overflow (`scrollWidth <= innerWidth`) down to 320px viewport width.
5. **Strict Accessibility (WCAG 2.2 AA):** All normal text >= 4.5:1 contrast; large text >= 3:1; primary CTA button achieves **9.30:1** (AAA). Touch targets >= 44x44px.

---

## C. Core Design Tokens & Palette

| Token Name | Value | Purpose | Contrast vs Surface | WCAG Rating |
|---|---|---|---|---|
| `--brand-green` | `#92CC64` | Primary CTA, focus ring, glow | 9.30:1 (on `#171916`) | Level AAA |
| `--brand-green-hover` | `#82BC54` | Button hover state | 7.84:1 (on `#171916`) | Level AAA |
| `--bg-main` | `#FAFAF8` | Light canvas background | 16.93:1 (vs `#171916`) | Level AAA |
| `--dark-canvas` | `#171916` | Main dark background | 18.22:1 (vs `#FFFFFF`) | Level AAA |
| `--dark-surface` | `#1F221E` | Card surface container | 6.45:1 (vs `#A1A1AA`) | Level AA |
| `--dark-border` | `#2A2E28` | Subtle card/section border | Non-text UI border | Level AA |

Full token specification: [design-tokens.md](specifications/design-tokens.md).

---

## D. Canonical Components & Inventory

| Component | File Path | Purpose |
|---|---|---|
| `Button` | `src/components/ui/Button.tsx` | Authoritative interactive trigger with variants and states |
| `KPICard` | `src/components/sections/KPICard.tsx` | High-impact quantitative metric card with provenance |
| `FrictionCard` | `src/components/sections/FrictionCard.tsx` | Problem diagnosis card with symptom and impact tags |
| `BentoGrid` | `src/components/sections/BentoGrid.tsx` | Asymmetric 3-column technical capability showcase |
| `Header` | `src/components/layout/Header.tsx` | Sticky glassmorphic navigation with theme switcher |
| `Footer` | `src/components/layout/Footer.tsx` | 4-column responsive directory and status indicator |
| `FAQAccordion` | `src/components/sections/FAQAccordion.tsx` | Accessible objection handler with Schema.org FAQPage |

Specifications: [component-architecture.md](specifications/component-architecture.md) and [components/](components/).

---

## E. The 8-Part Mother Page Section Formula (500-Page Scale)

To scale to 500+ programmatic pages, all landing pages share a unified, data-driven section sequence:
1. **Hero Section:** Category badge pill, keyword-optimized H1, sub-headline, dual CTAs, trust chips, side mockup.
2. **Stats Strip:** 3 quantitative metric cards with verified measurement provenance.
3. **Bottlenecks Section:** 3–4 friction cards diagnosing legacy architectural failure points.
4. **4-Phase Method:** Step-by-step engineering roadmap with concrete deliverables.
5. **Bento Showcase:** Asymmetric technical feature grid with code snippets and metrics.
6. **Case Studies:** Verified before/after client metrics and social proof.
7. **FAQ Accordion:** Schema.org `FAQPage` aligned objection handlers.
8. **Final CTA Banner:** High-contrast obsidian/mint booking banner.

Full pattern and TypeScript schema: [mother-page-blueprint.md](page-patterns/mother-page-blueprint.md).

---

## F. Responsive & Accessibility Directives
- **Zero Horizontal Overflow:** Enforced down to 320px viewport width (iPhone SE 1st gen).
- **Touch Target Ergonomics:** Minimum interactive hit area of 44 x 44px on mobile and tablet displays.
- **Focus Indicators:** Prominent 2px mint green outline on all interactive elements when navigated via keyboard.
- **Motion Reduction:** All CSS transitions and animations respect `prefers-reduced-motion: reduce`.

Specifications: [responsive-design.md](specifications/responsive-design.md), [accessibility-rules.md](rules/accessibility-rules.md), and [motion-system.md](specifications/motion-system.md).

---

## G. Interaction & Motion Standards
- Hover transitions: `200ms ease-out`.
- Scale on click/press: `active:scale-[0.98]` (`75ms ease-out`).
- Zero Framer Motion runtime bloat: lightweight CSS transitions preserve bundle size and eliminate CLS.

Specifications: [interaction-patterns.md](specifications/interaction-patterns.md) and [motion-system.md](specifications/motion-system.md).

---

## H. Technical Debt & Governance Registry

| ID | Issue Description | Impact | Target Remediation |
|---|---|---|---|
| **TD-DS-01** | Raw `#hex` colors in prototype components | Visual drift | Migrate to `@theme` CSS tokens in `src/index.css` |
| **TD-DS-02** | Legacy raw buttons bypassing `Button.tsx` | Inconsistent states | Refactor existing pages to canonical `Button` |
| **TD-DS-03** | Lack of automated visual regression testing | Risk of regression | Implement Playwright screenshot comparison in Layer 06 |

---

## I. Cross-Layer Dependencies
- **Layer 01 (Codebase Intelligence):** Reuses Tailwind CSS v4 setup and directory conventions.
- **Layer 02 (System Architecture):** Aligns with React 19 component hierarchy and route boundaries.
- **Layer 03 (Backend & Data):** UI forms bind directly to Fastify API contracts and lead schemas.
- **Layer 04 (SEO Engineering):** The 8-part formula natively consumes metadata, breadcrumbs, and FAQ schemas from `inventory.json`.
- **Layer 06 (Performance & Quality):** Design system guarantees zero CLS and optimal LCP for performance budgets.

---

## J. Verification & Deliverables Index

- **Rules:**
  - [design-system-rules.md](rules/design-system-rules.md)
  - [component-rules.md](rules/component-rules.md)
  - [responsive-rules.md](rules/responsive-rules.md)
  - [accessibility-rules.md](rules/accessibility-rules.md)
- **Specifications:**
  - [design-tokens.md](specifications/design-tokens.md)
  - [typography-system.md](specifications/typography-system.md)
  - [spacing-and-layout.md](specifications/spacing-and-layout.md)
  - [component-architecture.md](specifications/component-architecture.md)
  - [motion-system.md](specifications/motion-system.md)
  - [interaction-patterns.md](specifications/interaction-patterns.md)
  - [responsive-design.md](specifications/responsive-design.md)
  - [ux-guidelines.md](specifications/ux-guidelines.md)
- **Component Specs:**
  - [buttons.md](components/buttons.md)
  - [cards.md](components/cards.md)
  - [navigation.md](components/navigation.md)
  - [forms.md](components/forms.md)
  - [feedback-states.md](components/feedback-states.md)
- **Page Patterns:**
  - [mother-page-blueprint.md](page-patterns/mother-page-blueprint.md)
  - [homepage.md](page-patterns/homepage.md)
  - [article.md](page-patterns/article.md)
- **Validation & Reports:**
  - [design-quality-checklist.md](validation/design-quality-checklist.md)
  - [design-system-inspection-report.md](reports/design-system-inspection-report.md)
