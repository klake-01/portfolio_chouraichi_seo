# Plan: Web Development Mother Page Template Standardization & Orchestrator Governance

**Date:** 2026-11-15  
**Status:** IMPLEMENTED  
**Authority:** [docs/ORCHESTRATOR.md](../../ORCHESTRATOR.md) · WEE Layer 05 (Design System), Layer 04 (SEO Engineering), Layer 06 (Performance & Quality)  
**Mode:** Task (Plan only — Stop and wait for approval)  

---

## 1. Task Overview & Objectives

Following the live implementation and testing of the `/web-development/` flagship mother page, this task performs:
1. **Deep SEO & Performance Diagnostic & Remediation**:
   - Fix the identified client-side hydration schema gap in `src/data/schemas/routeSchemas.ts` where `web-development` lacked a dedicated handler, causing it to fall back to the generic homepage schema during client navigation.
   - Re-verify with Playwright that both static pre-rendered HTML and client hydrated DOM contain the full suite of structured data (`Service`, `WebPage`, `BreadcrumbList`, `FAQPage`).
2. **Standardization as Canonical Template**:
   - Extract and formalize the tested implementation into a reusable TypeScript/React template (`src/templates/DevMotherPageTemplate.tsx`) and design system pattern document (`docs/05-design-system/patterns/dev-mother-page-template.md`).
   - Standardize the mandatory design tokens:
     - Primary button color `#99d868` (Luminous Mint).
     - Strict two-color alternating background cadence (`#FAFAF8` Warm Canvas / `#FFFFFF` Crisp White with `border-y border-[#E8EAE5]`).
     - Micro-typography hero indicators (zero generic AI icons).
     - Clean SVG underline on the Moroccan geographic entity.
     - Strict pricing button protocol (hero secondary CTA links to `/pricing/`; zero on-page calculator clutter; transparent anchor card in Section 8).
     - Atmospheric Obsidian Island Card for final CTA (`#171B19` with ambient radial glow, corner flares, and 28px dotted matrix canvas).
3. **Orchestrator Knowledge Base & Playbook Integration**:
   - Codify the recipe into `docs/playbooks/build-dev-landing-page.md` and register it in `docs/playbooks/README.md`.
   - Update `docs/ORCHESTRATOR.md` (§4 Layer Selection Matrix & §11 Knowledge Context) so that when instructed to build any future web development landing page (mother page or regional/technology silo), it enforces this exact specification automatically.

---

## 2. Current State vs Target State

| Dimension | Current State | Target State |
|---|---|---|
| **Client-Side JSON-LD** | `src/data/schemas/routeSchemas.ts` lacks `route === 'web-development'`, falling back to `Person`, `WebSite`, `WebPage`. | Fully typed handler injecting `Service`, `WebPage`, `BreadcrumbList`, and `FAQPage` on client hydration. |
| **Reusable Component Template** | Only single monolithic page `src/pages/WebDevelopmentPage.tsx`. | Reusable template `src/templates/DevMotherPageTemplate.tsx` accepting typed content contract for 500+ child pages. |
| **Design Pattern Doc** | Blueprint describes general SEO pages. | Dedicated `docs/05-design-system/patterns/dev-mother-page-template.md` documenting the exact 8-part UI + Final CTA structure. |
| **Playbook** | `docs/playbooks/` has only empty `README.md`. | Complete recipe `docs/playbooks/build-dev-landing-page.md` registered in `docs/playbooks/README.md`. |
| **Orchestrator Rules** | `docs/ORCHESTRATOR.md` has general SEO rules. | Updated `docs/ORCHESTRATOR.md` with explicit Web Development landing page standards and routing safeguards. |

---

## 3. Relevant Documentation & References

- [docs/ORCHESTRATOR.md](../../ORCHESTRATOR.md) (§1 Prime Directives, §4 Layer Selection Matrix, §11 Knowledge Context)
- [docs/05-design-system/page-patterns/mother-page-blueprint.md](../../05-design-system/page-patterns/mother-page-blueprint.md)
- [docs/04-seo-engineering/rules/on-page-seo-rules.md](../../04-seo-engineering/rules/on-page-seo-rules.md)
- [docs/04-seo-engineering/rules/silo-and-pseo-scaling-rules.md](../../04-seo-engineering/rules/silo-and-pseo-scaling-rules.md)
- [docs/06-performance-quality/validation/test-matrix.md](../../06-performance-quality/validation/test-matrix.md)

