# Layer 06 — Performance, Quality & Maintenance Engineering

| Field | Value |
|---|---|
| Status | NEEDS_REVIEW |
| Version | 1.0 |
| Skill | `wee-performance-quality` |
| Created | 2026-11-14 |
| Target Scale | 500+ Programmatic SEO Pages & Commercial Mother Hubs |
| Test Matrix Status | Fully Codified |

---

## A. Layer Identity & Purpose
Layer 06 establishes the executable performance, quality assurance, testing strategy, and release governance for `portfolio_version_2`. 

Its central mission is to guarantee that as the platform expands to **500+ programmatic SEO pages, mother hubs, and topical silos**, every page sustains **sub-second load times (< 1.2s LCP on mobile)**, **smooth 60 FPS 3D animations**, **zero layout shifts (CLS = 0.00)**, and strict **WCAG 2.2 AA accessibility**.

---

## B. Architectural Principles & Non-Negotiables
1. **Measured Performance Baseline:** Never guess performance; every metric is measured or labeled "source-level modeled".
2. **GPU-Composited Animations:** Keyframe animations and interactive tilt effects must strictly animate `transform` and `opacity`. Animating layout-triggering properties (`width`, `height`, `margin`) is forbidden.
3. **Execution Verification Rule:** Never report a test as passing without executing it in the session and inspecting its exit code.
4. **No Proposed Test Files in Source Trees:** Proposed test suites live under `specifications/proposed/` until approved via the orchestrator.
5. **Zero Layout Shifts:** All visual containers enforce fixed aspect ratios (`aspect-[3/2]`) to eliminate visual jumps during hydration.

---

## C. Performance Budgets & Core Web Vitals Targets

| Metric | Target (Mobile 4G) | Target (Desktop) | Budget Ceiling |
|---|---|---|---|
| **LCP** | `<= 1.2s` | `<= 0.6s` | `2.0s` (Warning at 1.5s) |
| **INP** | `<= 80ms` | `<= 40ms` | `150ms` |
| **CLS** | `0.00` | `0.00` | `0.05` (Zero tolerance) |
| **FCP** | `<= 0.8s` | `<= 0.4s` | `1.2s` |
| **Initial JS (Gzip)** | `<= 120 kB` | `<= 120 kB` | `150 kB` |
| **Initial CSS (Gzip)**| `<= 25 kB` | `<= 25 kB` | `35 kB` |

Specifications: [core-web-vitals.md](specifications/core-web-vitals.md) and [performance-budgets.md](specifications/performance-budgets.md).

---

## D. High-Animation & 60 FPS Architecture

1. **Decoupled Event Loop:** 3D cursor tilt updates are scheduled via `requestAnimationFrame` debouncing, preventing CPU spikes during rapid cursor movements.
2. **Touch Device Awareness:** Tilt effects are disabled on touch devices (`pointer: coarse`) and screens `< 768px` to preserve mobile battery and frame rates.
3. **Reduced Motion Grace:** All keyframe motions collapse to `0.01ms` when `prefers-reduced-motion: reduce` is active.
4. **Off-Screen Content Visibility:** Below-the-fold sections apply `content-visibility: auto` to skip layout and paint phases during initial render.

Specification: [javascript-optimization.md](specifications/javascript-optimization.md) and [image-and-media-optimization.md](specifications/image-and-media-optimization.md).

---

## E. Testing Strategy & Execution Matrix

| Change Type | Target Area | Command | SLA |
|---|---|---|---|
| **Types / Logic** | `src/types/`, `src/utils/` | `npm run lint` (`tsc --noEmit`) | `< 5s` |
| **Components** | `src/components/` | `npm run lint && npm run build` | `< 15s` |
| **SEO / Routes** | `scripts/seoPlugin.ts`, `src/pages/` | `npm run build && python scripts/check_html_seo.py` | `< 20s` |
| **Pre-Release** | Entire repo | Full matrix: Lint + Build + E2E + Validate Docs | `< 90s` |

Specification: [testing-strategy.md](specifications/testing-strategy.md) and [test-matrix.md](validation/test-matrix.md).

