---
name: "Yassine Chouraichi — SEO & Web Engineering"
description: "Precision organic search architecture and high-performance bespoke React 19 web engineering"
colors:
  primary: "#92CC64"
  primary-hover: "#7DB950"
  primary-pressed: "#6BA33F"
  primary-soft: "#EBF6E4"
  primary-pale: "#F4FAF0"
  primary-border: "#C8E5B4"
  brand-deep: "#276A3C"
  neutral-bg: "#FAFAF8"
  neutral-bg-secondary: "#F1F2EE"
  card-bg: "#FFFFFF"
  border-color: "#E8EAE5"
  dark-surface: "#171B19"
  dark-surface-elevated: "#1E2320"
  text-primary: "#171916"
  text-secondary: "#525650"
  text-muted: "#72776E"
typography:
  display:
    fontFamily: "Plus Jakarta Sans, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif"
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif"
    lineHeight: 1.6
  mono:
    fontFamily: "JetBrains Mono, monospace"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
  3xl: "64px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: "14px 28px"
  button-secondary:
    backgroundColor: "{colors.card-bg}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: "12px 24px"
  card-elevated:
    backgroundColor: "{colors.card-bg}"
    rounded: "{rounded.xl}"
    padding: "24px 32px"
---

# Design System — Yassine Chouraichi Portfolio

**Location:** Mirrored from [`../../DESIGN.md`](../../DESIGN.md)  
**Governance Authority:** [docs/ORCHESTRATOR.md](../ORCHESTRATOR.md)  
**Layer:** Layer 05 (Design System & UI/UX Governance)

---

## Overview

The visual identity of Yassine Chouraichi combines high-precision editorial minimalism with tactile engineering depth. Designed to express uncompromised technical rigor, the aesthetic avoids both generic corporate SaaS templates ("AI slop") and chaotic decorative excesses. It achieves visual authority through crisp micro-typography, surgical spatial cadence, purposeful ambient radial lighting, and physical spring transitions.

## Colors

The palette operates on a disciplined contrast hierarchy between organic botanical greens and deep mineral darks:

- **Primary Brand Mint (`#92CC64`):** Flagship interaction color for primary CTA buttons, focus rings, and glowing highlights.
- **Deep Forest Green (`#276A3C`):** Authoritative high-contrast anchor (WCAG AAA compliant) for active indicators, section pill badges, and prominent numerals.
- **Editorial Canvases (`#FAFAF8` & `#FFFFFF`):** Alternating background rhythm across page sections. Off-white `#FAFAF8` prevents eye fatigue, while pure `#FFFFFF` elevates focused cards.
- **Obsidian Dark Surfaces (`#171B19` & `#171916`):** Reserved for technical deep-dive sections, method steppers, and executive closing CTAs, paired with subtle radial light flares.

## Typography

Typography establishes an immediate editorial voice:

- **Headings & Display (`Plus Jakarta Sans`):** Sharp, geometric, with tight tracking (`-0.025em`) and balanced word-breaks.
- **Body & Prose (`Inter`):** Neutral, exceptionally legible at small sizes, calibrated with comfortable line-height (`leading-relaxed` / 1.6) and high contrast (`#525650` & `#171916`).
- **Data, Code & Numerals (`JetBrains Mono`):** Tabular figures for pricing cards, metric counters, step badges, and technical tags (`font-variant-numeric: tabular-nums`).

## Layout

- **Strict Multi-Device Grid:** Mobile-first layout system guaranteeing **0px horizontal overflow** from 320px ultra-compact viewports up to 4K displays.
- **Section Padding Standard:** `py-12 md:py-16` or `py-16 md:py-24` on major sections, with inner containers calibrated to `px-4 sm:px-6 lg:px-8` and `max-w-6xl` or `max-w-7xl`.
- **Card Padding Standard:** `p-4 sm:p-8 md:p-12` on feature blocks to avoid edge crowding on narrow mobile devices.

## Elevation & Depth

- **Tactile Shadows:** Subtle, layered ambient shadows (`shadow-xs` / `shadow-[0_4px_20px_rgba(23,25,22,0.03)]`) rather than heavy blurred drops.
- **Interactive Cursor Glow:** Dynamic mouse-tracking radial spotlight (`cursor-glow-container`) on flagship cards and primary buttons that responds only to fine pointer devices.
- **Borders & Separators:** Soft mineral lines (`border-[#E8EAE5]`, hover: `border-[#C8E5B4]`) that delineate structure without creating visual noise.

## Shapes

- **Rounded Language:** `rounded-xl` (12px) for inputs and interactive controls, `rounded-2xl` (16px) for standard cards, `rounded-3xl` (24px) for major bento surfaces and hero containers, and `rounded-full` for status pills and category badges.
- **Boundary Discipline:** All sections containing decorative radial glow blobs must use `overflow-hidden` to prevent viewport scroll leakage.

## Components

- **Primary Button:** Gradient green surface (`from-[#9DE06A] via-[#92CC64] to-[#80BD52]`), dark high-contrast label (`#171916`), 1px translucent inset bevel, active scale transform (`active:scale-[0.98]`).
- **Interactive Price Estimator:** Multi-currency slider and add-on selectors updating instant project estimates with zero page reload.
- **Bento & Sibling Cards:** Asymmetric grid layouts grouping core deliverables, concrete timeline badges, and sibling service anchors.
- **Navbar & Mega-Menu:** Glassmorphism backdrop-blur floating navigation with dedicated mobile drawer featuring >= 44×44px touch targets.

## Do's and Don'ts

### Do
- Always enforce `sm:whitespace-nowrap` rather than rigid `whitespace-nowrap` on hero title underlines to allow safe mobile wrapping.
- Use explicit SVG icons from `lucide-react` with fixed dimensions (`w-4 h-4`, `w-5 h-5`).
- Maintain strict alternating background cadence between `#FAFAF8` and `#FFFFFF`.
- Keep touch targets >= 44×44px on all mobile links, buttons, and accordions.

### Don't
- **Never add emojis** anywhere in the navigation, headings, badges, or body text.
- Never add external URL diagonal arrows (`ArrowUpRight`) inside interactive buttons.
- Never let decorative ambient glow elements bleed past container boundaries.
- Never hardcode fixed pixel widths on text or container elements without responsive constraints.
