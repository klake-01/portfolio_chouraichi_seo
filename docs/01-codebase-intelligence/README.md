# Layer 01 — Codebase Intelligence

## A. Layer Identity

| Field | Value |
|---|---|
| **Layer Number** | 01 |
| **Layer Name** | Codebase Intelligence |
| **Domain** | Repository inspection, technology stack verification & structural analysis |
| **Purpose** | Establish an authoritative, evidence-backed description of what exists in the repository |
| **Version** | 1.0 |
| **Status** | NEEDS_REVIEW |

## B. Primary Goal
Deliver a comprehensive, evidence-based understanding of the existing portfolio application: technologies, folder responsibilities, key entry points, static prerender architecture, technical debt, and architectural risks—describing what exists without altering source code.

## C. Scope
- **Controls:** `docs/01-codebase-intelligence/` deliverables, rules, specifications, and reports.
- **Inspects:** Application manifests, source code (`src/`), build scripts (`scripts/`), public assets (`public/`), pre-existing reports.
- **May Generate:** Inspection deliverables, specifications, debt & risk registers, validation checklists, repo scan evidence.
- **May Modify:** WEE orchestrator status and dependency links via `sync_orchestrator.py`.
- **Must Not Modify:** Source code files in `src/`, package configuration files, database schemas, binary assets.
- **Depends On:** `docs/ORCHESTRATOR.md` and `docs/LAYER_REGISTRY.md` (created by `wee-bootstrap`).

## D. Mandatory Rules
1. **Strict Read-Only:** Zero edits to application source code or build configs during inspection.
2. **Deterministic Evidence:** Every finding must cite exact file paths, line numbers, or command outputs.
3. **No Unsanctioned Installs:** Never run package manager write commands (`npm install`, `composer install`).
4. **Secret Protection:** Variable names from `.env.example` only; never print or log raw secret values.
5. **Honest Status:** State limitations and unknowns explicitly without claiming false completeness.

## E. Skill Execution
- **When to Run:** Step 1 in initial ecosystem setup, or when substantial code modifications alter the project structure.
- **Inputs:** `package.json`, `src/`, `scripts/`, `public/`, pre-existing documentation.
- **Steps:** Automated repo scan → Manifest & entry point inspection → Component & data flow audit → Deliverables generation → Structural validation → Orchestrator synchronization.
- **Outputs:** 15 specification, rule, and report documents in `docs/01-codebase-intelligence/`.
- **Completion Check:** Passes `validate_docs.py` with 0 errors.

## F. Deliverables

| Path | Purpose |
|---|---|
| `README.md` | Contract A–J for Layer 01 |
| `SKILL.md` | Project copy of `wee-codebase-intelligence` skill |
| `rules/inspection-rules.md` | Rules, commands, and boundaries governing codebase inspection |
| `rules/evidence-and-analysis-rules.md` | Evidence tiers, citation format, and severity definitions |
| `specifications/technology-stack.md` | Verified stack inventory with package versions and roles |
| `specifications/repository-structure.md` | Annotated directory tree, folder responsibilities & patterns |
| `specifications/file-responsibility-map.md` | Critical files, key exports, importers, and owner layers |
| `specifications/dependency-analysis.md` | Audit of runtime, dev, and unused dependencies |
| `specifications/existing-documentation-audit.md` | Audit of pre-existing markdown files, currency & gaps |
| `deliverables/codebase-analysis.md` | Architectural narrative describing how the system works |
| `deliverables/technical-debt-register.md` | Catalog of 8 identified technical debt items |
| `deliverables/risk-register.md` | Catalog of 5 architectural and operational risks |
| `validation/inspection-completeness-checklist.md` | Verification checklist covering all inspection domains |
| `reports/initial-inspection-report.md` | Formal 11-section inspection report |
| `evidence/repo-scan.md` | Automated repository scan markdown output (270 files) |
| `evidence/repo-scan.json` | Automated repository scan JSON data |

## G. Validation
Checklist maintained at [validation/inspection-completeness-checklist.md](validation/inspection-completeness-checklist.md). Verified via `validate_docs.py`.

## H. Reports
Authoritative report located at [reports/initial-inspection-report.md](reports/initial-inspection-report.md).

## I. Maintenance
Trigger Layer 01 re-inspection whenever:
- Core frameworks or major dependencies are updated in `package.json`.
- Directory structure or routing architecture undergoes significant refactoring.
- New third-party integrations, APIs, or state systems are introduced.

## J. Dependencies
- Feeds into: `docs/02-system-architecture/` (Layer 02), `docs/03-backend-data-engineering/` (Layer 03), `docs/04-seo-engineering/` (Layer 04), `docs/05-design-system/` (Layer 05), `docs/06-performance-quality/` (Layer 06).
- Orchestrator: [docs/ORCHESTRATOR.md](../ORCHESTRATOR.md).
