# Design Tokens Specification

**Last verified:** 2026-11-14

## 1. Color Palette Tokens

### 1.1 Brand Primary (Green)
```css
--brand-green: #92CC64;        /* Primary flagship green (brand accent, active CTAs) */
--brand-green-hover: #7DB950;  /* State hover */
--brand-green-pressed: #6BA33F;/* State active */
--brand-green-soft: #EBF6E4;   /* Badges, pill backgrounds, tertiary buttons */
--brand-green-pale: #F4FAF0;   /* Subtle tint backgrounds */
--brand-green-border: #C8E5B4; /* Accent borders */
```

### 1.2 Editorial Surfaces & Neutrals
```css
--bg-main: #FAFAF8;            /* Primary warm editorial canvas */
--bg-secondary: #F1F2EE;       /* Subtle section contrasts, callout cards */
--card-bg: #FFFFFF;            /* Pure white elevation cards */
--border-color: #E8EAE5;       /* Card and divider neutral border */
--dark-surface: #171B19;       /* High-contrast obsidian glass & dark banners */
```

### 1.3 High-Contrast Typography
```css
--text-primary: #171916;       /* Headings and primary body copy (WCAG AAA >= 9.5:1) */
--text-secondary: #525650;     /* Explanatory subtext, subtitles (WCAG AA >= 5.5:1) */
--text-muted: #72776E;         /* Labels, captions, metadata */
```

## 2. Border Radius Scale
- `rounded-lg`: `8px` (Inputs, small tags)
- `rounded-xl`: `12px` (Buttons, navigation pills)
- `rounded-2xl`: `16px` (Cards, bento grid items, feature callouts)
- `rounded-3xl`: `24px` (Large section containers, modals)
- `rounded-full`: `9999px` (Badges, avatar rings, scrollbar thumbs)

## 3. Elevation & Shadow Scale
- `shadow-xs`: `0 1px 2px rgba(23, 25, 22, 0.05)`
- `shadow-sm`: `0 1px 3px rgba(23, 25, 22, 0.08)`
- `shadow-md`: `0 4px 14px rgba(23, 25, 22, 0.06)`
- `shadow-button-primary`: `inset 0 1px 0 rgba(255,255,255,0.4), 0 2px 8px rgba(146,204,100,0.3), 0 8px 20px rgba(146,204,100,0.18)`
- `shadow-button-hover`: `inset 0 1px 0 rgba(255,255,255,0.5), 0 4px 14px rgba(146,204,100,0.42), 0 12px 28px rgba(146,204,100,0.26)`
- `shadow-modal`: `0 25px 50px -12px rgba(0, 0, 0, 0.25)`

## 4. Token Drift Audit
- Grep analysis revealed that certain legacy files contain hardcoded arbitrary Tailwind hex classes (`bg-[#FAFAF8]`, `text-[#171916]`).
- These represent **de-facto tokens** that match the official CSS variables exactly. A centralized Tailwind v4 `@theme` block will be formalized to allow direct class usage (`bg-brand-green`, `bg-canvas-main`).
