# Audits

One folder per audit run: `YYYY-MM-<name>/`.

| File in an audit folder | Content | Written by |
|---|---|---|
| `INSPECTION_LOG.md` | Raw errors and observations per phase (P0–P8), each with an ID and an evidence pointer. No scores, no recommendations. | audit run |
| `evidence/` | Small curated extracts worth keeping in git (summaries, key screenshots). Full raw output stays in `reports/audit-raw/`. | audit run |
| analysis / reports | Built afterwards from the inspection log, referencing its IDs (e.g. `P2-04`). | next step |

| Audit | Status |
|---|---|
| [2026-12-full-audit](2026-12-full-audit/INSPECTION_LOG.md) | Inspection collected 2026-12-01 · fixes: [FIX_SUMMARY](2026-12-full-audit/FIX_SUMMARY.md) (short) · [REMEDIATION_LOG](2026-12-full-audit/REMEDIATION_LOG.md) (per ID) |

How to re-run: [../tooling/RUNBOOK.md](../tooling/RUNBOOK.md).
