# Testing & Quality Assurance Rules

| Document Metadata | Details |
|---|---|
| Document Type | Testing Policy & Quality Rules |
| Layer | 06 — Performance, Quality & Maintenance Engineering |
| Status | APPROVED |
| Version | 1.0 |
| Scope | E2E testing, visual regression, unit verification, smoke tests |

---

## 1. Golden Testing Directives

1. **Execution Verification (Non-Negotiable):**
   *Never report a test as passing without executing it in the active session and inspecting its exit code and stdout.* Fabricating test results is strictly forbidden.
2. **Three-Tier Quality Pyramid:**
   - **Tier 1: Type Checking & Linting (`npm run lint` / `tsc --noEmit`):** Must pass with 0 errors on every edit.
   - **Tier 2: Production Build & Asset Verification (`npm run build`):** Must successfully compile all 42 static HTML routes and client JS/CSS bundles without budget violations.
   - **Tier 3: Playwright End-to-End Suite (`npm run test:e2e`):** Validates smoke routes, form submissions, accessibility tree, and zero console errors.

---

## 2. Playwright E2E Governance

1. **Smoke Testing Requirements:**
   - Every major route (`/`, `/fr/`, `/en/`, `/seo/referencement-technique`, `/seo/audit-seo`, `/pricing`, `/book-a-call`) must respond with HTTP 200 and render its primary H1 headline.
2. **Interactive Component Verification:**
   - Test that modal dialogs (`QuickAuditModal`, `CookiePreferencesModal`) open on click, trap focus, and close upon pressing `Escape`.
   - Test that FAQ accordions expand and update `aria-expanded="true"`.
3. **Console Hygiene:**
   - Playwright tests must fail if any uncaught JavaScript error, 404 image request, or severe React warning appears in the browser console.
4. **Mobile Emulation:**
   - All E2E smoke tests must run against at least one mobile viewport (`iPhone 13` / `Pixel 7` 375x667 / 390x844) in addition to desktop (1280x720).

---

## 3. Visual Regression Testing

1. **Snapshot Testing:**
   - For high-impact visual components (e.g. `HeroVisual`, `Button`, `KPICard`), capture Playwright screenshot baselines.
   - Any pixel drift exceeding `0.5%` requires deliberate developer review and sign-off before merging.
2. **Reduced Motion Snapshots:**
   - Test visual snapshots with `emulateMedia({ reducedMotion: 'reduce' })` to guarantee that animated visuals rest gracefully in accessible static states.
