# Component Rules

**Last verified:** 2026-11-14

## 1. Atomic Tier Boundaries

```
[Tier 1: Primitives]     ──> src/components/ui/Button.tsx, BrandLogo.tsx
[Tier 2: Visual Mockups] ──> src/components/*Visual.tsx (LaptopVisual, SeoHeroVisual)
[Tier 3: Organisms]      ──> Hero, ServicesSection, ProblemSection, FaqSection, CtaSection
[Tier 4: Layout Shells]  ──> Navbar, Footer, LegalLayout
[Tier 5: Page Templates] ──> SeoStrategyPage, TechnicalSeoPage, SeoAuditPage, etc.
```

## 2. Canonical Primitive Rule: `<Button />` (`src/components/ui/Button.tsx`)
All actionable buttons across the entire website must instantiate the canonical `Button` component:
- **Variants:**
  - `primary`: Flagship green gradient (`from-[#9DE06A] via-[#92CC64] to-[#80BD52]`) with subtle tactile shadow and fine pointer radial glow.
  - `secondary`: Crisp white background with subtle border (`border-[#E0E2DD]`).
  - `darkSecondary`: Obsidian glass (`bg-white/[0.08] backdrop-blur-md border-white/20`).
  - `tertiary`: Soft green pill (`bg-[#EBF6E4] text-[#171916] border-[#C8E5B4]`).
  - `ghost`: Transparent hover pill.
  - `link`: Inline text link.
- **Sizes:** `lg` (`h-14`), `md` (`h-12`), `sm` (`h-10`), `xs` (`h-8`).
- **Interaction Standards:**
  - Directional arrow hover animation (`horizontal`: `group-hover:translate-x-1.5`, `diagonal`: `group-hover:translate-x-1 group-hover:-translate-y-1`).
  - Physical active spring press: `active:scale-[0.98]`.
  - Accessible visible focus ring: `focus-visible:ring-2 focus-visible:ring-[#92CC64]`.

## 3. Mandatory Component State Matrix
Every interactive component must declare explicit styles for all six states:
1. **Default:** Stable resting appearance.
2. **Hover:** Smooth hardware-accelerated transition (`duration-200 ease-out`).
3. **Focus-Visible:** Prominent 2px green focus ring for keyboard navigation.
4. **Active / Pressed:** Physical tactile response (`scale-[0.98]`).
5. **Loading:** Spinner replacement maintaining exact container dimensions (zero layout shift).
6. **Disabled:** Reduced opacity (`opacity-50 pointer-events-none cursor-not-allowed`).
