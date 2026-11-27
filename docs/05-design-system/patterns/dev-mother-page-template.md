# Design System Pattern: Web Development Mother & Silo Landing Page

| Document Metadata | Details |
|---|---|
| Document Type | Reusable Design System Pattern & Component Specification |
| Layer | 05 — Design System & UI/UX Engineering |
| Canonical Component | `src/templates/DevMotherPageTemplate.tsx` |
| Primary Implementation | `src/pages/WebDevelopmentPage.tsx` (`/web-development/` & `/en/web-development/`) |
| Target Scale | 500+ Web Development Silos, Regional Pages, and Tech Specializations |
| Status | APPROVED |

---

## 1. Pattern Overview

The **Web Development Mother & Silo Landing Page Pattern** provides a battle-tested, high-conversion UI/UX blueprint for all web development services. It is strictly engineered for:
1. **0px Horizontal Mobile Overflow** across all viewport sizes (320px, 360px, 390px, 1280px).
2. **Sub-100ms First Contentful Paint (FCP)** via zero render-blocking assets and asynchronous font loading.
3. **High Cognitive Trust & Conversion**: Senior B2B positioning, zero marketing fluff, and no generic AI iconography.

---

## 2. Invariable Design Rules & Tokens

Every future Web Development landing page built in this project **must adhere to these 6 strict invariants**:

### Rule 1: Two-Color Alternating Background Cadence
Middle sections must **never** introduce arbitrary dark background bands. The page body strictly alternates between two surfaces:
- **Canvas A (`#FAFAF8` - Warm Canvas):** Hero, Value Differentiation Matrix, Technology Stack, Methodology Protocol, Pricing Anchor Card, FAQ Accordion.
- **Canvas B (`#FFFFFF` - Crisp White with `border-y border-[#E8EAE5]`):** Stats & KPI Strip, Engineering Pillars, Moroccan Case Studies.
- **Final Conversion Island (`#171B19` - Atmospheric Obsidian):** Only the final conversion CTA at the very bottom uses the dark surface with radial green glow and 28px matrix overlay.

### Rule 2: Primary Button Token (`#99d868`)
All primary CTA buttons must utilize the canonical `<Button variant="primary">` token, featuring the `#99d868` luminous mint green gradient with `#171916` obsidian text.

### Rule 3: Micro-Typography Hero Indicators (Zero AI Icons)
Value indicators in the hero section must use a clean 3-column micro-typography grid with a top border (`border-t border-[#E8EAE5]`):
- **Title:** `text-xs uppercase tracking-wider font-bold text-[#171916]` (e.g., `100% CODE PROPRIÉTAIRE`).
- **Subtitle:** `text-xs text-[#525650] mt-0.5` (e.g., `Zéro abonnement SaaS, zéro verrouillage CMS`).
- **Icons:** Forbidden. Do not attach checkmarks, shields, or lightning bolt icon chips.

### Rule 4: Geographic Target Entity Styling
The primary geographic anchor in the `<h1>` (e.g., *Maroc* or *Morocco*) must feature:
1. Green gradient text: `bg-gradient-to-r from-[#276A3C] via-[#388E3C] to-[#4CAF50] bg-clip-text text-transparent`.
2. Hand-drawn curved SVG underline rendered behind the text with `text-[#99d868]`.

### Rule 5: Strict Pricing Separation Protocol
- **Hero Secondary CTA:** Must never contain raw price figures (`dès 3 900 DH` or `from $420`). Instead, it must use clean action verbs: *"Consulter les Tarifs & Forfaits"* (FR) / *"Explore Development Pricing"* (EN), linking to `/pricing/`.
- **On-Page Pricing:** Do not embed full interactive pricing calculators or raw tiered tables on the mother page. Use **Section 8: Light Mint Pricing Anchor Card** (`bg-gradient-to-br from-[#99d868]/15 via-[#FAFAF8] to-white border border-[#99d868]/40`) with a direct CTA to `/pricing/`.

### Rule 6: Absolute Zero Emojis Policy
No emojis are permitted in headings, body copy, bullet points, tags, or badges. Use formal typographical symbols or Lucide SVG icons exclusively.

---

## 3. Section Anatomy (10 Sequential Blocks)

```
┌────────────────────────────────────────────────────────────────────────┐
│ 1. HERO SECTION          (#FAFAF8) Breadcrumbs, H1 with SVG, Dual CTA, │
│                                    3-Col Micro-Typography Indicators   │
├────────────────────────────────────────────────────────────────────────┤
│ 2. STATS & KPI STRIP     (#FFFFFF + border-y) 3 Large #276A3C Numbers   │
├────────────────────────────────────────────────────────────────────────┤
│ 3. DIFFERENTIATION       (#FAFAF8) Technical Matrix Table vs Agencies  │
├────────────────────────────────────────────────────────────────────────┤
│ 4. 4 PILLARS             (#FFFFFF + border-y) Performance, CMI, CNDP   │
├────────────────────────────────────────────────────────────────────────┤
│ 5. TECH STACK BENTO      (#FAFAF8) React 19, TypeScript, Fastify, CMI  │
├────────────────────────────────────────────────────────────────────────┤
│ 6. CASE STUDIES          (#FFFFFF + border-y) 3 Quantified Client Proofs│
├────────────────────────────────────────────────────────────────────────┤
│ 7. 5-PHASE PROTOCOL      (#FAFAF8) PHASE 01-05 Badges, Hover Motion   │
├────────────────────────────────────────────────────────────────────────┤
│ 8. PRICING ANCHOR CARD   (#FAFAF8) Light Mint Card -> /pricing/ CTA   │
├────────────────────────────────────────────────────────────────────────┤
│ 9. FAQ ACCORDION         (#FAFAF8) 5 Technical Objections (Schema.org)│
├────────────────────────────────────────────────────────────────────────┤
│ 10. FINAL CONVERSION     (#171B19) Radial Glow, 28px Matrix, Guarantees│
└────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Component Usage

```tsx
import { DevMotherPageTemplate } from '@/src/templates/DevMotherPageTemplate';

export const MyNewDevSiloPage: React.FC<{ lang: 'fr' | 'en'; onNavigate: (path: string) => void }> = ({
  lang,
  onNavigate,
}) => {
  return (
    <DevMotherPageTemplate
      data={mySiloPageData}
      onNavigate={onNavigate}
    />
  );
};
```
