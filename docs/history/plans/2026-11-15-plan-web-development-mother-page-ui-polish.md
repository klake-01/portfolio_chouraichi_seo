# Plan: Web Development Mother Page UI/UX Refinement & Visual Cadence (`/web-development/`)

**Date:** 2026-11-15  
**Status:** IMPLEMENTED  
**Authority:** [docs/ORCHESTRATOR.md](../../ORCHESTRATOR.md) · WEE Layer 05 (Design System) & Layer 04 (SEO Engineering)  
**Mode:** Task (Plan only — Stop and wait for approval)  

---

## 1. Task Overview & User Directives

Refine the UI/UX, typography, iconography, and section backgrounds of the Web Development Mother Page (`/web-development/` & `/en/web-development/`) to match the exact aesthetic, background rhythm, and animation quality of the canonical SEO mother pages ([SeoMoroccoPage.tsx](../../../src/pages/SeoMoroccoPage.tsx)).

### Key Directives to Address:
1. **Hero Value Indicators (No AI Icons):** Replace the generic checkmark/shield/zap chips with the clean, authoritative micro-typography grid used in `SeoMoroccoPage.tsx` (bold headline + muted sub-label, zero generic icons).
2. **Stats & KPI Strip (No Black Background):** Eliminate the dark `#171916` background. Replace with `bg-white border-y border-[#E8EAE5]`, large forest green numbers (`text-[#276A3C]`), bold obsidian titles, and muted descriptions.
3. **Engineering Protocol / Methodology (Enhanced UI & Motion):** Elevate the 5-phase protocol with interactive hover states, subtle elevation (`hover:-translate-y-1 hover:shadow-lg`), mint green step badges (`PHASE 01`), and connecting guide rails.
4. **Final CTA Conversion Banner (Full SEO Page Atmosphere):** Rebuild the final CTA into an obsidian island card (`#171B19`) with radial ambient glow, dual corner light flares (`#92CC64`/`#7DB950`), a dotted matrix canvas overlay (`28px 28px`), a pulsing status badge, and reassurance guarantees.
5. **Hero Secondary CTA (No Prices):** Remove price numbers (`dès 3 900 DH` / `from $420`) from the hero button label. Use clean action verbs: *"Consulter les Tarifs & Forfaits"* (FR) / *"Explore Development Pricing"* (EN).
6. **Strict Two-Color Background Cadence & Spacing:** Re-align all page section paddings and establish an alternating 2-background rhythm throughout the entire body:
   - **Color A:** Warm Canvas (`#FAFAF8`)
   - **Color B:** Crisp White (`#FFFFFF`) with subtle top/bottom borders (`border-y border-[#E8EAE5]`).

---

## 2. Current State vs Target State

| Section / Element | Current State | Target State (Mirrored from `SeoMoroccoPage.tsx`) |
|---|---|---|
| **Hero Indicators** | Has icon chips (`CheckCircle2`, `ShieldCheck`, `Zap`) styled like generic AI badges. | Clean 3-column micro-typography grid with title (`100% Code Propriétaire`, `Conformité CNDP Loi 09-08`, `Score PageSpeed 95+`) and sub-label (`Zéro abonnement mensuel`, etc.). Zero generic icons. |
| **Hero Secondary CTA** | Button contains price tag: `Tarifs Création Site Web (dès 3 900 DH)`. | Zero prices in CTA button: `Consulter les Tarifs & Forfaits` (FR) / `Explore Development Pricing` (EN). |
| **Stats Strip** | Dark obsidian container `bg-[#171916]` with green text. | White ribbon `bg-white border-y border-[#E8EAE5]`, large forest green numbers `text-[#276A3C]`, obsidian titles, and muted descriptions. |
| **5-Phase Protocol** | Simple static cards with basic borders. | High-finish interactive step cards (`hover:-translate-y-1 hover:border-[#92CC64] hover:shadow-lg transition-all duration-300`), phase badges (`PHASE 01` to `PHASE 05`), and connecting guide accents. |
| **Final CTA Section** | Flat dark section with basic text. | Complete obsidian island card (`#171B19 rounded-3xl p-8 sm:p-14 shadow-2xl border border-white/10`), dual corner flares, dotted matrix canvas overlay, pulsing badge, and reassurance guarantees. |
| **Section Backgrounds** | Disjointed dark/light blocks. | Harmonious alternating cadence between `#FAFAF8` (Canvas) and `#FFFFFF` (White with `border-y border-[#E8EAE5]`). |

---

## 3. Strict Two-Color Background Cadence Specification

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ SECTION                             │ BACKGROUND COLOR │ BORDERS           │
├─────────────────────────────────────┼──────────────────┼───────────────────┤
│ 1. Breadcrumbs & Hero Section       │ #FAFAF8 (Canvas) │ None              │
│ 2. Stats & KPI Strip                │ #FFFFFF (White)  │ border-y #E8EAE5  │
│ 3. Market Friction / Bottlenecks    │ #FAFAF8 (Canvas) │ None (White cards)│
│ 4. Service Typologies & Solutions   │ #FFFFFF (White)  │ border-y #E8EAE5  │
│ 5. 5-Phase Engineering Protocol     │ #FAFAF8 (Canvas) │ None (White cards)│
│ 6. Verified Case Study              │ #FAFAF8 (Canvas) │ White island card │
│ 7. Regional Moroccan Coverage       │ #FFFFFF (White)  │ border-y #E8EAE5  │
│ 8. Sibling Disciplines              │ #FAFAF8 (Canvas) │ None              │
│ 9. Section 8 Mint Pricing Card      │ #FAFAF8 (Canvas) │ Mint gradient box │
│ 10. FAQ Accordion                   │ #FFFFFF (White)  │ border-y #E8EAE5  │
│ 11. Final CTA Conversion Hub        │ #FAFAF8 (Canvas) │ Obsidian card     │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Affected Files

