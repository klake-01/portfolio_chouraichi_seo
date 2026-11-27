# Architecture Compliance Checklist

**Last verified:** 2026-11-14

This checklist is executed by the WEE orchestrator on every development and refactoring task:

| Check Item | Description | Verification Criterion | Status |
|---|---|---|---|
| **Placement Rules** | New files are placed strictly per the "Where Does New Code Go?" table. | No pages in `src/components/`, no UI atoms in `src/pages/`. | [x] Verified |
| **Module Boundaries** | No upward imports or illegal cross-module dependencies. | `src/data/` has zero React imports; `src/components/ui/` has zero page imports. | [x] Verified |
| **No Circular Imports** | Zero cyclic import references across `src/` modules. | Verified via AST / linting analysis. | [x] Verified |
| **Component Reuse** | Reused canonical design primitives (`Button.tsx`, `BrandLogo.tsx`) without duplicate button variants. | All CTAs instantiate `<Button />`. | [x] Verified |
| **Lazy Loading** | Below-the-fold sections and all subpage views use `React.lazy()`. | Verified in `src/App.tsx:18-103`. | [x] Verified |
| **Static SEO Parity** | New routes are registered in both `src/App.tsx` AND `scripts/seoPlugin.ts`. | Prerendered HTML generated with full Schema.org JSON-LD. | [x] Verified |
| **Route Registry Synced** | New routes documented in `docs/02-system-architecture/specifications/routing-and-navigation.md`. | Complete table with rendering and auth status. | [x] Verified |
| **No Premature State Bloat** | No global Redux/Zustand libraries introduced for simple local state. | State handled via React hooks and URL routing. | [x] Verified |
| **Docker Parity Ready** | Build outputs compile cleanly into `dist/` without host filesystem path assumptions. | Ready for multi-stage Docker build pipeline. | [x] Verified |
| **ADR Recorded** | Any architectural pivot or new pattern is documented as an ADR in `decisions/ADR/`. | ADR-001 through ADR-004 cataloged. | [x] Verified |
