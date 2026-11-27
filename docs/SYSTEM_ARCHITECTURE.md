# Ecosystem Architecture — Yassine Chouraichi Portfolio

## Three mechanisms
| Mechanism | Lives in | Behaviour |
|---|---|---|
| Skills | installed skill folders + project copy `docs/<layer>/SKILL.md` | Stable, technology-agnostic methodology |
| Documentation | `docs/<layer>/` | Project facts, rules, specs, reports — evolves |
| Orchestrator | `docs/ORCHESTRATOR.md` (+ `wee-orchestrator` skill) | Routes tasks, plans, gates, syncs |

## Folder anatomy (every layer)
```
NN-layer/
├── README.md          entry point (identity, goal, scope, rules, execution, deliverables, validation, maintenance, deps)
├── SKILL.md           project copy of the layer skill (authoritative for this repo)
├── rules/             approved, reusable standards (change only with approval)
├── specifications/    project-specific facts & designs (change with the code)
├── deliverables/      analyses, registers (layer-specific; some layers use components/, page-patterns/, inventory/, plan/, data/, decisions/)
├── validation/        checklists / matrices proving completion
├── reports/           human-readable inspection report (11 standard sections)
└── evidence/          raw tool outputs used as proof (optional)
```
Only create files that carry content — no empty placeholders.

## Static vs dynamic
| Element | Behaviour |
|---|---|
| Skill definition | stable reusable methodology |
| README | layer instructions and navigation |
| Rules | approved reusable standards |
| Specifications | updated when the project changes |
| Reports | generated after inspections / implementations |
| History | append-only record of decisions and changes |

## Extensions to the base spec
- `history/` — CHANGELOG (machine-appended), `plans/`, validation outputs, ecosystem reports.
- `playbooks/` — task recipes so repeated tasks need one prompt.
- Marker blocks `<!-- WEE:Lxx:START/END -->` in ORCHESTRATOR.md and DEPENDENCY_MAP.md let each layer update the orchestrator deterministically.