| Action | Path | Reason |
|---|---|---|
| **Modify** | `src/pages/WebDevelopmentPage.tsx` | Complete visual polish: hero indicators, white stats strip, animated 5-phase protocol, full atmospheric final CTA banner, zero prices in hero button, strict two-color cadence. |
| **Modify** | `scripts/seoPlugin.ts` | Ensure static prerender HTML matches the refined Hero button and typography. |
| **Do not touch** | `src/router/*`, `nginx.conf`, `website-inventory.xlsx` | Routing, metadata, and inventory are already validated. |

---

## 5. Implementation Steps (Phased Execution)

### Phase 1: Hero Section Refinement
- Update Hero Secondary CTA label:
  - French: `Consulter les Tarifs & Forfaits`
  - English: `Explore Development Pricing`
  - Remove all price numbers from the button.
- Refactor the 3 Hero Value Indicators into clean micro-typography:
  - Column 1: `Code 100% Propriétaire` / `Zéro abonnement mensuel captif`
  - Column 2: `Conformité CNDP Loi 09-08` / `Protection des données & RGPD`
  - Column 3: `Score PageSpeed 95+` / `Fluidité 60 FPS garantie`
  - Remove generic check/shield/zap icons.

### Phase 2: White Stats Strip
- Change section from `bg-[#171916]` to `bg-white py-12 border-y border-[#E8EAE5]`.
- Numbers: `text-4xl sm:text-5xl font-black text-[#276A3C] tracking-tight mb-1`.
- Labels: `text-sm font-bold text-[#171916] mb-1`.
- Descriptions: `text-xs text-[#525650] leading-relaxed`.

### Phase 3: Animated 5-Phase Engineering Protocol
- Style each card with `bg-[#FAFAF8] p-6 sm:p-7 rounded-3xl border border-[#E8EAE5] flex flex-col justify-between hover:border-[#92CC64] hover:shadow-lg hover:-translate-y-1 transition-all duration-300`.
- Badge: `text-xs font-mono font-bold text-[#7DB950] tracking-wider mb-4` (`PHASE 01` to `PHASE 05`).
- Heading: `text-base font-bold text-[#171916] mb-3`.
- Description: `text-xs text-[#525650] leading-relaxed`.

### Phase 4: Final CTA Conversion Hub with Full Ambient Atmosphere
- Rebuild the final CTA section container:
  - Outer: `py-16 md:py-24 max-w-6xl mx-auto px-4 sm:px-6 md:px-8 w-full`.
  - Inner card: `bg-[#171B19] rounded-3xl p-6 sm:p-12 md:p-16 text-center text-white relative overflow-hidden shadow-[0_24px_60px_rgba(23,25,22,0.25)] border border-white/10`.
  - Ambient radial glow: `w-[500px] h-[300px] bg-[#92CC64]/10 rounded-full blur-[100px]`.
  - Corner flares: `-top-24 -right-24` and `-bottom-24 -left-24` with `bg-[#92CC64]/20` and `bg-[#7DB950]/16`.
  - Dotted matrix canvas overlay: `radial-gradient(#FAFAF8 0.75px, transparent 0.75px)` with `backgroundSize: 28px 28px` at `opacity-[0.14]`.
  - Pulsing status badge: `bg-white/5 border border-white/10 text-[#92CC64]` with pulsing dot.
  - Buttons: Canonical `<Button variant="primary" size="lg" withGlow={true}>` + secondary consultation link.
  - 3 Reassurance Guarantees with dot separators: `Échange direct sans intermédiaire commercial` · `Diagnostic préliminaire de faisabilité` · `Sans engagement de durée`.

### Phase 5: Build, Docker Deployment & Playwright Verification
- Run `npm run lint` and `npm run build`.
- Deploy to Docker `portfolio_frontend`.
- Run Playwright responsive test (`scratch/test_web_dev_playwright.cjs`).
- Run `validate_docs.py`.

---

## 6. Verification Test Matrix

```
+---------------------------------------------------------------------------------------+
| VERIFICATION TEST MATRIX                                                              |
| 1. Hero Indicators     : Clean micro-typography grid, zero generic AI icons           |
| 2. Hero Secondary CTA  : Zero price numbers in button text                            |
| 3. Stats Strip         : bg-white with border-y border-[#E8EAE5], green numbers       |
| 4. 5-Phase Protocol    : Interactive hover states, phase badges, enhanced UI          |
| 5. Final CTA Hub       : Ambient glow, corner flares, dotted matrix, pulsing badge    |
| 6. Two-Color Cadence   : Strict alternating #FAFAF8 / #FFFFFF rhythm throughout      |
| 7. Responsiveness      : 0px horizontal overflow across 360px, 390px, and 1280px      |
| 8. Doc Integrity       : validate_docs.py -> PASS (0 errors, 0 warnings)              |
+---------------------------------------------------------------------------------------+
```

---

## 7. Next Actions

In strict compliance with `/wee-orchestrator`, **no code has been altered yet**.  
Please reply to approve this plan or specify any adjustments.
