# Plan: Full Web Development Silo Luxury UI/UX Parity & Animation Architecture

Date: 2026-11-18 · Status: IMPLEMENTED & VERIFIED · Playbook: new · Mode: task
Scope: All 8 Web Development Child Silo Pages (16 routes FR + EN) via `DevMotherPageTemplate.tsx`
Framework: Impeccable + WEE Orchestrator (L05 Design System, L06 Performance & Quality, L04 SEO Engineering)

---

## 1. Executive Summary & Problem Analysis

Following the successful transformation of the Web Development Mother Hub (`/web-development/`), this plan establishes complete visual, interactive, and motion parity across all **8 Child Silo Pages** (16 routes total: 8 FR + 8 EN):
1. **Custom Web Development** (`/web-development/sur-mesure/` & `/en/web-development/custom/`)
2. **E-Commerce Development** (`/web-development/creation-site-ecommerce/` & `/en/web-development/ecommerce/`)
3. **Web Applications / SaaS** (`/web-development/application-web/` & `/en/web-development/web-applications/`)
4. **Mobile Applications** (`/web-development/application-mobile/` & `/en/web-development/mobile-apps/`)
5. **WordPress Development** (`/web-development/developpement-wordpress/` & `/en/web-development/wordpress/`)
6. **UX/UI Design & Figma** (`/web-development/ux-ui-design/` & `/en/web-development/ux-ui/`)
7. **Maintenance & Core Web Vitals** (`/web-development/maintenance-web/` & `/en/web-development/maintenance/`)
8. **SEO Website Redesign** (`/web-development/refonte-site-web/` & `/en/web-development/redesign/`)

### Core Issues Identified from User Feedback & Mobile Inspection:
1. **Generic AI-Slop Badge Pill Persistence**:
   - The user provided a direct mobile screenshot showing `🟢 E-COMMERCE HAUTE CONVERSION & PASSERELLE CMI`.
   - *Fix*: Permanently eliminate the category badge pill above H1 from `DevMotherPageTemplate.tsx` and prune the obsolete `badge` fields from all child page definitions.
2. **Header-to-Hero Spacing & Mobile Resolution Alignment**:
   - Currently, `pt-6 sm:pt-8` on the hero and `mb-6 sm:mb-8` on breadcrumbs creates an unappealing vertical void under the floating pill navbar on mobile.
   - *Fix*: Tighten breadcrumbs to `py-1.5 sm:py-2 mb-2 sm:mb-3` and hero section to `pt-1 sm:pt-2 md:pt-3 pb-12 sm:pb-16 md:pb-20`, framing the H1 cleanly beneath the header across all 6 target resolutions (320px to 1280px).
3. **Hero H1 Luxury Brand Gradient & Curved SVG Underline**:
   - Currently uses `whitespace-nowrap` (risking horizontal clipping on 320px–360px screens) and an older multi-green gradient.
   - *Fix*: Enforce `sm:whitespace-nowrap`, upgrade gradient text to canonical `bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black`, and inject the hand-drawn SVG curve (`viewBox="0 0 260 14"`, `stroke="#92CC64"`, `strokeWidth="3.5"`).
4. **Hero CTA Mobile Buttons**:
   - On mobile viewports, buttons will use `w-full sm:w-auto` to prevent awkward wrapping and eliminate overlap with floating elements.
   - Ensure strictly 0 price references in hero CTA secondary buttons across all child silos.
5. **Hero Micro-Typography Value Indicators Upgrade**:
   - Replace the legacy text columns with the luxury responsive card grid (`grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4`) featuring emerald status indicators (`bg-[#276A3C]`), frosted cards (`bg-white/70 border border-[#E8EAE5]/80 shadow-xs`), and clean typographic hierarchy.
