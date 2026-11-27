# Layer 01 — Inspection Rules

## 1. Scope & Execution Principles
1. **Strict Read-Only Access:** Never execute operations that modify, delete, or rewrite application source code, package configurations, or asset binaries.
2. **Deterministic Evidence:** Every observation, architectural mapping, or vulnerability claim must cite an exact repository path and line number, or command execution output.
3. **No Unsanctioned Dependencies:** Do not trigger `npm install`, `npm update`, `bun install`, or package alterations during inspection turns.
4. **Credential & Secret Protection:** Never read or display secret tokens or keys in documentation. Only variable names from `.env.example` may be referenced.

## 2. Ignored & Excluded Paths
The following directories are excluded from deep manual inspection to prevent noise and performance overhead:
- `.git/` — Git version control internal data
- `node_modules/` — Installed third-party packages (only `package.json` and lockfiles are inspected for manifests)
- `dist/` — Compiled production build outputs
- `test-results/` — Test execution output logs
- `reports/performance/` — Large raw Lighthouse JSON traces (inspected via summary parsing scripts)

## 3. Approved Inspection Commands
- Directory and file mapping: `Get-ChildItem` (PowerShell) / directory scanning scripts.
- Text search and AST verification: `Select-String` / Python regex inspection without file alteration.
- Automated repository audit: `python "<skill-dir>/scripts/scan_repo.py" --root "<repo>" --out "<repo>/docs/01-codebase-intelligence/evidence"`.
- Structural docs validation: `python "<skill-dir>/scripts/validate_docs.py" --docs "<repo>/docs"`.