---

## 4. Affected Files

### Files to Modify:
1. `src/data/schemas/routeSchemas.ts`: Add `route === 'web-development'` handler with full French and English JSON-LD graph.
2. `docs/ORCHESTRATOR.md`: Add dev landing page governance rules and update knowledge context §11.
3. `docs/playbooks/README.md`: Register `build-dev-landing-page.md`.
4. `docs/history/CHANGELOG.md`: Record version 1.5 update.

### Files to Create:
1. `src/templates/DevMotherPageTemplate.tsx`: Reusable typed template component for web development mother and silo pages.
2. `docs/05-design-system/patterns/dev-mother-page-template.md`: Formal design system pattern specification.
3. `docs/playbooks/build-dev-landing-page.md`: Actionable playbook for repeated landing page generation.

### Files Never to Touch:
- `docker-compose.yml`, backend Docker configurations, Postgres/Redis configurations.

---

## 5. Execution Steps

### Step 1: SEO Runtime Schema Fix & Verification
- Edit `src/data/schemas/routeSchemas.ts` to add the `route === 'web-development'` branch.
- Rebuild via `npm run build` and sync to Docker container.
- Run `scratch/deep_seo_perf_audit.cjs` to confirm 100% schema parity between static HTML and browser DOM.

### Step 2: Extract & Build Reusable Template Component
- Create `src/templates/DevMotherPageTemplate.tsx` with a strongly typed interface `DevMotherPageProps`.
- Ensure props accept modular data (Hero, Stats, Value Differentiation Matrix, 4 Pillars, Tech Stack, Case Studies, 5-Phase Protocol, FAQ, Pricing Anchor, Final CTA).
- Guarantee all styling invariants (buttons `#99d868`, background cadence `#FAFAF8`/`#FFFFFF`, 0px mobile overflow).

### Step 3: Document Design System Pattern & Playbook
- Write `docs/05-design-system/patterns/dev-mother-page-template.md`.
- Write `docs/playbooks/build-dev-landing-page.md` with complete step-by-step checklist.
- Register playbook in `docs/playbooks/README.md`.

### Step 4: Update Root Orchestrator Governance
- Add Dev Landing Page Rules in `docs/ORCHESTRATOR.md`.
- Detail the 5 invariants:
  1. Palette & Buttons: `#99d868` gradient, `#171916` text.
  2. Cadence: strictly 2 backgrounds `#FAFAF8` & `#FFFFFF` (`border-y border-[#E8EAE5]`).
  3. Hero Indicators: Micro-typography only (no AI icons).
  4. Pricing Protocol: Hero button leads to `/pricing/`; Section 8 Light Mint Anchor Card.
  5. Atmospheric Island CTA: Dark card with radial green glow & matrix canvas.

### Step 5: Validation & Ecosystem Integrity
- Run `tsc --noEmit` and `npm run build`.
- Run Playwright responsive test (`scratch/test_web_dev_playwright.cjs`).
- Run `python validate_docs.py --docs docs` to verify 0 errors, 0 warnings.
- Mark plan `IMPLEMENTED` and update `CHANGELOG.md`.

---

## 6. Acceptance Criteria

1. `src/data/schemas/routeSchemas.ts` provides complete `Service`, `WebPage`, `BreadcrumbList`, and `FAQPage` schemas on client hydration for `/web-development/` and `/en/web-development/`.
2. Browser DOM test confirms all 4 JSON-LD types with zero console errors.
3. `src/templates/DevMotherPageTemplate.tsx` is created, fully typed, and cleanly exported.
4. `docs/05-design-system/patterns/dev-mother-page-template.md` specifies the exact UI blueprint.
5. `docs/playbooks/build-dev-landing-page.md` provides an operational recipe for building 500+ future silo pages.
6. `docs/ORCHESTRATOR.md` contains the authoritative dev landing page rules.
7. `validate_docs.py` passes with 0 errors and 0 warnings.
