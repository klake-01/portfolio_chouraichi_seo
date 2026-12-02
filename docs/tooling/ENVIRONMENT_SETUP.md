# Audit Environment Setup (Windows 11 dev machine)

Installed and verified 2026-12-01. Strategy: **npm devDependencies for JS tools, Docker images for security/crawler tools** (avoids Java 17 and Python-3.15 wheel issues on Windows), winget for k6, an isolated venv for Scrapy.

## Installed tools and verified versions

| Tool | How installed | Verified version | Command |
|---|---|---|---|
| Playwright (+ Chromium, Firefox, WebKit) | npm devDep (existing) + `npx playwright install chromium firefox webkit` | 1.65.0 | `npx playwright …` |
| Lighthouse | `npm i -D lighthouse` | 13.6.0 | `npx lighthouse` |
| Lighthouse CI | `npm i -D @lhci/cli` | 0.16.1 | `npx lhci` |
| @axe-core/playwright | `npm i -D @axe-core/playwright` | (npm latest) | imported in `scripts/audit/playwright/site-audit.spec.ts` |
| pa11y-ci | `npm i -D pa11y-ci` | 5.0.0 | `npx pa11y-ci` (uses Playwright Chromium via `chromeLaunchConfig.executablePath`) |
| html-validate | `npm i -D html-validate` | 11.24.0 | `npx html-validate` |
| k6 | `winget install GrafanaLabs.k6` | 2.4.0 | `"C:\Program Files\k6\k6.exe"` (new shells: `k6`) |
| Scrapy | `python -m venv tools/.venv-audit` + `pip install scrapy` | 2.20.0 | `tools/.venv-audit/Scripts/scrapy.exe` |
| Lychee | `docker pull lycheeverse/lychee` | 0.24.2 | `docker run --rm lycheeverse/lychee …` |
| Nu HTML Checker (vnu) | `docker pull ghcr.io/validator/validator:latest` | 26.11.28 | `docker run --rm -v <dist>:/dist ghcr.io/validator/validator java -jar /vnu.jar …` |
| OWASP ZAP | `docker pull zaproxy/zap-stable` | stable 2026-11-29 | `zap-baseline.py` / `zap-full-scan.py` / `zap-api-scan.py` |
| Trivy | `docker pull aquasec/trivy` | 0.77.0 | `docker run --rm aquasec/trivy fs|image …` |
| Semgrep | `docker pull semgrep/semgrep` | image 2026-11-17 | `docker run --rm -v <repo>:/src semgrep/semgrep semgrep scan …` |
| testssl.sh | `docker pull ghcr.io/testssl/testssl.sh:latest` (Docker Hub `drwetter/testssl.sh:latest` no longer exists) | 3.3dev | `docker run --rm ghcr.io/testssl/testssl.sh <host>` |
| TruffleHog | `docker pull trufflesecurity/trufflehog` | 3.100.1 | `trufflehog filesystem /src` |
| gitleaks | winget (pre-existing) | 8.30.1 | `gitleaks dir .` (folder is not a git clone → `dir`, not `git`) |

`.gitignore` additions: `tools/.venv-audit/`, `reports/audit-raw/`, `.lighthouseci/`.

## Machine-specific gotchas
- `docker compose up --build` fails on this machine → `docker build -t portfolio_version_2-<svc> …` then `docker compose up -d --no-build`; after a backend build also `docker tag portfolio_version_2-backend portfolio_version_2-migrate`.
- Host port 5432 is used by another local project (`lucia-store-db-1`). Use the audit override: `docker compose -f docker-compose.yml -f docker-compose.local.yml -f scripts/audit/docker-compose.audit.yml up -d --no-build` (Postgres → host 5433; tests never use the host DB port).
- Run Vitest from PowerShell (Git Bash path-case bug). Write tool JSON from **Bash**, not PowerShell 5.1 redirects (`>` / `2>` produce UTF-16 with error-record noise).
- Docker volume paths from Git Bash: `MSYS_NO_PATHCONV=1 docker run -v "$(pwd -W)/dist:/dist" …`.
- `npm i` skipped install scripts (npm `allowScripts`): Puppeteer's Chrome download did not run → pa11y uses Playwright's Chromium path set in `scripts/audit/pa11yci.audit.json`.
- Python 3.15 is the system Python; Scrapy installed fine in the venv. Run Python on audit data with `-I`.

## Safety rules
1. Before any E2E/integration run: `select provider,key_mask from ai_providers;` — a mask not ending in `1234` is the user's real key; snapshot first. A full DB dump is taken before audits: `reports/audit-raw/db-snapshot/pre-audit-<date>.dump` (`pg_restore` to roll back).
2. Production (`www.yassinechouraichi.com`) gets **passive/read-only** traffic only: Scrapy crawl (robots obeyed, 1 req at a time, 0.5 s delay), Lychee, Lighthouse, ZAP *baseline*, testssl.sh, header curls.
3. Active scans (ZAP full/API), brute-force probes and k6 load run **only against the local Docker stack** (`127.0.0.1:3000` / `:4000`).