6. **Motion Framework (`useScrollReveal`) Integration Across ALL 10 Sections**:
   - Currently, `DevMotherPageTemplate.tsx` has **zero scroll reveal animations**.
   - Wire `useScrollReveal` across every single section with choreographed staggered card delays (`idx * 70ms–90ms`) and pure GPU-composited CSS transforms.

---

## 2. Invariants & Guardrails

- **Zero Emojis Sitewide**: Strictly prohibited in code, copy, badges, and buttons.
- **Strictly Zero Diagonal Icons (`ArrowUpRight`)**: Horizontal `ArrowRight` only.
- **Strict 0px Horizontal Overflow**: Tested across all 6 target resolutions: 320px (iPhone SE), 360px (Android Small), 390px (iPhone 13), 412px (Pixel 7), 768px (iPad), 1280px (Desktop).
- **SEO Keyword Guardrail**: Primary keywords for all 8 child silos remain 100% intact with zero changes to URL routes, meta tags, or canonical links.
- **Performance Budget**: Pure CSS transitions and IntersectionObserver; zero heavy animation dependencies.

---

## 3. Section-by-Section Enhancement Plan

### Section 1: Hero Section (Canvas A: `#FAFAF8`)
- **Spacing**: Hero top padding `pt-1 sm:pt-2 md:pt-3 pb-12 sm:pb-16 md:pb-20`; breadcrumb `py-1.5 sm:py-2 mb-2 sm:mb-3 text-xs text-[#525650]`.
- **Badge Removal**: Completely delete the badge pill from `DevMotherPageTemplate.tsx`.
- **H1 Headline**:
  - `sm:whitespace-nowrap` on target keyword.
  - `bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black`.
  - Curved SVG underline (`viewBox="0 0 260 14"`, `d="M 3 10 C 60 3, 180 3, 257 9"`, `stroke="#92CC64"`).
- **Hero CTAs**:
  - Primary button (`withGlow`, `ArrowRight` horizontal).
  - Secondary button (`w-full sm:w-auto`, zero prices).
- **Hero Value Indicators**:
  - 3 luxury cards with emerald pulse dots (`bg-[#276A3C]`), title + subtitle, responsive grid.

### Section 2: Stats Strip (Canvas B: `#FFFFFF` + `border-y`)
- Wire `statsRef` & `statsVisible`.
- 3 bento stat cards with tabular numerals (`text-3xl sm:text-4xl text-[#276A3C] font-extrabold tabular-nums`).
- Choreographed staggered entrance (`idx * 80ms`).

### Section 3: Value Differentiation Matrix (Canvas A: `#FAFAF8`)
- Wire `diffRef` & `diffVisible`.
- Elevated container with smooth touch horizontal scrolling (`overflow-x-auto` with `-webkit-overflow-scrolling: touch`).
- Brand green highlighting on bespoke engineering column (`bg-[#92CC64]/10`).

### Section 4: Engineering Pillars (Canvas B: `#FFFFFF` + `border-y`)
- Wire `pillarsRef` & `pillarsVisible`.
- Staggered entrance (`idx * 80ms`).
- Hover lift micro-physics (`hover:-translate-y-1.5 hover:shadow-md hover:border-[#92CC64]`).
- Emerald checkmarks and metric badges.

### Section 5: Technology Stack (Canvas A: `#FAFAF8`)
- Wire `techRef` & `techVisible`.
- Staggered entrance (`idx * 70ms`).
- Luxury stack bento cards with uppercase mono tags, titles, and technical descriptions.

### Section 6: Proven Case Studies (Canvas B: `#FFFFFF` + `border-y`)
- Wire `caseRef` & `caseVisible`.
- Staggered entrance (`idx * 90ms`).
- Dual-metric grid with `#276A3C` bold typography, sector pills, and clear problem/solution split.

### Section 7: 5-Phase Methodology & Protocol (Canvas A: `#FAFAF8`)
- Wire `methodologyRef` & `methodologyVisible`.
- Staggered entrance (`idx * 70ms`).
- Phase badges (`bg-[#92CC64]/20 text-[#276A3C] font-display`), mono duration indicators, hover spring lift.