---

## F. Proposed Playwright E2E Suite

Located under `specifications/proposed/`:
- `playwright.config.ts`: Cross-browser mobile and desktop configuration against production preview server.
- `smoke.spec.ts`: Automated smoke suite verifying HTTP 200 codes, H1 visibility, and zero console error tolerance.

---

## G. Release & Rollback Procedures
- **Release Cadence:** Pre-flight checks -> Production build -> Automated E2E verification -> Docker push -> Post-deployment smoke check.
- **Emergency Rollback SLA:** `< 2 minutes` to revert to previous Docker container tag and purge CDN cache.

Specification: [release-and-rollback.md](specifications/release-and-rollback.md).

---

## H. Technical Debt & Performance Blockers Registry

| ID | Issue Description | Severity | Target Remediation |
|---|---|---|---|
| **TD-PQ-01** | Empty `#root` prerendering delays LCP on slow networks | High | Upgrade `seoPlugin.ts` to inject semantic Hero HTML into `#root` |
| **TD-PQ-02** | Cross-route image preload mismatch on subpages | High | Dynamically rewrite `<link rel="preload" as="image">` per route |
| **TD-PQ-03** | Monolithic `src/App.tsx` (1,590 lines) | Medium | Extract route schemas into async modules |
| **TD-PQ-04** | Unused `"motion"` dependency in `package.json` | Low | Remove from `dependencies` |

---

## I. Cross-Layer Dependencies
- **Layer 01 (Codebase Intelligence):** Reuses build scripts and dependency structure.
- **Layer 02 (System Architecture):** Validates SPA route boundaries and Docker production deployment.
- **Layer 03 (Backend & Data):** API response caching in Redis guarantees TTFB < 50ms.
- **Layer 04 (SEO Engineering):** Validates 42 static HTML routes against `inventory.json`.
- **Layer 05 (Design System):** Governs zero-CLS token standards and 60 FPS CSS keyframe animations.

---

## J. Verification & Deliverables Index

- **Rules:**
  - [performance-governance.md](rules/performance-governance.md)
  - [code-quality-rules.md](rules/code-quality-rules.md)
  - [testing-rules.md](rules/testing-rules.md)
  - [regression-prevention.md](rules/regression-prevention.md)
  - [maintenance-rules.md](rules/maintenance-rules.md)
- **Specifications:**
  - [rendering-strategy.md](specifications/rendering-strategy.md)
  - [core-web-vitals.md](specifications/core-web-vitals.md)
  - [performance-budgets.md](specifications/performance-budgets.md)
  - [javascript-optimization.md](specifications/javascript-optimization.md)
  - [image-and-media-optimization.md](specifications/image-and-media-optimization.md)
  - [testing-strategy.md](specifications/testing-strategy.md)
  - [playwright-e2e-rules.md](specifications/playwright-e2e-rules.md)
  - [unit-and-integration-testing.md](specifications/unit-and-integration-testing.md)
  - [accessibility-testing.md](specifications/accessibility-testing.md)
  - [security-testing.md](specifications/security-testing.md)
  - [code-review-rules.md](specifications/code-review-rules.md)
  - [dependency-management.md](specifications/dependency-management.md)
  - [release-and-rollback.md](specifications/release-and-rollback.md)
- **Proposed Test Suite:**
  - [playwright.config.ts](specifications/proposed/playwright.config.ts)
  - [smoke.spec.ts](specifications/proposed/smoke.spec.ts)
- **Validation & Checklists:**
  - [performance-checklist.md](validation/performance-checklist.md)
  - [code-quality-checklist.md](validation/code-quality-checklist.md)
  - [test-matrix.md](validation/test-matrix.md)
  - [release-checklist.md](validation/release-checklist.md)
- **History & Reports:**
  - [performance-baselines/2026-11-14.md](history/performance-baselines/2026-11-14.md)
  - [quality-audits/2026-11-14.md](history/quality-audits/2026-11-14.md)
  - [performance-quality-inspection-report.md](reports/performance-quality-inspection-report.md)
