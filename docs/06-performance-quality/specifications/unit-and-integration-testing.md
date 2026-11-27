# Unit & Integration Testing Specification

| Document Metadata | Details |
|---|---|
| Document Type | Unit & Integration Testing Specification |
| Layer | 06 — Performance, Quality & Maintenance Engineering |
| Status | APPROVED |
| Version | 1.0 |
| Scope | TypeScript type tests, schema validators, utility logic |

---

## 1. Unit Testing Scope

Unit tests target pure functions, data transformers, and validation schemas where browser rendering is not required:
- **Routing & Path Normalization:** Verifying `parseRoute()` correctly matches bilingual URLs, strips trailing slashes, and handles fallback logic.
- **Data Schemas & Translations:** Verifying that `CONTENT.fr` and `CONTENT.en` share 100% identical key parity without missing strings.
- **Algorithmic Contrast:** Automated unit checks computing relative luminance ratios using WCAG formulas.

---

## 2. Integration Testing Scope

Integration tests evaluate interactions between build tools, prerendering scripts, and output assets:
- **Prerender HTML Output:** Verifying that `vite build` outputs valid HTML files with properly formed DOCTYPE, `<head>` tags, and non-empty metadata.
- **301 Redirect Generation:** Ensuring all canonical redirects defined in `REDIRECT_MAP` match the inventory specifications in Layer 04.
- **Inventory Synchronization:** Ensuring `inventory.json` matches the build outputs without cannibalization collisions.
