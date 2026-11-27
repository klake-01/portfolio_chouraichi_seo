# Spacing and Layout Specification

**Last verified:** 2026-11-14

## 1. Container Widths & Centering Standards

All page content is centered horizontally with standardized horizontal padding:

| Layout Context | Tailwind Class | Pixel Equivalent | Purpose |
|---|---|---|---|
| **Editorial Standard** | `max-w-6xl mx-auto px-6 sm:px-8` | `1152px` | Primary container for sections, hero, feature grids |
| **Wide View / Dashboard**| `max-w-7xl mx-auto px-6 sm:px-8` | `1280px` | Wide comparison tables, large bento layouts |
| **Reading / Form / Modal** | `max-w-xl` to `max-w-2xl` | `576px` – `672px` | Form containers, modal dialogs, legal article text |
| **Full Bleed Accent** | `w-full` | `100vw` | Trust strips, dark footer, background color bands |

## 2. Vertical Section Spacing Cadence
To establish a calm, premium visual rhythm, vertical padding follows strict multiples:
- **Standard Section Rhythm:** `py-16 md:py-24` (64px mobile, 96px desktop).
- **Hero Section:** `pt-28 pb-16 md:pt-36 md:pb-24` (accounts for fixed sticky navbar).
- **Dense Sub-sections:** `py-10 md:py-14` (CTA banners, trust strips).

## 3. Grid Systems & Column Splits
1. **The Hero Split (12 Columns):**
   - Left Column: `lg:col-span-6` or `lg:col-span-7` (H1, badge, copy, dual CTAs).
   - Right Column: `lg:col-span-6` or `lg:col-span-5` (Vector visual, laptop mockup, floating metric chips).
2. **The 3-Card KPI Strip:**
   - Class: `grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8`.
3. **The 4-Phase Method Grid:**
   - Class: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6`.
4. **The Bento Diagnostic Grid:**
   - Asymmetric 12-column layout with spans of `lg:col-span-4`, `lg:col-span-8`, and `lg:col-span-12`.
