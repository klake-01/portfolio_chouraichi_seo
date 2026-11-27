# Regression Prevention Rules

| Document Metadata | Details |
|---|---|
| Document Type | Regression Prevention Policy |
| Layer | 06 — Performance, Quality & Maintenance Engineering |
| Status | APPROVED |
| Version | 1.0 |
| Scope | Change impact analysis, automated gating, CI/CD smoke suites |

---

## 1. Principles of Regression Prevention

A regression occurs when an enhancement or fix inadvertently breaks existing functionality, degrades SEO rankings, spikes bundle sizes, or harms accessibility. To prevent regressions across the 500+ planned pages:

1. **Atomic Commits & Impact Mapping:** Every code modification must map to affected layers in `docs/DEPENDENCY_MAP.md`.
2. **Pre-Commit Verification Gates:** No change can be merged without executing:
   - TypeScript compilation (`npm run lint`).
   - Production bundle build (`npm run build`).
   - WEE Documentation validation (`python validate_docs.py`).
3. **Core Web Vitals Regression Gate:** Any PR that increases initial JS bundle size by `> 10 kB` or introduces CLS `> 0.00` must be blocked automatically.

---

## 2. Regression Risk Matrix by Component Type

| Modified Area | Potential Regression Risk | Required Verification Suite |
|---|---|---|
| **Global Theme / CSS (`src/index.css`)** | Contrast violations, layout reflow, CLS spike | Run `contrast.py`, 320px mobile viewport test, visual snapshots |
| **`Button.tsx` / Primitives** | Breakage across all 500 pages, focus ring loss | Playwright component smoke test, keyboard navigation audit |
| **`scripts/seoPlugin.ts`** | Broken canonicals, missing 301 redirects, schema failure | Prerender check script (`check_html_seo.py`), crawl audit |
| **Hero Visual Components** | Frame drops, GPU memory leaks, mobile lag | 60 FPS profile check, mobile touch test, reduced motion test |
| **Route / Navigation** | 404 links, broken breadcrumbs, hydration mismatch | Playwright route crawl on all localized mother pages |

---

## 3. Rollback Readiness

Every release tag must maintain an immediate, zero-downtime rollback target:
- In Docker environments, keep the preceding image tag pinned (`portfolio:v1.0.4` -> `portfolio:v1.0.3`).
- In Git, maintain clean linear history with annotated release tags (`git tag -a v1.0.x -m "..."`).
