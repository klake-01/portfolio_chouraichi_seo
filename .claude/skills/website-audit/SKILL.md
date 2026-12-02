---
name: website-audit
description: Run (or re-run) this portfolio's full website audit with the installed toolchain — baseline tests, Semgrep/Trivy/TruffleHog/gitleaks, Nu HTML Checker + html-validate, Scrapy crawl + Lychee, Lighthouse CI, Playwright + axe + pa11y cross-browser sweep, k6 load (local only), ZAP/testssl — and record raw errors in docs/audits/<date>/INSPECTION_LOG.md. Use for "audit the site", "re-run the audit", "run phase P3", "check links/a11y/perf/security", or before a release.
---

# Website audit (portfolio_version_2)

Source of truth for commands: `docs/tooling/RUNBOOK.md`. Tool versions & gotchas: `docs/tooling/ENVIRONMENT_SETUP.md`. Tool choices: `docs/tooling/TOOL_SELECTION.md`.

## Rules (non-negotiable)
1. **Production is passive only**: crawl (robots obeyed, 1 req, 0.5 s delay), Lychee, Lighthouse, ZAP *baseline*, testssl, header curls. Never run k6, ZAP full/API scans, brute-force or rate-limit probes against `www.yassinechouraichi.com`.
2. Before E2E/integration runs: `docker exec portfolio_postgres psql -U postgres -d portfolio_db -c "select provider,key_mask from ai_providers;"` — a mask not ending in `1234` is the user's real key → snapshot first. Always take `pg_dump` to `reports/audit-raw/db-snapshot/`.
3. Raw output → `reports/audit-raw/` (git-ignored). Write tool JSON from Git Bash, not PowerShell 5.1 (UTF-16). Vitest runs from PowerShell.
4. Output of an audit is an **inspection log** (facts + evidence path + stable ID like `P2-04`), not a report, unless the user asks for analysis.

## Steps
1. Boot the stack: build images (`docker build`, never `compose --build`), then
   `docker compose -f docker-compose.yml -f docker-compose.local.yml -f scripts/audit/docker-compose.audit.yml up -d --no-build`; wait for `:3000/healthz` and `:4000/api/v1/health`.
2. Run the phases the user asked for (default all) from the RUNBOOK: P0 baseline → P1 security static → P2 markup → P3 crawl/links → P4 Lighthouse CI → P5/P6 browser sweep (`scripts/audit/playwright/`) + pa11y → P7 k6 (local) → P8 runtime security.
3. Summarize with the helpers: `scripts/audit/summarize-vnu.mjs`, `scripts/audit/summarize-browser.mjs`, `scripts/audit/crawl/analyze_crawl.py`.
4. Create `docs/audits/<YYYY-MM>-<name>/INSPECTION_LOG.md` (copy the structure of `docs/audits/2026-12-full-audit/INSPECTION_LOG.md`); when re-auditing, mark each previous ID as still-present / fixed / changed.
5. Update `docs/audits/README.md` index.

## Connectors
`.mcp.json` registers Playwright MCP (interactive browser checks) and Chrome DevTools MCP (performance traces, network/console inspection) for manual verification of findings.
