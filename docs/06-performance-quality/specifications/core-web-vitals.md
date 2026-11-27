# Core Web Vitals Engineering Specification

| Document Metadata | Details |
|---|---|
| Document Type | Performance Engineering Specification |
| Layer | 06 — Performance, Quality & Maintenance Engineering |
| Status | APPROVED |
| Version | 1.0 |
| Scope | LCP, INP, CLS, FCP, TTFB, TBT optimization and animation telemetry |

---

## 1. Google Core Web Vitals Targets

Google evaluates search ranking signals based on three primary Core Web Vitals (CWV) plus three secondary diagnostic metrics. The website enforces internal thresholds stricter than Google's "Good" baseline:

| Metric | Full Name | Google "Good" | Internal Target | Business & SEO Impact |
|---|---|---|---|---|
| **LCP** | Largest Contentful Paint | `<= 2.5s` | **`<= 1.2s`** (Mobile) / **`<= 0.6s`** (Desktop) | Conversion rate & organic ranking factor |
| **INP** | Interaction to Next Paint | `<= 200ms` | **`<= 80ms`** | Mobile user responsiveness |
| **CLS** | Cumulative Layout Shift | `<= 0.10` | **`0.00`** (Zero shift) | User stability & accidental clicks |
| **FCP** | First Contentful Paint | `<= 1.8s` | **`<= 0.8s`** | Perceived page speed |
| **TTFB** | Time to First Byte | `<= 800ms` | **`<= 200ms`** (Edge CDN) | Server & caching efficiency |
| **TBT** | Total Blocking Time | `<= 200ms` | **`<= 80ms`** | Main thread CPU health |

---

## 2. In-Depth Metric Diagnostics & Engineering Solutions

### 2.1 Largest Contentful Paint (LCP)
- **LCP Element Identification:**
  - On the Homepage: The H1 headline text or the Laptop foreground image (`/silver-laptop-showing-search-console-dashboard.webp`).
  - On Mother Pages: The H1 headline text or the 3D Audit visual (`/pages_componente/page of technical seo/technical-seo-performance-audit.webp`).
- **Current Bottlenecks Detected:**
  1. `index.html` hardcodes preloading for the homepage laptop image across all subpages. Subpages download the wrong image first!
  2. The initial HTML `#root` is empty; the browser must wait for JavaScript execution to inject the `<img>` tag into the DOM.
- **Engineering Fixes Applied:**
  1. **Dynamic Preload Injection:** `seoPlugin.ts` injects the route-specific hero image into `<link rel="preload" as="image" fetchpriority="high">`.
  2. **Modern Image Formats:** Responsive WebP images: desktop ~109 KB, mobile ~58 KB with `fetchPriority="high"` and `decoding="async"`.
  3. **Zero Render-Blocking Fonts:** Local WOFF2 font self-hosting with `font-display: swap` to allow immediate text rendering.

### 2.2 Interaction to Next Paint (INP)
- **Primary Danger Zones:**
  - Navigation drawer open/close on mobile.
  - Quick Audit Modal opening and typing into inputs.
  - FAQ accordion expanding/collapsing.
  - 3D mouse tracking updates during continuous user movement.
- **Engineering Fixes Applied:**
  1. **Zero Main-Thread Blocking in Interactions:** Modal triggers use lightweight state updates. Focus management uses native `focus({ preventScroll: true })`.
  2. **Accordion Transitions:** Animate height using pure CSS transforms or CSS Grid `grid-template-rows: 0fr -> 1fr` rather than JavaScript-calculated height intervals.
  3. **Mouse Tracking Decoupling:** Event listeners update CSS variables via `requestAnimationFrame` without triggering React component re-renders.

### 2.3 Cumulative Layout Shift (CLS)
- **Current Performance:** **0.00 (Zero Shift)** achieved.
- **Enforcement Rules:**
  1. **Strict Aspect Ratio Reservation:** Hero visual containers enforce `aspect-[3/2]` via Tailwind, with explicit `width={1024}` and `height={682}` on the underlying `<img>` tags.
  2. **Font Fallback Matching:** Metric overrides (`ascent-override`, `descent-override`, `size-adjust`) ensure fallback system fonts match the dimensions of web fonts during swap, preventing text reflow shifts.
  3. **No Dynamic Ad or Content Insertion:** Dynamic banners or alerts must reserve their container height before loading content.

---

## 3. High Animation vs. Performance Reconciled

To prove that high visual animation does NOT compromise Core Web Vitals:

```
┌─────────────────────────────────────────────────────────────┐
│             HIGH ANIMATION + HIGH PERFORMANCE               │
├─────────────────────────────────────────────────────────────┤
│ • GPU Offloading: Transforms & Opacity on Compositor Thread │
│ • Zero CPU Thread Blocking during initial paint (LCP safe)  │
│ • Aspect-[3/2] bounding box fixed before images load (CLS 0)│
│ • requestAnimationFrame handles 60 FPS tilt (INP safe)      │
│ • prefers-reduced-motion halts transforms instantly (A11y)  │
└─────────────────────────────────────────────────────────────┘
```

By decoupling visual motion from the JavaScript main thread, the page delivers rich, interactive, 3D animations while maintaining perfect Core Web Vitals scores.
