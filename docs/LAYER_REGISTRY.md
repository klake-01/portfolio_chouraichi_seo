# Layer Registry — Yassine Chouraichi Portfolio

Machine-updated by `sync_orchestrator.py` (keep the table format: 8 columns, layer id in column 1).
Statuses: `NOT_STARTED · INSPECTING · GENERATED · NEEDS_REVIEW · APPROVED · NEEDS_UPDATE · BLOCKED · NOT_APPLICABLE`.
A folder existing does **not** mean a layer is complete. Only a human sets `APPROVED`.

| Layer | Name | Skill | Folder | Status | Version | Last Updated | Report |
|---|---|---|---|---|---|---|---|
| 01 | Codebase Intelligence | wee-codebase-intelligence | 01-codebase-intelligence/ | NEEDS_REVIEW | 1.0 | 2026-11-14 | 01-codebase-intelligence/reports/initial-inspection-report.md |
| 02 | System Architecture | wee-system-architecture | 02-system-architecture/ | NEEDS_REVIEW | 1.0 | 2026-11-14 | 02-system-architecture/reports/architecture-inspection-report.md |
| 03 | Backend and Data Engineering | wee-backend-data | 03-backend-data-engineering/ | NEEDS_REVIEW | 1.0 | 2026-11-14 | 03-backend-data-engineering/reports/backend-data-inspection-report.md |
| 04 | SEO Engineering | wee-seo-engineering | 04-seo-engineering/ | APPROVED | 1.1 | 2026-11-15 | 04-seo-engineering/reports/seo-e2e-audit-and-ranking-report.md |
| 05 | Design System | wee-design-system | 05-design-system/ | NEEDS_REVIEW | 1.0 | 2026-11-14 | 05-design-system/reports/design-system-inspection-report.md |
| 06 | Performance and Quality | wee-performance-quality | 06-performance-quality/ | NEEDS_REVIEW | 1.0 | 2026-11-14 | 06-performance-quality/reports/performance-quality-inspection-report.md |

## Quality gates
| Gate | Layer | Required result |
|---|---|---|
| G1 | 01 | Evidence-based repository analysis |
| G2 | 02 | Complete architectural documentation |
| G3 | 03 | Validated backend & data specifications (or documented absence) |
| G4 | 04 | Approved SEO strategy and inventory structure |
| G5 | 05 | Documented components and design patterns |
| G6 | 06 | Performance standards and executable quality procedures |
| G0 | all | `validate_docs.py` PASS + human review |

## Versioning
Skill versions (universal methodology) and documentation versions (project facts) are tracked separately. Bump the minor version when specs change, major when a layer is regenerated.
