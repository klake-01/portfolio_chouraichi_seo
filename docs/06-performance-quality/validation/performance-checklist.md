# Performance Quality Assurance Checklist

| Document Metadata | Details |
|---|---|
| Document Type | Quality Assurance Checklist |
| Layer | 06 — Performance, Quality & Maintenance Engineering |
| Status | APPROVED |
| Version | 1.0 |
| Scope | Pre-deployment performance gating, CWV, bundle inspection |

---

## 1. Bundle & Asset Budgets

- [ ] **Initial JS Bundle:** Total uncompressed entry bundle (`vendor-react` + `index.js`) < 450 kB (gzip < 120 kB).
- [ ] **Initial CSS Bundle:** Compiled `index.css` < 120 kB uncompressed (gzip < 25 kB).
- [ ] **No Dead Libraries:** Verified that `"motion"` and non-runtime packages are excluded from the production client build.
- [ ] **Tree-Shaking:** Confirmed that `lucide-react` imports are named and tree-shaken.

---

## 2. Core Web Vitals Gating

- [ ] **LCP (Largest Contentful Paint):** `< 1.2s` on mobile (tested via throttled 4G), `< 0.6s` on desktop.
- [ ] **CLS (Cumulative Layout Shift):** Strictly `0.00`. Every hero visual, video, and image container enforces explicit aspect ratios (`aspect-[3/2]`).
- [ ] **INP (Interaction to Next Paint):** `< 100ms`. Smooth tactile feedback without main thread blocking.
- [ ] **FCP (First Contentful Paint):** `< 0.9s`. Text rendered without invisible font flashes (FOIT).

---

## 3. High Animation & Visual Performance

- [ ] **GPU-Only Keyframes:** All animated properties use `transform` or `opacity`. Zero animations on `width`, `height`, `top`, or `margin`.
- [ ] **Event Throttling:** 3D mouse tracking updates use `requestAnimationFrame` debouncing; no direct synchronous style calculations during rapid cursor movement.
- [ ] **Touch & Mobile Awareness:** 3D tilt tracking disabled on touch devices (`pointer: coarse`) and viewports `< 768px`.
- [ ] **Reduced Motion Support:** All transitions and continuous animations collapse to `0.01ms` when `prefers-reduced-motion: reduce` is enabled.

---

## 4. Prerendering & Network Delivery

- [ ] **Route-Specific Preloads:** Preload tags in `<head>` point strictly to the active route's LCP hero image, not the homepage laptop visual.
- [ ] **Local Font Hosting:** Fonts served locally as WOFF2 with `font-display: swap` to eliminate external Google Fonts roundtrips.
- [ ] **Content Visibility:** Below-the-fold sections apply `content-visibility: auto` to skip off-screen rendering on initial mount.
