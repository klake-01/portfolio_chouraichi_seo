# Playwright E2E Testing Rules & Standards

| Document Metadata | Details |
|---|---|
| Document Type | E2E Testing Engineering Rules |
| Layer | 06 — Performance, Quality & Maintenance Engineering |
| Status | APPROVED |
| Version | 1.0 |
| Scope | Locator conventions, flakiness prevention, mobile emulation, console assertions |

---

## 1. Locator Strategy & Resilient Testing

To prevent brittle tests that break upon minor CSS refactoring:
1. **Prioritize Accessible Roles:** Always locate elements by ARIA role and accessible name:
   ```typescript
   // Correct
   await page.getByRole('button', { name: /audit seo/i }).click();
   await page.getByRole('heading', { level: 1 }).toBeVisible();

   // Forbidden (Brittle CSS coupling)
   await page.locator('.btn-primary.bg-[#92CC64]').click();
   ```
2. **Use Semantic Text & Labels:** Use `getByLabel()`, `getByPlaceholder()`, or `getByText()` when role locators are ambiguous.
3. **Explicit Test IDs:** When complex interactive SVGs or canvas elements lack roles, use explicit `data-testid="hero-visual"` attributes.

---

## 2. Zero-Flakiness Rules

1. **No Hardcoded Sleep:** `page.waitForTimeout()` is strictly prohibited. Tests must rely on Playwright's auto-waiting assertions:
   ```typescript
   // Correct
   await expect(page.getByRole('dialog')).toBeVisible();

   // Forbidden
   await page.waitForTimeout(3000);
   ```
2. **Network Idle & Hydration Synchronization:** Before testing interactive inputs on lazy-loaded pages, await stable DOM mounting:
   ```typescript
   await page.goto('/seo/audit-seo');
   await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
   ```

---

## 3. Console & Network Hygiene Assertions

Every test must monitor the browser console and network responses:
```typescript
test.beforeEach(async ({ page }) => {
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      throw new Error(`Uncaught browser console error: "${msg.text()}"`);
    }
  });

  page.on('pageerror', (err) => {
    throw new Error(`Uncaught page exception: "${err.message}"`);
  });
});
```
- Any uncaught JavaScript runtime error immediately fails the test.
- Any failed asset request (HTTP 404 on WebP images, fonts, or scripts) fails the test.

---

## 4. Mobile Device Coverage

Tests must run across three defined device configurations:
1. **Desktop Chrome:** 1280 x 720 px, default pointer.
2. **Mobile Safari (iPhone 13):** 390 x 844 px, `hasTouch: true`, coarse pointer.
3. **Mobile Chrome (Pixel 7):** 412 x 915 px, `hasTouch: true`.
