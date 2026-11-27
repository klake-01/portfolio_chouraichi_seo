# Design System Governance Rules

**Last verified:** 2026-11-14

## 1. The Token Primacy Rule
1. **Zero Hardcoded Arbitrary Hex Colors:** Developers and AI agents must use defined CSS custom properties and theme tokens. Writing arbitrary hex colors in component files (e.g. `bg-[#92cc64]`) is deprecated in favor of governed tokens (`var(--brand-green)` or Tailwind classes mapped to tokens).
2. **Standard Brand Palette:**
   - Primary Accent: `--brand-green` (`#92CC64`)
   - Accent Hover: `--brand-green-hover` (`#7DB950`)
   - Accent Soft (Badges & Pills): `--brand-green-soft` (`#EBF6E4`)
   - Accent Pale: `--brand-green-pale` (`#F4FAF0`)
   - Accent Border: `--brand-green-border` (`#C8E5B4`)
   - Main Editorial Surface: `--bg-main` (`#FAFAF8`)
   - Secondary Editorial Surface: `--bg-secondary` (`#F1F2EE`)
   - High-Contrast Obsidian Surface: `--dark-surface` (`#171B19`)
   - Card Background: `--card-bg` (`#FFFFFF`)
   - Primary Text: `--text-primary` (`#171916`) (WCAG AAA >= 9.5:1)
   - Secondary Text: `--text-secondary` (`#525650`) (WCAG AA >= 5.5:1)
   - Muted Text: `--text-muted` (`#72776E`)

## 2. Component Reusability Standards
1. **The Canonical Component Mandate:** If a shared component already exists (e.g. `Button.tsx`, `Navbar.tsx`, `Footer.tsx`), creating a local ad-hoc duplicate is strictly prohibited.
2. **Variance Over Duplication:** If a component requires a stylistic variation (such as an inverted button or a card with different padding), extend the component's `variant` prop rather than duplicating the JSX file.
3. **The 500-Page Scale Constraint:**
   - To build 500+ future SEO child pages, programmatic pages, and articles efficiently, developers must utilize the **Mother Page Formula Template** (`docs/05-design-system/page-patterns/mother-page-blueprint.md`).
   - Content, metrics, and copy are passed as structured typed data; the UI layout remains identical and consistent across the entire portfolio.
