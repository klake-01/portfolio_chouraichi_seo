# Frontend Architecture

**Last verified:** 2026-11-14

## 1. Rendering Strategy

The portfolio utilizes a **Static Site Generation + Client-Side Hydration (SSG + CSR)** hybrid architecture:

| Stage | Mechanism | Execution | Purpose |
|---|---|---|---|
| **Build Time (SSG)** | `scripts/seoPlugin.ts` (Vite Plugin) | Node.js | Compiles static `index.html` files for 40+ localized routes in `dist/` with canonical tags, hreflangs, and JSON-LD schemas. |
| **First Contentful Paint (FCP)** | Static HTML & CSS | Browser | Instant rendering of semantic DOM, preloaded hero WebP images, and web fonts. |
| **Hydration & Interactivity (CSR)** | React 19 Client Root | Browser | Mounts React onto `#root`, initializes event handlers, glow pointer events, and client routing. |
| **Subsequent Navigation** | Client-Side Transition | Browser | `parseRoute()` intercepts URL changes, dynamically swapping lazy page components without full browser page reloads. |

## 2. Styling System — Tailwind CSS v4

- Configured via `@tailwindcss/vite` without legacy `tailwind.config.js`.
- Root directives and CSS custom properties reside in `src/index.css`:
  - `--brand-green`: `#92CC64` (Flagship primary accent)
  - `--brand-green-hover`: `#7DB950`
  - `--brand-green-soft`: `#EBF6E4`
  - `--bg-main`: `#FAFAF8` (Editorial soft cream background)
  - `--dark-surface`: `#171B19` (Obsidian high-contrast elements)
  - `--text-primary`: `#171916` (WCAG AAA >= 9.5:1 on light backgrounds)
- **Content Visibility Optimization:** Below-the-fold sections use `.cv-auto` (`content-visibility: auto; contain-intrinsic-size: auto 700px;`) in `src/index.css:165` to defer rendering and offload main-thread layout work.

## 3. Bundle Splitting & Asset Optimization

In `vite.config.ts:25-41`, Rollup manual chunks isolate heavy vendor libraries into cached static bundles:
- `vendor-react`: `react`, `react-dom`
- `vendor-motion`: `motion`
- `vendor-icons`: `lucide-react`
- Application code is split into granular lazy chunks via `React.lazy()` in `src/App.tsx:18-103`.

## 4. Accessibility & Motion

- **Contrast:** Strict compliance with WCAG 2.2 AA / AAA standards across all typography and CTA buttons.
- **Reduced Motion:** Fully integrated `@media (prefers-reduced-motion: reduce)` block in `src/index.css:75-85` clamping animations to `0.01ms` and suppressing cursor glow.
- **Keyboard Navigation:** Explicit visible focus rings (`focus-visible:ring-2 focus-visible:ring-[#92CC64]`) on buttons and navigation links.
