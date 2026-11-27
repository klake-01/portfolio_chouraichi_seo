# Layer 02 — System Architecture

## A. Layer Identity

| Field | Value |
|---|---|
| **Layer Number** | 02 |
| **Layer Name** | System Architecture |
| **Domain** | Application architecture, routing, rendering strategy, component hierarchy, build & Docker deployment |
| **Purpose** | Document how the system works and establish the approved architecture and code-structure rules for future development |
| **Version** | 1.0 |
| **Status** | NEEDS_REVIEW |

## B. Primary Goal
Define the authoritative architectural model of the portfolio: entry points, hybrid SSG/CSR rendering, atomic component classification, data flow, module boundaries, and the migration roadmap from localhost Vite to containerized Docker deployment—governing all future development without introducing premature complexity.

## C. Scope
- **Controls:** `docs/02-system-architecture/` deliverables, specifications, rules, ADRs, checklists, and reports.
- **Inspects:** Application entry (`index.html`, `main.tsx`), client router (`App.tsx`), build-time prerender plugin (`seoPlugin.ts`), component tree (`src/components/`), and deployment configs.
- **May Generate:** Architectural specifications, governance rules, ADRs, compliance checklists, Docker architecture specifications.
- **May Modify:** WEE orchestrator status and dependency map via `sync_orchestrator.py`.
- **Must Not Modify:** Source code files in `src/`, production build outputs, external databases.
- **Depends On:** Layer 01 (`docs/01-codebase-intelligence/`), root orchestrator documents.

## D. Mandatory Rules
1. **Inspect Before Redesigning:** Ground every architectural claim and rule in verified codebase evidence.
2. **No Premature Complexity:** Avoid adding external state libraries (Redux, Zustand) or backend databases without genuine operational requirements.
3. **Preserve Working Functionality:** Recommendations must include safe, phased migration paths.
4. **Enforce Module Boundaries:** Strict prohibition of upward imports (e.g. `src/data/` or `src/components/ui/` importing pages).
5. **Record Architectural Decisions:** Formalize key decisions and patterns as ADRs in `decisions/ADR/`.

## E. Skill Execution
- **When to Run:** Step 2 of WEE initialization, or when making structural changes to routing, rendering, state management, or deployment pipelines.
- **Inputs:** `docs/01-codebase-intelligence/`, `src/App.tsx`, `scripts/seoPlugin.ts`, `src/components/`, `src/data/`, `vite.config.ts`.
- **Steps:** Map application & entry points → Audit routing & SSG prerender → Classify component tree → Map data flow → Specify Docker containerization architecture → Author ADRs & governance rules → Validate via `validate_docs.py`.
- **Outputs:** 14 specifications, rules, ADRs, and reports in `docs/02-system-architecture/`.
- **Completion Check:** Passes `validate_docs.py` with 0 errors.

## F. Deliverables

| Path | Purpose |
|---|---|
| `README.md` | Contract A–J for Layer 02 |
| `SKILL.md` | Project copy of `wee-system-architecture` skill |
| `rules/architecture-governance.md` | Core principles & "Where Does New Code Go?" decision table |
| `rules/module-boundary-rules.md` | Directory boundaries, responsibilities & allowed/forbidden imports |
| `rules/dependency-rules.md` | Dependency flow hierarchy, package addition policy & dead package rules |
| `specifications/architecture-overview.md` | Mermaid architecture diagram & execution summary |
| `specifications/application-architecture.md` | Bootstrap lifecycle, global state & error handling |
| `specifications/frontend-architecture.md` | SSG/CSR hybrid rendering, Tailwind v4 styling & chunk splitting |
| `specifications/backend-architecture.md` | Documentation of static front-end status & future API roadmap |
| `specifications/component-architecture.md` | 5-tier atomic classification & canonical component registry |
| `specifications/routing-and-navigation.md` | Authoritative 22-route registry with rendering & indexing status |
| `specifications/data-flow-architecture.md` | Sequence diagram, in-memory data models & storage mechanisms |
| `specifications/api-architecture.md` | External third-party integrations & future API contract standards |
| `specifications/build-and-deployment-architecture.md` | Localhost environment specs & Multi-Stage Dockerfile architecture |
| `decisions/ADR/ADR-001-*.md` | ADR: Hybrid SSG Build-Time Prerendering with Client Hydration |
| `decisions/ADR/ADR-002-*.md` | ADR: Static In-Memory TypeScript Data Layer (No Runtime DB) |
| `decisions/ADR/ADR-003-*.md` | ADR: Multi-Jurisdiction Client-Side Privacy Consent Architecture |
| `decisions/ADR/ADR-004-*.md` | ADR: Docker Containerization Architecture for Production & Staging |
| `validation/architecture-compliance-checklist.md` | Architectural checklist executed on every future task |
| `reports/architecture-inspection-report.md` | Authoritative 11-section system architecture inspection report |

## G. Validation
Checklist maintained at [validation/architecture-compliance-checklist.md](validation/architecture-compliance-checklist.md). Verified via `validate_docs.py`.

## H. Reports
Authoritative report located at [reports/architecture-inspection-report.md](reports/architecture-inspection-report.md).

## I. Maintenance
Trigger Layer 02 re-inspection whenever:
- A new route type or page template is introduced.
- Rendering strategy changes (e.g. adding SSR, Edge rendering, or dynamic API routes).
- Docker containerization or CI/CD pipelines are implemented or updated.
- Component architecture or directory structure undergoes refactoring.

## J. Dependencies
- Depends On: `docs/01-codebase-intelligence/` (Layer 01).
- Feeds Into: `docs/03-backend-data-engineering/` (Layer 03), `docs/04-seo-engineering/` (Layer 04), `docs/05-design-system/` (Layer 05), `docs/06-performance-quality/` (Layer 06).
- Orchestrator: [docs/ORCHESTRATOR.md](../ORCHESTRATOR.md).
