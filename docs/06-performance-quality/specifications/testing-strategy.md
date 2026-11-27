# Testing Strategy Specification

| Document Metadata | Details |
|---|---|
| Document Type | Test Strategy & QA Architecture Specification |
| Layer | 06 — Performance, Quality & Maintenance Engineering |
| Status | APPROVED |
| Version | 1.0 |
| Scope | Unit, integration, E2E, accessibility, visual regression |

---

## 1. Testing Philosophy & Quality Pyramid

The testing strategy ensures that changes to components, tokens, or page templates can be deployed with total confidence across all 500+ planned pages:

```
          ▲
         / \
        / E2E \       Playwright Smoke & Critical Journeys
       /───────\      (Navigation, Booking Modal, Accordions)
      / Integr. \     Route Prerendering & Schema Validation
     /───────────\    (check_html_seo.py, contrast.py)
    /  Unit & TS  \   TypeScript Strict Checks & Pure Functions
   /───────────────\  (tsc --noEmit, data transforms)
```

---

## 2. Testing Levels & Responsibilities

### Tier 1: Static Type Checking & Linting
- **Tool:** TypeScript compiler (`tsc --noEmit`).
- **Trigger:** Pre-commit hook & CI pipeline.
- **Scope:** 100% of `.ts` and `.tsx` source files in `src/` and `scripts/`.
- **Pass Criteria:** 0 errors, 0 warnings.

### Tier 2: Static Route & Schema Integration
- **Tool:** Python validator scripts (`scripts/check_html_seo.py`, `scripts/contrast.py`, `validate_docs.py`).
- **Trigger:** Post-build step.
- **Scope:** Verifies that all 42 generated static HTML files contain valid canonical tags, hreflang reciprocals, OpenGraph cards, and valid JSON-LD schemas without 404 links.

### Tier 3: Playwright End-to-End Suite
- **Tool:** `@playwright/test` (v1.65.0).
- **Trigger:** Pre-release verification & nightly regression run.
- **Scope:** Runs in headless Chromium, Firefox, and WebKit (mobile and desktop viewports).
- **Critical Paths Tested:**
  1. Primary navigation & language toggle (`/fr/` <-> `/en/`).
  2. Quick Audit Modal: opening, entering domain, form submission.
  3. FAQ Accordion: expanding answers and keyboard accessibility.
  4. 3D Hero Visuals: ensuring zero JavaScript runtime crashes and 60 FPS rendering.
  5. 404 page rendering and link recovery.

---

## 3. Playwright Suite Organization (Proposed Architecture)

Until formally approved and installed in repository roots, proposed Playwright configuration and test specs reside in:
`docs/06-performance-quality/specifications/proposed/`:
- `playwright.config.ts`: Cross-browser mobile/desktop configuration with webServer integration.
- `smoke.spec.ts`: Rapid smoke tests for status codes, H1 presence, and console hygiene.
- `accessibility.spec.ts`: Automated axe-core accessibility scanner for WCAG AA compliance.
