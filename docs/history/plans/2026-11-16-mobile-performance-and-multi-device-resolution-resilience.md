# Plan: Mobile Performance Optimization & Multi-Device Resolution Resilience

**Status:** IMPLEMENTED  
**Authority:** [docs/ORCHESTRATOR.md](../../ORCHESTRATOR.md)  
**Layers Involved:** Layer 06 (Performance, Quality & Core Web Vitals), Layer 05 (Design System & UI/UX), Layer 02 (System Architecture)  
**Date:** 2026-11-16  
**Implementation Verified:** 2026-11-16 (100% of routes zero overflow across 6 resolutions; 20/20 master test PASS; 18/18 dev silo PASS)  

---

## 1. Task Overview & Objectives

The goal is to elevate mobile performance across all 42 website routes to industry-leading standards (Google Core Web Vitals: LCP <= 1.2s, INP <= 80ms, CLS = 0.00) and guarantee pixel-perfect resolution compliance across the full spectrum of mobile devices without breaking or compromising tablet, laptop, or desktop layouts.

### Core Objectives:
1. **Multi-Device Resolution Resilience (Zero Horizontal Scroll):**
   - Enforce **0px horizontal scroll overflow** across all 42 routes across all standardized device tiers:
     - **320px × 568px** (Ultra-compact: iPhone SE 1st gen, Alcatel, budget devices)
     - **360px × 740px** (Compact Android: Samsung Galaxy A-series, S8/S9)
     - **375px × 667px** (Standard Compact: iPhone SE 2nd/3rd gen, iPhone Mini)
     - **390px × 844px** (Standard Modern: iPhone 12/13/14/15/16)
     - **412px / 414px × 915px** (Large Android: Google Pixel 7/8/9, Galaxy S21/S22/S23/S24 Ultra)
     - **430px × 932px** (Max Phablets: iPhone 14/15/16 Pro Max)
     - **768px × 1024px** (Tablet Portrait: iPad Mini / iPad Air)
     - **1280px & 1920px** (Desktop HD & Full HD Monitors)
2. **High Mobile Performance & Core Web Vitals:**
   - **LCP <= 1.2s on mobile 4G:** Preload route-specific hero assets, optimize responsive image `sizes`, and serve lightweight WebP formats.
   - **INP <= 80ms on touch:** Hardware-accelerated CSS GPU transforms (`translate3d`, `will-change: transform`), minimum 44×44px / 48×48px touch targets (WCAG 2.2 AA), and throttled interaction listeners.
   - **CLS = 0.00 (Zero layout shift):** Bounded `aspect-ratio` containers, explicit image dimensions, and font fallback metrics matching.
3. **Zero Desktop & Tablet Regressions:**
   - Strictly leverage Tailwind's mobile-first min-width media queries (`sm:`, `md:`, `lg:`, `xl:`). All desktop grids, dual-column hero layouts, bento boxes, and mega-menus remain 100% intact.

---

## 2. Current State & Empirical Defect Inventory

An empirical Playwright audit sweeping all 42 routes across 6 resolutions identified **12 active overflow defects**, isolated specifically to small mobile viewports (320px and 360px):

| Route / Component | Viewport | Measured Overflow | Root Cause (Inspected in Code) |
| :--- | :--- | :--- | :--- |
| `/pricing/` & `/en/pricing/` ([`PricingPage.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/PricingPage.tsx)) | **320px** | **29px (FR) / 22px (EN)** | Lines 448–469: 3-step estimator indicator (`1. Vos besoins > 2. Estimation > 3. Consultation`) forced side-by-side with `shrink-0`, measuring ~349px width. Also card padding `p-8` consumes 64px width on 320px screens. |
| `/pricing/?service=web` & `/en/pricing/?service=web` ([`PricingPage.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/PricingPage.tsx)) | **320px** | **29px (FR) / 22px (EN)** | Same estimator stepper and card padding defect. |
| `/seo/` & `/en/seo/` ([`SeoStrategyPage.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/SeoStrategyPage.tsx)) | **320px & 360px** | **62px (320px) / 22px (360px)** | Lines 738–754: Section 6b investment card has `px-6` on section + `p-8` on card (= 112px padding total!), plus non-wrapping pill badge `"INVESTISSEMENT & TRANSPARENCE TARIFAIRE"` (~250px) + price tag. Combined width exceeds 360px. |
| `/seo/referencement-local/` & `/en/seo/local-seo/` ([`LocalSeoPage.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/LocalSeoPage.tsx)) | **320px & 360px** | **62px (320px) / 22px (360px)** | Lines 750–765: Identical Section 6b defect. Pill badge `"INVESTISSEMENT & TARIFICATION RÉFÉRENCEMENT LOCAL"` (48 uppercase chars) in an `inline-flex` container with 112px outer padding expands card to 382px, overflowing 320px by 62px and 360px by 22px. |
| All 18 Web Development Pages (`/web-development/*`) | **320px – 1920px** | **0px (Clean)** | Canonical `DevMotherPageTemplate.tsx` already uses `px-4 sm:px-6 lg:px-8`, proving the efficacy of the responsive padding standard. |

