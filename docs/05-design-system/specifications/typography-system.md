# Typography System Specification

**Last verified:** 2026-11-14

## 1. Font Family Architecture

```css
/* Body & User Interface */
font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;

/* Display & Headings */
font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;

/* Numeric Data & Code */
font-family: 'JetBrains Mono', monospace;
```

### Font Loading Strategy (`index.html:65-83`):
- Preconnects to `https://fonts.googleapis.com` and `https://fonts.gstatic.com` with `crossorigin`.
- Non-blocking asynchronous loading via `<link rel="preload" as="style" ...>` and `onload="this.media='all'"`.
- `font-display: swap` prevents Flash of Invisible Text (FOIT).

## 2. Type Scale & Hierarchy

| Semantic Role | Desktop Class | Mobile Class | Font Weight | Tracking | Line Height |
|---|---|---|---|---|---|
| **H1 Display** | `text-4xl sm:text-5xl lg:text-6xl` | `text-3xl` | Bold (`700` / `800`) | `-0.025em` | `leading-[1.12]` |
| **H2 Section Heading** | `text-3xl sm:text-4xl` | `text-2xl` | Bold (`700`) | `-0.02em` | `leading-[1.2]` |
| **H3 Card Heading** | `text-xl sm:text-2xl` | `text-lg` | SemiBold (`600`) | `-0.015em` | `leading-[1.3]` |
| **H4 Feature Heading** | `text-lg sm:text-xl` | `text-base` | SemiBold (`600`) | `-0.01em` | `leading-snug` |
| **Body Large (Hero)** | `text-base sm:text-lg` | `text-sm` | Regular (`400`) | Normal | `leading-relaxed` |
| **Body Text** | `text-sm sm:text-base` | `text-sm` | Regular (`400`) | Normal | `leading-relaxed` |
| **Caption / Label** | `text-xs sm:text-sm` | `text-xs` | Medium (`500`) | `+0.02em` | `leading-normal` |
| **Overline Badge** | `text-[11px] sm:text-xs` | `text-[10px]` | Bold (`700`), Caps | `+0.05em` | `leading-none` |
| **Tabular Metrics** | `text-2xl sm:text-3xl` | `text-xl` | Bold (`700`), Mono | Tabular | `leading-none` |

## 3. Leading and Tracking Rules
- Large headings must apply tight letter spacing (`tracking-tight` or `-0.025em`) to maintain editorial elegance.
- Small uppercase overlines must apply wide tracking (`tracking-wider` or `+0.05em`).
- Tabular numeric figures (e.g. `98/100`, `1 500 DH`, `-68%`) use `.font-mono-numbers` to ensure consistent alignment.
