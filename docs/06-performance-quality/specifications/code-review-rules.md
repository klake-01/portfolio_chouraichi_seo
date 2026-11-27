# Code Review Rules & Quality Gates

| Document Metadata | Details |
|---|---|
| Document Type | Engineering Workflow & Code Review Specification |
| Layer | 06 — Performance, Quality & Maintenance Engineering |
| Status | APPROVED |
| Version | 1.0 |
| Scope | Pull Request criteria, reviewer checklists, architectural sign-offs |

---

## 1. Pull Request Hygiene

1. **Size Limit:** Pull Requests must not exceed **400 lines of changed code** (excluding generated files and lockfiles) to ensure thorough peer review.
2. **Title & Description Contract:** Every PR must include:
   - Summary of changes and problem statement.
   - Impacted WEE layers (e.g. `Layer 04 (SEO)`, `Layer 05 (Design System)`).
   - Screenshots/videos for UI changes (desktop + mobile 320px).
   - Build output confirmation (`npm run lint` and `npm run build`).

---

## 2. Reviewer Checklist (Mandatory Sign-offs)

Before approving any PR, reviewers must verify:
- [ ] **Type Safety:** 0 `any` types; `tsc --noEmit` exits cleanly.
- [ ] **Design System Compliance:** Uses tokens and canonical `Button`/`Card` primitives. No hardcoded `#hex` colors.
- [ ] **Accessibility:** Contrast >= 4.5:1; keyboard focus visible; touch targets >= 44x44px.
- [ ] **Performance & Motion:** All animations GPU-composited (`transform`, `opacity`); reduced motion respected; no CLS introduced.
- [ ] **SEO Integrity:** If a route is added or changed, `inventory.json` is updated and canonicals are verified.