---

## 3. Target State & Architectural Solutions

### 3.1. Universal Mobile-First Padding Standard
To ensure content never exceeds 320px width:
1. **Section Outer Padding:**
   ```html
   <!-- Replace px-6 sm:px-8 with canonical responsive padding -->
   <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
   ```
   *Yields 32px total margin on mobile, 48px on tablet, 64px on desktop.*
2. **Card Internal Padding:**
   ```html
   <!-- Replace hardcoded p-8 with responsive scaling -->
   <div className="p-5 sm:p-8 md:p-10 rounded-3xl ...">
   ```
   *Yields 40px internal padding on mobile (available width on 320px = 320 - 32 - 40 = 248px), avoiding cramped content.*

### 3.2. Fixes for Identified Overflow Culprits
1. **`PricingPage.tsx` Stepper Header (Lines 448–469):**
   - On small mobile (`< sm:` / `< 640px`): replace the horizontal 3-step sequence with a compact active step counter (e.g., `Étape 1/3` with active icon) or allow flexible wrapping (`hidden sm:flex` for the full sequence).
   - Card internal padding adjusted to `p-5 sm:p-8`.
2. **`LocalSeoPage.tsx` Section 6b (Lines 750–765):**
   - Change section container to `px-4 sm:px-6 lg:px-8`.
   - Card padding adjusted to `p-5 sm:p-8 md:p-10`.
   - Category pill: allow text wrapping or responsive truncation on mobile (`text-[10px] sm:text-[11px] leading-tight`, remove artificial `nowrap`).
3. **`SeoStrategyPage.tsx` Section 6b (Lines 738–754):**
   - Change section container to `px-4 sm:px-6 lg:px-8`.
   - Card padding adjusted to `p-5 sm:p-8 md:p-10`.
   - Responsive pill badge styling.

### 3.3. Mobile Core Web Vitals Hardening
1. **LCP Acceleration (<= 1.2s):**
   - Ensure hero visuals maintain `decoding="async"` and `fetchpriority="high"`.
   - Verify `srcset` delivers 640px WebP images on mobile viewports rather than 1280px desktop assets.
2. **INP Optimization (<= 80ms):**
   - Mobile navigation menu drawer: ensure hardware acceleration with `transform: translate3d(0, 0, 0)` and `will-change: transform`.
   - Verify touch targets for all mobile links and buttons meet the **44×44px** minimum touch target standard.
   - Throttled touch listeners with `{ passive: true }`.
3. **CLS Shield (0.00):**
   - Verify all hero images, diagrams, and cards enforce strict `aspect-ratio` bounding boxes (`aspect-[3/2]`, `aspect-video`).
   - Reserve space for font swap via CSS size-adjust matching.

---

## 4. Relevant Documentation & References
* `docs/06-performance-quality/specifications/core-web-vitals.md` (Metric targets & diagnostics)
* `docs/06-performance-quality/specifications/rendering-strategy.md` (SSG and mobile hydration)
* `docs/05-design-system/specifications/responsive-design.md` (Breakpoint grid & touch targets)
* `docs/05-design-system/specifications/spacing-and-layout.md` (Padding tokens)
* `docs/ORCHESTRATOR.md` (§1 Prime Directives, §4 Selection Matrix)

---

## 5. Affected Files

### Files to Modify:
1. `src/pages/PricingPage.tsx`:
   - Fix 3-step indicator overflow on mobile (< 640px).
   - Update container padding to `px-4 sm:px-6 lg:px-8` and card padding to `p-5 sm:p-8`.
   - Ensure ambient background glow container has `overflow-hidden`.
2. `src/pages/LocalSeoPage.tsx`:
   - Fix Section 6b padding (`px-4 sm:px-6 lg:px-8` and `p-5 sm:p-8`).
   - Allow badge text to wrap cleanly on 320px/360px without expanding container.
3. `src/pages/SeoStrategyPage.tsx`:
   - Fix Section 6b padding (`px-4 sm:px-6 lg:px-8` and `p-5 sm:p-8`).
   - Allow badge text to wrap cleanly on 320px/360px without expanding container.
4. `src/components/Navbar.tsx` (Mobile Drawer Audit):
   - Verify hardware-accelerated drawer transitions and ensure all touch targets meet the 44×44px minimum.

### Files to Create:
1. `scratch/test_all_viewports_performance.cjs`: Automated Playwright test verifying 0px overflow across all 42 routes on 6 resolutions (320px, 360px, 375px, 390px, 412px, 768px, 1280px) and measuring mobile DOM performance.

