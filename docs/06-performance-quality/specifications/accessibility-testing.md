# Accessibility Testing Specification

| Document Metadata | Details |
|---|---|
| Document Type | Accessibility QA Specification |
| Layer | 06 — Performance, Quality & Maintenance Engineering |
| Status | APPROVED |
| Version | 1.0 |
| Scope | WCAG 2.2 Level AA / AAA, automated axe scans, keyboard navigation |

---

## 1. Compliance Standards & Mandates

The website is engineered to achieve strict compliance with **WCAG 2.2 Level AA** across all public routes, with key conversion elements achieving **Level AAA**:
1. **Contrast Ratios:**
   - Normal text: >= 4.5:1.
   - Large text: >= 3.0:1.
   - Primary interactive triggers: Brand Mint on Dark Canvas = **9.30:1** (AAA).
2. **Keyboard Traversal:**
   - Every interactive control must be reachable via `Tab` / `Shift+Tab`.
   - Modals trap focus; pressing `Escape` dismisses modals and returns focus to the trigger.
3. **Screen Reader Compatibility:**
   - Document structure enforces single `<h1 />` per route, sequential `<h2 />` and `<h3 />`.
   - ARIA states (`aria-expanded`, `aria-busy`, `aria-invalid`) mirror dynamic UI conditions.

---

## 2. Automated Axe-Core Scanning

In the proposed Playwright test suite, automated accessibility assertions run on all route templates via `@axe-core/playwright`:

```typescript
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('Homepage should have zero WCAG AA accessibility violations', async ({ page }) => {
  await page.goto('/');
  const accessibilityScanResults = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();

  expect(accessibilityScanResults.violations).toEqual([]);
});
```

---

## 3. Reduced Motion Verification

Every automated test suite must execute both with standard animations and in reduced-motion mode:
- Tests must verify that when `prefers-reduced-motion` is active:
  - Keyframe CSS animations run with `duration: 0.01ms`.
  - 3D mouse tracking tilt is disabled.
  - No elements exhibit high-velocity motion or flashing.
