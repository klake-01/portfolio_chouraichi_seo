# Plan: Homepage Luxury UI/UX Overhaul & 3D Coverflow Experience
Date: 2026-11-17 · Status: IMPLEMENTED & VERIFIED · Playbook: new · Mode: task

---

## 1. Task Overview

| Field | Content |
| :--- | :--- |
| **Objective** | Deeply analyze and elevate the Homepage UI/UX to an elite, luxury standard ("Apple / Linear / Stripe" tier):<br>1. Eliminate the generic freelancer availability badge (`DISPONIBLE POUR MISSIONS SÉLECTIONNÉES`) from Hero.<br>2. Re-architect the Header into a **Floating Glass Pill Navbar** and calibrate top offsets to eliminate all awkward dead spacing above the Hero.<br>3. Transform **PHILOSOPHIE FONDAMENTALE** (`TrustStrip`) into an interactive **3D Perspective Coverflow Carousel**.<br>4. Elevate the **CHANGEMENT DE PERSPECTIVE** thesis banner (`ProblemSection`) with rich ambient nebula and particle animations matching the footer CTA.<br>5. Overhaul **PRENDRE CONTACT** (`ContactSection`), replacing the redundant 7-field form with an interactive **Concierge Booking Gateway** linking directly to the official `/book-a-call/` wizard.<br>6. Guarantee flawless multi-device responsiveness and **0px horizontal overflow** across 320px to 4K. |
| **Task Type** | UI/UX Architecture, Motion & Interaction Design, Conversion Funnel Optimization |
| **Expected Result** | Visually stunning, high-converting homepage with tactile 3D interactions, seamless spacing, modern floating pill navigation, unified booking flow, and 100% responsive resilience. |
| **Authority** | [docs/ORCHESTRATOR.md](../../ORCHESTRATOR.md) |
| **Frameworks** | [Impeccable.style](https://impeccable.style) + Universal Website Engineering Ecosystem (WEE) |
| **Layers Involved** | Layer 05 (Design System & UI/UX), Layer 06 (Performance & Quality), Layer 02 (System Architecture), Layer 04 (SEO Engineering) |

---

## 2. Current State (Evidence & Analysis)

| Area | Current Implementation | Issues Identified |
| :--- | :--- | :--- |
| **Hero Availability Badge** | `t.availability` rendered in `src/components/Hero.tsx` as `DISPONIBLE POUR MISSIONS SÉLECTIONNÉES` / `AVAILABLE FOR SELECT PROJECTS`. | Looks like a generic AI freelancer template ("AI slop"); distracts from the authoritative H1 proposition. |
| **Header & Hero Spacing** | `src/components/Navbar.tsx` is a full-width flat bar (`fixed top-0 inset-x-0`). `src/App.tsx` applies `pt-16 sm:pt-20` on `<main>`, and `Hero.tsx` applies `pt-2 sm:pt-4 md:pt-5`. | Creates unnecessary vertical dead space before the headline; lacks modern floating glass capsule aesthetics. |
| **PHILOSOPHIE FONDAMENTALE** | `src/components/TrustStrip.tsx` is a plain 4-column static grid (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`). | Low visual engagement; passive static text blocks without interactive tactile depth or narrative focus. |
| **CHANGEMENT DE PERSPECTIVE** | `src/components/ProblemSection.tsx` thesis card is a flat dark box with a single static green blur blob. | Visual disconnect from the high-end animated nebula in `CtaSection`; lacks ambient lighting, depth, and particle sheen. |
| **PRENDRE CONTACT** | `src/components/ContactSection.tsx` features a legacy 7-field form (`name`, `email`, `website`, `service`, `goals`, `message`). | Duplicates the dedicated 7-step booking wizard at `/book-a-call/`; creates data entry friction and maintenance redundancy. |

---

## 3. Target State & Design Specifications

### 3.1 Hero Section Refinement
- **Strip Availability Badge**: Completely remove `t.availability` pill from `src/components/Hero.tsx` in both FR and EN.
- **Top Clearance Optimization**: Recalibrate Hero top padding so the H1 title sits in the prime reading zone without dead space below the floating navbar.

### 3.2 Floating Glass Pill Navbar
- **Container Architecture**:
  - Change `<header>` to a floating centered capsule: `fixed top-3 sm:top-4 inset-x-0 z-50 pointer-events-none px-4 sm:px-6`.
  - Inner navigation pill: `pointer-events-auto mx-auto max-w-6xl rounded-full bg-white/80 backdrop-blur-xl border border-[#E8EAE5]/90 shadow-[0_8px_32px_rgba(23,25,22,0.06),inset_0_1px_0_rgba(255,255,255,0.8)] px-5 sm:px-7 py-2.5 flex items-center justify-between transition-all duration-300`.
  - When scrolled (`isScrolled === true`): slightly higher opacity `bg-white/95` with intensified border bevel.
- **Seamless Dropdowns & Mobile Drawer**:
  - Desktop mega-menus anchor seamlessly below the floating capsule.
  - Mobile menu unfolds as a refined glass sheet with zero viewport overflow.
- **Zero Dead Spacing**: Adjust `<main>` top offset (`pt-20 sm:pt-24`) and remove excess padding inside `Hero.tsx` so the floating pill frames the Hero cleanly with zero gap.

### 3.3 PHILOSOPHIE FONDAMENTALE — 3D Perspective Coverflow Carousel
- **Component Evolution**: Rebuild `TrustStrip.tsx` into a high-end **3D Perspective Coverflow Carousel**:
  - **4 Structured Pillars**:
    1. *Stratégie personnalisée* (Custom commercial search roadmap)
    2. *Communication directe* (Zero agency intermediaries, direct senior access)
    3. *Décisions guidées par la donnée* (Search demand intelligence & SERP analysis)
    4. *Reporting transparent* (Clear rankings, qualified traffic, measurable pipeline)
  - **3D Depth Choreography**:
    - Card container wrapped with `perspective: 1200px` and `transform-style: preserve-3d`.
    - **Active Card**: `rotateY(0deg) scale(1) translateZ(0px)`, crisp obsidian/white card with `#92CC64` illuminated border, luxury drop shadow, and active phase indicator.
    - **Flanking Cards (Left & Right)**: Angled at $\pm 22^\circ$, scaled to `0.88`, opacity `0.6`, glass blur backdrop.
  - **Interactive Controls**:
    - Directional navigation pills (`ArrowLeft` / `ArrowRight` with smooth spring transition).
    - Interactive step pagination pills (`01`, `02`, `03`, `04`) with active state tracking.
    - Touch swipe gestures for iOS & Android devices.
    - Optional smooth auto-rotation (every 4.5s) that automatically pauses on hover or touch.
    - Full `prefers-reduced-motion` compliance: smoothly switches to flat horizontal translation without 3D rotation.

### 3.4 CHANGEMENT DE PERSPECTIVE — Animated Obsidian Nebula
- **Component Upgrade**: In `ProblemSection.tsx`, elevate the thesis banner:
  - **Atmospheric Breathing Nebula**: Dynamic pulsating radial gradient (`bg-[#92CC64]/20 rounded-full blur-[90px] animate-pulse-slow`).
  - **Matrix Micro-Dot Pattern**: Clean dot grid overlay (`radial-gradient(#FAFAF8 0.75px, transparent 0.75px)` at `opacity-[0.12]`).
  - **Floating Ambient Points**: Discrete green micro-light particles with staggered pulse delays.
  - **Border Sheen**: Refined obsidian card bevel (`shadow-[inset_0_1px_0_rgba(255,255,255,0.15),0_16px_40px_rgba(23,27,25,0.35)]`).
  - **Action Button**: Tactile primary button linking directly to the booking funnel.

### 3.5 PRENDRE CONTACT — Concierge Booking Gateway
- **Component Modernization**: Overhaul `ContactSection.tsx`:
  - **Strategic Positioning**: "Parlons de vos objectifs sur Google. Que vous ayez besoin d’un audit technique complet, d’une stratégie de référencement naturel ou de la refonte de votre site web, planifiez un échange direct de 30 minutes sans intermédiaire."
  - **Interactive Service Intent Switcher**: 3 interactive pills:
    1. `Audit SEO & Diagnostic Technique`
    2. `Stratégie SEO & Croissance Google`
    3. `Développement Web & Refonte Haute Performance`
    Selecting a pill dynamically updates the concierge summary and pre-configures the navigation target: `/book-a-call/?service=<service>`.
  - **Concierge Booking Card**:
    - Value highlights: *Échange confidentiel direct*, *Analyse préalable de vos URLs*, *Recommandations concrètes activables*.
    - High-impact CTA: **"Réserver un créneau de 30 min offert"** with laser shimmer sweep and directional `ArrowRight` spring icon.
  - **Direct Email Fallback Card**:
    - Direct email: `contact@chouraichi-seo.com` with one-click copy and feedback toast.
    - Response time guarantee: "Réponse garantie sous 24h ouvrées".
  - **Eliminates Redundancy**: Drops the static 7-field form in favor of unified data entry in the 7-step booking calendar.

---

## 4. Relevant Documentation & Standards

- **Design System Specs**: `docs/05-design-system/DESIGN.md` & `docs/05-design-system/tokens/design-tokens.md`.
- **Motion Guidelines**: `docs/05-design-system/motion/motion-specs.md` (60 FPS, GPU-composited, `prefers-reduced-motion` compliance).
- **Quality & Performance**: `docs/06-performance-quality/budgets/performance-budgets.md` (Lighthouse $\ge 95$, zero layout shift).
- **Authority**: `docs/DOCUMENTATION_AUTHORITY.md` & `docs/ORCHESTRATOR.md`.

---

## 5. Affected Files

| Action | Path | Reason |
| :--- | :--- | :--- |
| **Modify** | `src/components/Hero.tsx` | Delete `DISPONIBLE POUR MISSIONS SÉLECTIONNÉES` availability badge; adjust top spacing. |
| **Modify** | `src/components/Navbar.tsx` | Transform header into Floating Glass Pill Navbar with centered container and seamless spacing. |
| **Modify** | `src/App.tsx` | Calibrate `<main>` top padding (`pt-20 sm:pt-24`) to frame the floating pill with zero dead space. |
| **Modify** | `src/components/TrustStrip.tsx` | Rebuild into interactive 3D Perspective Coverflow Carousel with touch/swipe and controls. |
| **Modify** | `src/components/ProblemSection.tsx` | Elevate CHANGEMENT DE PERSPECTIVE thesis card with ambient nebula and particle animations. |
| **Modify** | `src/components/ContactSection.tsx` | Convert legacy 7-field form into modern Concierge Booking Gateway directing to `/book-a-call/`. |
| **Modify** | `src/data/portfolioData.ts` | Clean up availability strings; refine trustStrip and contact section copy for the new experience. |
| **Modify** | `docs/history/CHANGELOG.md` | Record Version 2.7 updates. |

---

## 6. Architecture & Cross-Layer Impact

| Layer | Impact Analysis |
| :--- | :--- |
| **L02 Architecture** | Clean separation of concerns; no external animation libraries added; zero client-side routing regression. |
| **L03 Backend** | Contact submissions now cleanly funnel into the unified `/api/v1/booking-slots` and lead booking workflow. |
| **L04 SEO** | All semantic heading hierarchies (`h1`, `h2`, `h3`) and internal link anchors preserved 100%. |
| **L05 Design System** | Floating Glass Pill pattern and 3D Perspective Coverflow component standardized in design system specs. |
| **L06 Quality** | 100% test coverage: multi-device responsive verification across 6 viewports (320px–1280px) with 0px overflow. |

---

## 7. Ordered Implementation Steps

1. **Step 1: Hero Badge Removal & Top Spacing Calibration**:
   - Remove availability badge from `Hero.tsx` and data interface.
   - Adjust `pt-*` padding in `Hero.tsx` and `App.tsx` `<main>` element.
2. **Step 2: Floating Glass Pill Navbar Implementation**:
   - Refactor `Navbar.tsx` `<header>` into a floating centered glass pill with backdrop blur and border bevel.
   - Ensure desktop mega-menus and mobile drawer anchor cleanly without layout disruption.
3. **Step 3: 3D Perspective Coverflow Carousel for TrustStrip**:
   - Re-architect `TrustStrip.tsx` with CSS 3D perspective transforms (`rotateY`, `scale`, `translateZ`).
   - Implement active card centering, arrow controls, step pagination, auto-rotation with hover pause, and mobile touch swipe.
   - Add `prefers-reduced-motion` graceful fallback.
4. **Step 4: CHANGEMENT DE PERSPECTIVE Ambient Nebula Upgrade**:
   - Inject animated radial nebula glow, matrix micro-dot pattern, and floating ambient light particles into the thesis card in `ProblemSection.tsx`.
5. **Step 5: Concierge Booking Gateway in ContactSection**:
   - Replace redundant form with interactive service intent selector, value highlights, direct booking CTA button, and email card.
   - Wire intent params directly to `/book-a-call/`.
6. **Step 6: Build & Docker Deployment**:
   - Run `npx tsc --noEmit` and `npm run build`.
   - Deploy to Docker container `portfolio_frontend` and reload Nginx.
7. **Step 7: Automated Multi-Device Resolution Verification**:
   - Audit 0px horizontal overflow across 320px, 360px, 390px, 412px, 768px, and 1280px.
   - Verify Master 20-page and Dev silo test suites.
8. **Step 8: Documentation & Playbook Synchronization**:
   - Update `docs/history/CHANGELOG.md` (v2.7) and plan status to `IMPLEMENTED`.
   - Run `validate_docs.py` to confirm 19/19 checks pass.

---

## 8. Validation Commands & Acceptance Criteria

```powershell
# 1. Typecheck & Build
npx tsc --noEmit
npm run build

# 2. Multi-Device Resolution & Overflow Audit (320px to 1280px)
node scratch/audit_all_resolutions.cjs

# 3. Master Architecture & Silo Verification
node scratch/test_master_20_pages.cjs
node scratch/test_dev_silo_enhancements.cjs

# 4. WEE Documentation Ecosystem Validation
python "C:\Users\HP\.gemini\config\skills\wee-bootstrap\scripts\validate_docs.py" --docs docs
```

**Acceptance Criteria**:
- `DISPONIBLE POUR MISSIONS SÉLECTIONNÉES` is completely removed from the Hero.
- Floating Glass Pill Navbar floats smoothly with zero dead space above the Hero content.
- PHILOSOPHIE FONDAMENTALE renders a fluid 3D Perspective Coverflow Carousel with touch/swipe and controls.
- CHANGEMENT DE PERSPECTIVE thesis card features animated ambient nebula and matrix pattern.
- PRENDRE CONTACT provides an interactive Concierge Booking Gateway linking into `/book-a-call/`.
- **0px horizontal overflow** across all 6 resolutions (320px, 360px, 390px, 412px, 768px, 1280px).
- Zero TypeScript errors and 19/19 WEE documentation checks passed.

---

## 9. Risks, Open Decisions & Rollback

- **3D Transform Overflow Risk**: 3D rotation (`rotateY`) on narrow mobile screens (320px) could theoretically cause overflow if parent doesn't contain perspective.
  - *Mitigation*: Enforce `overflow-hidden` on carousel viewport, clamp rotation angle to $\pm 18^\circ$ on small viewports, and verify via automated 320px Playwright test.
- **Floating Header Mega-menu Offset**: Floating pill might change mega-menu positioning.
  - *Mitigation*: Anchor mega-menu dropdowns with `top-full pt-3` relative to the floating pill.
- **Rollback**: All modifications are version-controlled and can be reverted cleanly via git checkout.

---

Reply **approve**, **approve with changes: …**, or **plan only**.
