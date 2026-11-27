# Plan: Unified Header Dot Grid Background & Executive Profile Overhaul ("Why Work With Me")
Date: 2026-11-17 · Status: IMPLEMENTED & VERIFIED · Playbook: new · Mode: task

---

## 1. Task Overview

| Field | Content |
| :--- | :--- |
| **Objective** | 1. **Header Background Unification**: Extend the hero's white dot grid background (`radial-gradient(#171916 0.75px, transparent 0.75px)` / `32px 32px`) to the header area, eliminating the visible boundary/cut-off at the top of the viewport and letting the floating glass pill navbar float over a continuous dotted canvas.<br>2. **Executive Profile & Strategic Differentiators Overhaul (`WhyWorkWithMe`)**: Strip the generic `DIFFÉRENCIATION STRATÉGIQUE` / `STRATEGIC DISTINCTION` label; elevate the typography, layout, and motion of the consultant information section to an elite minimalist executive standard; integrate `useScrollReveal` with staggered card entrances; enhance the 4 differentiators with luxury glass/bento styling, micro-spring hover lifts, and refined visual hierarchy. |
| **Task Type** | UI/UX Architecture, Visual Continuity, Motion Design & Executive Presentation |
| **Expected Result** | Flawless visual continuum from viewport top `0px` through the Hero with matching dot matrix background; striking, minimalist executive presentation in the consultant profile section; zero layout shift and 0px horizontal overflow across all resolutions (320px–4K). |
| **Authority** | [docs/ORCHESTRATOR.md](../../ORCHESTRATOR.md) |
| **Frameworks** | [Impeccable.style](https://impeccable.style) + Universal Website Engineering Ecosystem (WEE) |
| **Layers Involved** | Layer 05 (Design System & UI/UX), Layer 06 (Performance & Quality), Layer 02 (System Architecture) |

---

## 2. Current State (Evidence & Analysis)

| Area | Current Implementation | Issues Identified |
| :--- | :--- | :--- |
| **Header vs Hero Background** | In [`src/components/Hero.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/components/Hero.tsx), the dot matrix pattern is confined to the hero `<section>`. `<main>` has `pt-16 sm:pt-20`, leaving the top 64px–80px of the page as flat off-white (`#FAFAF8`) without dots. | Visible discontinuity in the header area: the floating glass pill sits over a plain white strip, and dots abruptly start below it (as highlighted in the user's uploaded screenshot). |
| **Section Label** | [`src/components/WhyWorkWithMe.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/components/WhyWorkWithMe.tsx) renders `DIFFÉRENCIATION STRATÉGIQUE` / `STRATEGIC DISTINCTION` badge pill. | Unnecessary administrative label ("AI slop" feeling); clutters the top of the section. |
| **Section Presentation & Motion** | [`src/components/WhyWorkWithMe.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/components/WhyWorkWithMe.tsx) lacks `useScrollReveal`; cards use simple static borders; executive manifesto copy is stacked plainly without visual anchoring. | Low visual excitement; fails to convey senior authority and capture executive attention. |

---

## 3. Target State & Design Specifications

### 3.1 Unified Header & Hero Canvas
- **Continuous Ambient Dot Grid**:
  - Extend the dot matrix pattern (`radial-gradient(#171916 0.75px, transparent 0.75px)` with `32px 32px` sizing and `opacity-[0.35]`) to the top of the page across the entire header region.
  - The Floating Glass Pill Navbar floats seamlessly over this pattern, allowing the frosted glass backdrop (`backdrop-blur-xl`) to softly blur the passing dot grid as users scroll.
  - Aligns grid coordinates between header and hero so there is **zero seam, zero shift, and zero blank strip** at the top of the browser window.

### 3.2 "Why Work With Me" — Executive Redesign
- **Eradicate Section Badge**:
  - Remove `DIFFÉRENCIATION STRATÉGIQUE` and `STRATEGIC DISTINCTION` completely from `WhyWorkWithMe.tsx` and data.
- **Editorial Manifesto Typography**:
  - **H2 Headline**: "Un interlocuteur impliqué," in bold obsidian `#171916`, paired with "une stratégie construite autour de votre activité" with an elegant green accent stroke.
  - **Executive Narrative**: Transform paragraphs `p1` and `p2` into a high-contrast executive brief framed with an emerald indicator bar (`border-l-2 border-[#92CC64] pl-4 sm:pl-5 py-1`), making the text feel like an authoritative philosophy statement.
- **Interactive Staggered Bento Cards**:
  - Connect `useScrollReveal` to choreograph entry: header text reveals first, followed by staggered cards (`idx * 75ms`).
  - **Card Surface & Physics**:
    - Surface: `bg-white rounded-2xl border border-[#E8EAE5] p-6 shadow-xs`.
    - Hover state: Tactile `-translate-y-1.5` lift, border illumination `border-[#92CC64]`, and soft diffuse shadow `shadow-[0_16px_36px_rgba(23,25,22,0.06)]`.
    - Micro-badge: `01 / VISION ROI`, `02 / SENIOR DIRECT`, `03 / SEO & CODE`, `04 / AGILITÉ`.
    - Icon container: Smooth spring scale and color shift to `#92CC64` / `#171916`.
- **Profile Visual Synergy**:
  - Frame the dual-layer portrait (`ProfileVisual`) with ambient radial glow and verify responsive alignment alongside the 4 differentiators on desktop (`grid-cols-12`) and mobile (stacked).

---

## 4. Relevant Documentation & Standards

- **Design Tokens**: [`docs/05-design-system/DESIGN.md`](../../05-design-system/DESIGN.md) & [`docs/05-design-system/specifications/design-tokens.md`](../../05-design-system/specifications/design-tokens.md).
- **Motion Guidelines**: [`docs/05-design-system/specifications/motion-system.md`](../../05-design-system/specifications/motion-system.md) (60 FPS, GPU-composited, `prefers-reduced-motion` compliance).
- **Quality & Performance**: [`docs/06-performance-quality/specifications/performance-budgets.md`](../../06-performance-quality/specifications/performance-budgets.md) (Lighthouse $\ge 95$, zero layout shift).
- **Authority**: [`docs/DOCUMENTATION_AUTHORITY.md`](../../DOCUMENTATION_AUTHORITY.md) & [`docs/ORCHESTRATOR.md`](../../ORCHESTRATOR.md).

---

## 5. Affected Files

| Action | Path | Reason |
| :--- | :--- | :--- |
| **Modify** | `src/components/Navbar.tsx` | Add continuous ambient dot matrix background across header region matching Hero. |
| **Modify** | `src/components/WhyWorkWithMe.tsx` | Delete `DIFFÉRENCIATION STRATÉGIQUE` badge; connect `useScrollReveal`; elevate typography and bento cards. |
| **Modify** | `src/data/portfolioData.ts` | Clean up `whyWork.label` to empty string in FR and EN. |
| **Modify** | `docs/history/CHANGELOG.md` | Record Version 2.8 updates. |

---

## 6. Architecture & Cross-Layer Impact

| Layer | Impact Analysis |
| :--- | :--- |
| **L02 Architecture** | Seamless visual continuity without introducing layout wrappers or altering route trees. |
| **L04 SEO** | All heading hierarchies (`h2`, `h3`) and semantic markup preserved; zero anchor disruption. |
| **L05 Design System** | Unified canvas background pattern and upgraded Executive Bento Card pattern documented. |
| **L06 Quality** | 100% test pass on multi-device resolution audit (320px–1280px) with 0px overflow. |

---

## 7. Ordered Implementation Steps

1. **Step 1: Header Continuous Dot Matrix Canvas**:
   - In `Navbar.tsx`, add an ambient background layer carrying the exact dot matrix pattern (`radial-gradient(#171916 0.75px, transparent 0.75px)`, `32px 32px`, `opacity-[0.35]`) spanning from `top: 0` behind the floating pill.
   - Coordinate with Hero so the grid pattern connects with zero seam.
2. **Step 2: Strip Section Badge in `WhyWorkWithMe`**:
   - Remove `t.label` badge markup from `src/components/WhyWorkWithMe.tsx`.
   - Update `src/data/portfolioData.ts` to clear `whyWork.label`.
3. **Step 3: Executive Profile Redesign (`WhyWorkWithMe`)**:
   - Integrate `useScrollReveal` hook.
   - Refactor the editorial headline and narrative paragraphs into an executive manifesto block with green accent border.
   - Upgrade the 4 differentiator cards into luxury bento glass cards with micro-badges, hover elevation, and spring animations.
4. **Step 4: Build & Docker Deployment**:
   - Run `npx tsc --noEmit` and `npm run build`.
   - Deploy build to Docker container `portfolio_frontend` and reload Nginx.
5. **Step 5: Multi-Device Resolution & Overflow Verification**:
   - Run Playwright test suite verifying 0px overflow across all 6 viewports (320px, 360px, 390px, 412px, 768px, 1280px).
   - Verify that the badge is completely gone and animations render smoothly.
6. **Step 6: Documentation & Ecosystem Synchronization**:
   - Update `docs/history/CHANGELOG.md` (v2.8) and plan status to `IMPLEMENTED`.
   - Run `validate_docs.py` (confirm 19/19 checks pass).

---

## 8. Validation Commands & Acceptance Criteria

```powershell
# 1. Typecheck & Build
npx tsc --noEmit
npm run build

# 2. Automated Multi-Device Verification (320px to 1280px)
node scratch/audit_all_resolutions.cjs
node scratch/test_homepage_luxury_enhancements.cjs

# 3. WEE Documentation Ecosystem Validation
python "C:\Users\HP\.gemini\config\skills\wee-bootstrap\scripts\validate_docs.py" --docs docs
```

**Acceptance Criteria**:
- Header background carries the exact matching dot matrix pattern as the Hero with zero seam.
- `DIFFÉRENCIATION STRATÉGIQUE` / `STRATEGIC DISTINCTION` badge is completely eliminated.
- `WhyWorkWithMe` renders with executive typography, staggered entrance animations, and luxury bento cards.
- **0px horizontal overflow** across all 6 resolutions (320px, 360px, 390px, 412px, 768px, 1280px).
- Zero TypeScript errors and 19/19 WEE documentation checks passed.

---

## 9. Risks, Open Decisions & Rollback

- **Grid Alignment Risk**: Header and Hero dot patterns must share the same `backgroundSize` (`32px 32px`) and background positioning (`top left`) to prevent visual moiré or mismatch.
  - *Mitigation*: Use identical CSS rules (`radial-gradient(#171916 0.75px, transparent 0.75px) 0 0 / 32px 32px`) on both layers.
- **Rollback**: Clean revert via git checkout if needed.

---

Reply **approve**, **approve with changes: …**, or **plan only**.
