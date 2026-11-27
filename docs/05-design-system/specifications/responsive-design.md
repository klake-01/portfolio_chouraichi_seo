# Responsive Design Specification

| Document Metadata | Details |
|---|---|
| Document Type | Design System Technical Specification |
| Layer | 05 — Design System & UI/UX Engineering |
| Status | APPROVED |
| Version | 1.0 |
| Scope | Multi-device layout, breakpoints, fluid typography, touch ergonomics, overflow prevention |

---

## 1. Responsive Philosophy

The website operates on a strict **Mobile-First Responsive Architecture**. Every CSS rule begins with the base (mobile) presentation, with progressive enhancements layered on at standardized min-width media queries (`sm:`, `md:`, `lg:`, `xl:`, `2xl:`).

### Core Directives
1. **Zero Horizontal Overflow:** Absolutely zero horizontal scroll (`overflow-x: hidden` on viewport, no fixed-width elements exceeding `100vw`) across all screens down to **320px width**.
2. **Device Agnostic Ergonomics:** Content reflows seamlessly from narrow budget smartphones (320px) to ultra-wide desktop monitors (2560px).
3. **Readable Hierarchy:** No text element renders below **14px** on mobile or **16px** for primary body text.

---

## 2. Breakpoint Grid

The responsive grid relies on standard Tailwind CSS breakpoints aligned with real device analytics:

| Prefix | Min Width | Target Device Category | Layout Behavior |
|---|---|---|---|
| *(base)* | `0px` | Small mobile (iPhone SE, budget Android 320px–374px) | 1-column stack, full-width cards, collapsed nav |
| `sm` | `640px` | Large mobile / phablets (iPhone Pro Max, Pixel) | 1-column with wider margins, 2-column small stats |
| `md` | `768px` | Tablets portrait (iPad, Galaxy Tab) | 2-column cards, expanded filters, tablet hero |
| `lg` | `1024px` | Tablets landscape, small laptops (MacBook Air 13") | Desktop header visible, 3-column bento grids |
| `xl` | `1280px` | Standard Desktop / Monitors (1080p full screens) | Max container constraint, dual-column hero with vectors |
| `2xl` | `1536px` | Large Desktop Displays (QHD, 4K downscaled) | Centered max-width canvas, generous white-space |

---

## 3. Container & Content Constraints

To prevent excessive line lengths on wide screens (which degrade reading speed and comprehension), content containers enforce strict max-width thresholds:

```html
<!-- Canonical Page Container -->
<div class="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
  <!-- Content -->
</div>
```

| Container Variant | Max Width | Primary Use Case |
|---|---|---|
| **Compact Reading** | `max-w-3xl` (768px) | Blog posts, technical documentation, long-form editorial |
| **Standard Page** | `max-w-5xl` (1024px) | FAQ sections, pricing comparisons, contact forms |
| **Full Dashboard / Grid** | `max-w-7xl` (1280px) | Mother Page sections, Bento grids, header/footer layout |
| **Unconstrained** | `w-full` | Full-bleed decorative backgrounds, stats ribbons |

---

## 4. Responsive Typography & Fluid Scaling

Typography scales dynamically using responsive utilities to ensure dramatic headlines on desktop without truncating or wrapping awkwardly on mobile:

| Element | Mobile (`< 768px`) | Tablet (`768px - 1023px`) | Desktop (`>= 1024px`) |
|---|---|---|---|
| **Hero H1** | `text-3xl` (30px / 1.2) | `text-4xl` (36px / 1.15) | `text-5xl lg:text-6xl` (48px–60px / 1.1) |
| **Section H2** | `text-2xl` (24px / 1.25) | `text-3xl` (30px / 1.2) | `text-4xl` (36px / 1.15) |
| **Card H3** | `text-xl` (20px / 1.3) | `text-xl` (20px / 1.3) | `text-2xl` (24px / 1.25) |
| **Body Large** | `text-base` (16px / 1.6) | `text-lg` (18px / 1.6) | `text-lg` (18px / 1.6) |
| **Body Base** | `text-sm` (14px / 1.5) | `text-base` (16px / 1.5) | `text-base` (16px / 1.5) |
| **Microcopy / Badges** | `text-xs` (12px / 1.4) | `text-xs` (12px / 1.4) | `text-sm` (14px / 1.4) |

---

## 5. Responsive Layout Transforms (The Mother Page Sections)

How each section in the 8-part Mother Page Section Formula responds to viewport changes:

### 5.1 Hero Section
- **Mobile (`< 1024px`):** Single column stack. Badge pill on top, H1, sub-headline, vertically stacked primary and secondary CTA buttons, followed by the hero graphic/mockup rendered underneath.
- **Desktop (`>= 1024px`):** 2-column grid (`grid grid-cols-12 gap-12 items-center`). Left 7 columns hold copy, trust badges, and horizontal CTA button group. Right 5 columns hold interactive architectural mockup / SVG diagram.

### 5.2 Stats Strip / KPI Cards
- **Mobile (`< 640px`):** 1-column stack or 2-column compressed grid. Numbers scaled to `text-3xl`.
- **Tablet / Desktop (`>= 640px`):** 3-column horizontal grid (`grid grid-cols-1 sm:grid-cols-3 gap-6`).

### 5.3 Bottlenecks & Friction Cards
- **Mobile:** 1-column vertical card stack.
- **Desktop:** 3 or 4-column cards grid with equal height (`items-stretch`).

### 5.4 Bento Diagnostic Grid
- **Mobile:** Linear single column (`col-span-1`).
- **Desktop:** 3-column asymmetric layout with featured diagnostic cards spanning 2 columns (`col-span-2`).

---

## 6. Overflow Prevention & Testing Rules

1. **No Fixed Widths:** Never use explicit pixel widths like `w-[500px]` without accompanying `max-w-full`.
2. **Pre-formatted Code & Tables:** Wrap all code blocks, data tables, and preformatted elements in an explicit horizontal scroll container:
   ```html
   <div class="w-full overflow-x-auto pb-2 scrollbar-thin">
     <table class="min-w-full">...</table>
   </div>
   ```
3. **Word Break:** Apply `break-words` or `hyphens-auto` to technical headings, slugs, and URLs to prevent overflowing phone viewports.
4. **Viewport Meta Tag:** Enforce standard HTML5 viewport declaration:
   ```html
   <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0" />
   ```

---

## 7. Responsive Verification Checklist

- [x] Tested at 320px viewport width (iPhone SE 1st gen) with 0 horizontal scroll.
- [x] Tested at 375px / 390px viewport width (modern standard iPhone/Pixel).
- [x] Tested at 768px viewport width (iPad portrait).
- [x] Tested at 1024px / 1280px (laptop / desktop).
- [x] Touch targets measure >= 44x44px on all mobile viewports.
- [x] Navigation drawer transitions smoothly and locks background body scroll when open.