### Section 7.5: Strategic Sibling Services (Canvas A: `#FAFAF8` + `border-t`)
- Wire `siblingsRef` & `siblingsVisible`.
- Staggered entrance (`idx * 90ms`).
- Top green highlight bar (`h-1 bg-transparent group-hover:bg-[#92CC64] transition-colors duration-300`).
- Interactive exploration button with horizontal `ArrowRight` nudge on hover.

### Section 8: Pricing Anchor Card (Canvas A: `#FAFAF8` + `border-y`)
- Wire `pricingAnchorRef` & `pricingAnchorVisible`.
- Mint gradient border (`border-[#92CC64]/40 bg-gradient-to-br from-[#92CC64]/10 via-white to-white`).
- 3 executive reassurance pills (`ShieldCheck`, `Calculator`, `Sparkles`).
- High-visibility primary button with glow leading directly to `/pricing/?service=web`.

### Section 9: FAQ Accordion (Canvas A: `#FAFAF8` + `border-t`)
- Wire `faqRef` & `faqVisible`.
- Smooth expand/collapse with active minus/plus toggle and accessible `aria-expanded`.

### Section 10: Final Conversion CTA (Atmospheric Obsidian: `#171B19`)
- Wire `ctaRef` & `ctaVisible`.
- Dual ambient emerald radial glows (`#99d868]/10` and `#276A3C]/15`).
- Matrix micro-dot pattern (`radial-gradient(#99d868 1px, transparent 1px)`).
- Dual buttons (`w-full sm:w-auto`) + guarantee trust pills.

---

## 4. Implementation Steps

1. **Update `src/templates/DevMotherPageTemplate.tsx`**:
   - Import `useScrollReveal`.
   - Declare refs and visibility flags for all sections.
   - Adjust hero padding and breadcrumb spacing.
   - Remove availability badge block above H1 completely.
   - Upgrade H1 gradient and curved SVG underline with `sm:whitespace-nowrap`.
   - Upgrade Hero value indicators to luxury cards with emerald dots.
   - Update CTA buttons to `w-full sm:w-auto`.
   - Apply `useScrollReveal` transitions and staggered delay classes to Sections 2 through 10.
2. **Clean Child Silo Page Definitions**:
   - Remove obsolete `badge: '...'` definitions from `CustomDevelopmentPage.tsx`, `EcommerceDevPage.tsx`, `WebApplicationsPage.tsx`, `MobileAppsPage.tsx`, `WordpressDevPage.tsx`, `UxUiDesignPage.tsx`, `MaintenancePerformancePage.tsx`.
3. **Compile and Build**:
   - `npx tsc --noEmit` -> Must exit 0 with 0 errors.
   - `npm run build` -> Must succeed and prerender all 42 static HTML routes.
4. **Deploy to Docker**:
   - `docker cp dist/. portfolio_frontend:/usr/share/nginx/html/`
   - `docker exec portfolio_frontend nginx -s reload`
5. **Automated Multi-Device Playwright Validation**:
   - Create and run `scratch/test_dev_silos_live.cjs` testing all 16 child routes across all 6 resolutions (320px, 360px, 390px, 412px, 768px, 1280px):
     - 0px horizontal overflow across all 16 routes at all 6 viewports (96 checks).
     - 0 badges found above H1.
     - H1 luxury gradient and curved SVG underline present on every page.
     - 0 prices in hero CTA secondary buttons.
     - Scroll reveal transitions triggered smoothly.
     - Capture screenshot on mobile (390px) to verify resolution and spacing.
   - Run `node scratch/audit_all_resolutions.cjs` across all 42 routes to guarantee zero regression.
6. **Documentation & Changelog**:
   - Update `docs/history/CHANGELOG.md` with Version 2.14.
   - Run `validate_docs.py` -> 19/19 checks pass.
