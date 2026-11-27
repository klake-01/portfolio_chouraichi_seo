# SEO Validation and Quality Assurance Specification

**Last verified:** 2026-11-14

## 1. Automated HTML SEO Audit Script
Static pre-rendered files in `dist/` must be audited automatically post-build:
```bash
python scripts/check_html_seo.py dist/ --base https://www.yassinechouraichi.com
```

### Quality Thresholds & Pass Criteria:
- **0 Missing Titles:** Every indexable page must output a `<title>` tag.
- **Title Length:** Clamped between 40 and 65 characters.
- **0 Missing Meta Descriptions:** Every indexable page must output a `<meta name="description">` (120–160 chars).
- **Single H1:** Exactly one `<h1>` per page.
- **Absolute Canonicals:** Full HTTPS URLs.
- **Bidirectional Hreflang:** Reciprocal `fr`, `en`, and `x-default` links present.
- **Valid JSON-LD:** Parses cleanly as valid JSON with `@context` and `@graph`.

## 2. Playwright E2E SEO Assertions (For Layer 06 Quality Suite)
When the Playwright test suite is configured, every route must execute automated DOM assertions:

```typescript
test('should verify SEO metadata on Technical SEO page (FR)', async ({ page }) => {
  await page.goto('/seo/referencement-technique');

  // 1. Single H1
  await expect(page.locator('h1')).toHaveCount(1);

  // 2. Canonical Tag
  const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
  expect(canonical).toBe('https://www.yassinechouraichi.com/seo/referencement-technique');

  // 3. Hreflang Tags
  const hreflangFr = await page.locator('link[hreflang="fr"]').getAttribute('href');
  const hreflangEn = await page.locator('link[hreflang="en"]').getAttribute('href');
  expect(hreflangFr).toBe('https://www.yassinechouraichi.com/seo/referencement-technique');
  expect(hreflangEn).toBe('https://www.yassinechouraichi.com/en/seo/technical-seo');

  // 4. Schema.org JSON-LD Presence
  const jsonLdContent = await page.locator('script[type="application/ld+json"]').textContent();
  expect(jsonLdContent).toContain('https://schema.org');
  const parsed = JSON.parse(jsonLdContent!);
  expect(parsed['@graph']).toBeDefined();
});
```
