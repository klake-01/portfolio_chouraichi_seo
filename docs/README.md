# Yassine Chouraichi Portfolio — Engineering Knowledge Base (`/docs`)

This folder is the permanent engineering memory of the project, generated and maintained by the **Universal Website Engineering Ecosystem (WEE)**. Developers and AI agents read it instead of re-explaining the project in every prompt.

## How it works
1. **Skills** (stable, reusable): one per engineering layer + a bootstrap + an orchestrator.
2. **Documentation** (project-specific, evolving): what each skill discovered and the rules it governs.
3. **Orchestrator** ([ORCHESTRATOR.md](ORCHESTRATOR.md)): turns any request into a plan → approval → implementation → validation → documentation sync.

## The six layers
| # | Layer | Folder | Owns |
|---|---|---|---|
| 01 | Codebase Intelligence | `01-codebase-intelligence/` | What exists: stack, files, debt, risks |
| 02 | System Architecture | `02-system-architecture/` | How it works + approved structure, ADRs |
| 03 | Backend & Data | `03-backend-data-engineering/` | DB, APIs, auth, security, infra |
| 04 | SEO Engineering | `04-seo-engineering/` | Strategy, inventory, technical/on-page/pSEO |
| 05 | Design System | `05-design-system/` | Tokens, components, patterns, motion, a11y |
| 06 | Performance & Quality | `06-performance-quality/` | CWV, budgets, tests (Playwright), releases |

Status of each layer: [LAYER_REGISTRY.md](LAYER_REGISTRY.md).

## Lifecycle
- **Mode A — Initial generation:** `wee-bootstrap` → run the six layer skills in order → `wee-orchestrator` cross-layer audit → you review → layers set to `APPROVED`.
- **Mode B — Continuous development:** *"Use docs/ORCHESTRATOR.md. Build a new service page for X."* → plan → approve → implement → test → docs + playbook updated.

## Other folders
- `history/` — CHANGELOG, plans, validation runs, ecosystem reports (never deleted).
- `playbooks/` — reusable recipes extracted from approved tasks.
- `tooling/` — testing & audit toolchain: tool selection, environment setup, phase-by-phase runbook.
- `audits/` — one dated folder per audit; each holds the inspection log (raw findings + evidence pointers), then later the analysis/reports built on it. Raw tool output lives in git-ignored `reports/audit-raw/`.
  - [2026-12-full-audit/INSPECTION_LOG.md](audits/2026-12-full-audit/INSPECTION_LOG.md)

## Map
[SYSTEM_ARCHITECTURE.md](SYSTEM_ARCHITECTURE.md) · [DEPENDENCY_MAP.md](DEPENDENCY_MAP.md) · [DOCUMENTATION_AUTHORITY.md](DOCUMENTATION_AUTHORITY.md) · [CHANGE_MANAGEMENT.md](CHANGE_MANAGEMENT.md)
