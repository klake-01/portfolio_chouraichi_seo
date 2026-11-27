# Performance Governance Rules

| Document Metadata | Details |
|---|---|
| Document Type | Performance Governance Specification |
| Layer | 06 — Performance, Quality & Maintenance Engineering |
| Status | APPROVED |
| Version | 1.0 |
| Scope | Core Web Vitals, budgets, animation frame rates, bundle caps |

---

## 1. Core Principles

1. **Sub-Second Performance by Default:** Every page must render its primary content (LCP) in under **1.2 seconds** on simulated 4G mobile devices and under **600ms** on desktop.
2. **Smooth 60 FPS Animations:** Visual effects, mouse interactions, and keyframe motions must never drop below 60 frames per second on standard hardware.
3. **Zero Main-Thread Locking:** Heavy JavaScript executions (TBT > 150ms) are strictly prohibited. Animations must execute via GPU-composited properties (`transform`, `opacity`) without triggering layout reflows (`width`, `height`, `top`, `margin`).
4. **Zero Layout Shifts:** Cumulative Layout Shift (CLS) must strictly equal **0.00**. All image, video, and visual containers must enforce static aspect ratios (`aspect-[3/2]`, explicit `width` and `height`).

---

## 2. Quantitative Performance Budgets

| Metric | Mobile (Simulated 4G) | Desktop (Broadband) | Enforcement Action |
|---|---|---|---|
| **LCP (Largest Contentful Paint)** | `< 1.2s` | `< 0.6s` | CI Warning at 1.5s, Build Fail at 2.5s |
| **INP (Interaction to Next Paint)** | `< 100ms` | `< 50ms` | Profiling mandatory if > 150ms |
| **CLS (Cumulative Layout Shift)** | `0.00` | `0.00` | Zero tolerance: any CLS > 0.05 blocks release |
| **FCP (First Contentful Paint)** | `< 0.9s` | `< 0.4s` | CI Warning at 1.2s |
| **TBT (Total Blocking Time)** | `< 100ms` | `< 30ms` | CI Warning at 150ms |
| **Initial JavaScript Bundle (Gzip)** | `< 120 kB` | `< 120 kB` | Build fails if entry chunk > 150 kB gzip |
| **Initial CSS Bundle (Gzip)** | `< 25 kB` | `< 25 kB` | Build fails if CSS > 35 kB gzip |
| **Total Route Weight (Initial)** | `< 450 kB` | `< 750 kB` | Warning if initial payload > 500 kB |

---

## 3. High-Animation Performance Directives

To achieve fluid, high-end interactive animations without degrading page performance or Core Web Vitals:

1. **Compositor-Only Animation Rule:**
   Animations must strictly animate CSS properties handled exclusively by the GPU compositor:
   - Allowed: `transform` (`translate3d`, `scale`, `rotateX`, `rotateY`), `opacity`, `filter` (`backdrop-filter`).
   - Forbidden in Keyframes: `width`, `height`, `top`, `left`, `margin`, `padding`, `box-shadow` (unless layered via pseudo-elements).
2. **Animation Throttling with `requestAnimationFrame`:**
   High-frequency event listeners (`mousemove`, `scroll`, `resize`) must never trigger React re-renders or direct style calculations synchronously. All DOM/CSS variable updates must be scheduled via `requestAnimationFrame`:
   ```typescript
   let ticking = false;
   const onMouseMove = (e: MouseEvent) => {
     if (!ticking) {
       window.requestAnimationFrame(() => {
         updateTransform(e);
         ticking = false;
       });
       ticking = true;
     }
   };
   ```
3. **Respect Reduced Motion:**
   Whenever `prefers-reduced-motion: reduce` evaluates to true:
   - Disable 3D tilt, continuous floating, and auto-scrolling carousels.
   - Instantly transition to target resting states (`duration: 0.01ms`).
4. **Mobile & Low-Power Throttling:**
   Disable hardware-intensive 3D mouse tracking on touch devices (`(pointer: coarse)`) or screens `< 768px`.
5. **Content Visibility for Below-the-Fold Sections:**
   Apply `content-visibility: auto` and `contain-intrinsic-size: auto 700px` on all below-the-fold landing page sections to skip layout and paint phases during initial page load.
