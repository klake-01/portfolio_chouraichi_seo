# Release Readiness Checklist

| Document Metadata | Details |
|---|---|
| Document Type | Release Gating & Deployment Checklist |
| Layer | 06 — Performance, Quality & Maintenance Engineering |
| Status | APPROVED |
| Version | 1.0 |
| Scope | Production deployment authorization |

---

## 1. Automated Verification Gates

- [ ] **TypeScript Check:** `npm run lint` exits with code 0.
- [ ] **Production Build:** `npm run build` completes cleanly, generating all 42 static route directories.
- [ ] **Bundle Budgets:**
  - `vendor-react` <= 80 kB gzip.
  - `index.js` entry <= 50 kB gzip.
  - `index.css` <= 25 kB gzip.
- [ ] **Documentation Validation:** `python validate_docs.py --docs docs` passes with 0 errors.

---

## 2. Core Web Vitals & Animation Verification

- [ ] **LCP Target:** Largest Contentful Paint verified < 1.2s on mobile 4G emulation.
- [ ] **CLS Target:** Cumulative Layout Shift verified at 0.00 across all routes.
- [ ] **Frame Rate:** 3D hero visuals maintain smooth 60 FPS without dropped frames during mouse interaction.
- [ ] **Reduced Motion:** Verified that all animations collapse when `prefers-reduced-motion` is enabled.

---

## 3. SEO & Compliance Readiness

- [ ] **Canonical URLs:** Every generated HTML file includes a valid self-referential or target canonical link.
- [ ] **Multilingual Hreflang:** Bi-directional hreflang tags validated between `/fr/` and `/en/` routes.
- [ ] **Schema.org Structured Data:** Valid JSON-LD scripts present on all money and mother pages.
- [ ] **Cookie Compliance:** Google Consent Mode v2 initializes with default denied tags; preference modal operates correctly.

---

## 4. Release Authorization & Rollback Safety

- [ ] **Version Tagged:** Git release tag created matching semantic versioning (`v1.0.x`).
- [ ] **Rollback Target Identified:** Previous stable container image ID recorded for immediate failover.
- [ ] **Changelog Updated:** Release notes recorded in `docs/history/CHANGELOG.md`.

**Release Authorized By: ___________________________ Date: ______________**
