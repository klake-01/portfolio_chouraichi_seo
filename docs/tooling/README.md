# Testing & Audit Tooling

Where the website-testing toolchain is documented. Raw tool output is **not** stored here (it lives in the git-ignored `reports/audit-raw/`); curated inspection evidence goes to `docs/audits/<date>-<name>/`.

| File | Purpose |
|---|---|
| [TOOL_SELECTION.md](TOOL_SELECTION.md) | Which tools from the *Website Testing Tools Handbook* are adopted, already present, or skipped — and why |
| [ENVIRONMENT_SETUP.md](ENVIRONMENT_SETUP.md) | How every tool is installed on the Windows dev machine, verified versions, safety rules |
| [RUNBOOK.md](RUNBOOK.md) | Exact commands to run each audit phase (P0–P8) and where the output lands |

Audit configs and wrappers: [`scripts/audit/`](../../scripts/audit/).
Related legacy reports kept at repo root by design (see `01-codebase-intelligence/specifications/existing-documentation-audit.md`): `COMPLIANCE_IMPLEMENTATION_REPORT.md`, `COOKIE_AUDIT_REPORT.md`, `LEGAL_INFORMATION_REQUIRED.md`.