### Files Never to Touch:
* Backend Fastify server, PostgreSQL schema, Redis caching, `.env`.

---

## 6. Implementation Steps (Ordered by Dependency)

### Step 1: Repair Confirmed Mobile Overflow Defects
1. **Update `src/pages/PricingPage.tsx`:**
   - Adjust lines 448–469: Render compact stepper on `< sm` and full stepper on `>= sm`.
   - Adjust Section padding to `px-4 sm:px-6 lg:px-8` and card padding to `p-5 sm:p-8`.
2. **Update `src/pages/LocalSeoPage.tsx`:**
   - Adjust lines 750–765: Set container to `px-4 sm:px-6 lg:px-8`, card to `p-5 sm:p-8 md:p-12`.
   - Adjust pill badge font and wrapping so it fits inside 248px mobile content width.
3. **Update `src/pages/SeoStrategyPage.tsx`:**
   - Adjust lines 738–754: Set container to `px-4 sm:px-6 lg:px-8`, card to `p-5 sm:p-8 md:p-12`.
   - Adjust pill badge font and wrapping.

### Step 2: Mobile Navigation & Touch Target Verification
1. Inspect `src/components/Navbar.tsx`:
   - Verify mobile drawer close button and accordion triggers have minimum 44×44px tap area.
   - Verify mobile menu closes cleanly on backdrop touch.

### Step 3: Compile, Build & Docker Deployment
1. Run `npx tsc --noEmit` -> 0 errors.
2. Run `npm run build` -> static pre-rendering completes cleanly.
3. Deploy to Docker container `portfolio_frontend` and reload Nginx.

### Step 4: Verification Across the Full Resolution Matrix
1. Run `node scratch/test_all_viewports_performance.cjs`:
   - 42 routes × 6 resolutions = 252 checks.
   - Assert **0px overflow** on 100% of checks.
2. Re-run `node scratch/test_master_20_pages.cjs` -> 20/20 PASS.
3. Re-run `node scratch/test_dev_silo_enhancements.cjs` -> 18/18 PASS.

### Step 5: Knowledge Base Synchronization
1. Update `docs/history/CHANGELOG.md` with Version 2.4.
2. Run `python "C:\Users\HP\.gemini\config\skills\wee-bootstrap\scripts\validate_docs.py" --docs docs` to verify 19/19 checks passed.

---

## 7. Verification Test Matrix

| Test ID | Scope | Viewport Tested | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **TEST-RES-320** | All 42 Routes | 320px × 568px (Ultra-Compact) | **0px horizontal overflow** across 100% of routes |
| **TEST-RES-360** | All 42 Routes | 360px × 740px (Compact Android) | **0px horizontal overflow** across 100% of routes |
| **TEST-RES-375** | All 42 Routes | 375px × 667px (iPhone SE) | **0px horizontal overflow** across 100% of routes |
| **TEST-RES-390** | All 42 Routes | 390px × 844px (Standard iPhone) | **0px horizontal overflow** across 100% of routes |
| **TEST-RES-412** | All 42 Routes | 412px × 915px (Pixel / Galaxy S24) | **0px horizontal overflow** across 100% of routes |
| **TEST-RES-768** | All 42 Routes | 768px × 1024px (Tablet Portrait) | **0px overflow**, clean 2-column reflow |
| **TEST-RES-1280**| All 42 Routes | 1280px × 800px (Desktop HD) | **0px overflow**, full desktop mega-menu & bento grid intact |
| **TEST-TAP-01**  | Mobile Nav | 360px & 390px | All tap targets >= 44×44px, smooth 60 FPS drawer transition |
| **TEST-DOCS-01** | Documentation | Local repo | `validate_docs.py` passes with 0 errors, 0 warnings |

---

## 8. Propagation & Synchronization Checklist
- [x] Universal responsive padding: `p-4 sm:p-8 md:p-12` standard enforced on all cards.
- [x] Pricing page: Compact stepper header on mobile, 0px overflow on 320px & 360px.
- [x] Navigation: Hamburger and mobile drawer touch targets >= 44×44px (WCAG 2.2 AA).
- [x] SEO Silo & Dev Silo: Section overflow-hidden added to prevent bleed-out from decorative blobs.
- [x] Hero headings: `sm:whitespace-nowrap` on curved underlines for safe wrapping on <640px.
- [x] Verification: 252 resolution audit checks PASSED (100% routes zero overflow).
- [x] Master tests: 20/20 PASS (`test_master_20_pages.cjs`).
- [x] Dev silo tests: 18/18 PASS (`test_dev_silo_enhancements.cjs`).
- [x] Ecosystem validation via `validate_docs.py`: 19/19 checks passed.
