# Audit Runbook — commands per phase

Run from the repo root. Raw output → `reports/audit-raw/` (git-ignored). Use Git Bash unless marked **PS** (PowerShell).

## Prepare the local stack
```bash
docker build -t portfolio_version_2-backend ./backend && docker tag portfolio_version_2-backend portfolio_version_2-migrate
docker build -t portfolio_version_2-frontend .
docker compose -f docker-compose.yml -f docker-compose.local.yml -f scripts/audit/docker-compose.audit.yml up -d --no-build
docker exec portfolio_postgres psql -U postgres -d portfolio_db -c "select provider,key_mask from ai_providers;"   # safety check
docker exec portfolio_postgres pg_dump -U postgres -d portfolio_db -Fc -f /tmp/pre-audit.dump && docker cp portfolio_postgres:/tmp/pre-audit.dump reports/audit-raw/db-snapshot/
```

## P0 — Baseline health
| Check | Command |
|---|---|
| Typecheck | `npm run lint` |
| Build + prerender | `npm run build` |
| SEO gate | `npm run ci:seo` |
| Unit/component (**PS**) | `npm run test:unit` |
| Integration (**PS**) | `npm run test:integration` |
| E2E | `npx playwright test tests/e2e/specs/ --config=tests/e2e/playwright.config.ts --workers=1` |
| Nginx contracts | `npm run ci:nginx` |
| Security gate | `npm run ci:security` |

## P1 — Code, dependency & secret security
```bash
W=$(pwd -W)
MSYS_NO_PATHCONV=1 docker run --rm -v "$W:/src" semgrep/semgrep semgrep scan --config p/typescript --config p/react --config p/nodejs --config p/secrets --config p/dockerfile \
  --exclude node_modules --exclude dist --exclude tools --exclude reports --exclude scratch --exclude backups --json --output /src/reports/audit-raw/p1-semgrep.json /src
MSYS_NO_PATHCONV=1 docker run --rm -v "$W:/src" -v trivy-cache:/root/.cache aquasec/trivy fs --scanners vuln,secret,misconfig --skip-dirs node_modules --skip-dirs backend/node_modules --skip-dirs tools --skip-dirs dist --format json --output /src/reports/audit-raw/p1-trivy-fs.json /src
MSYS_NO_PATHCONV=1 docker run --rm -v //var/run/docker.sock:/var/run/docker.sock -v trivy-cache:/root/.cache aquasec/trivy image --severity HIGH,CRITICAL portfolio_version_2-backend
MSYS_NO_PATHCONV=1 docker run --rm -v "$W:/src" trufflesecurity/trufflehog filesystem /src --exclude-paths=/src/scripts/audit/trufflehog-exclude.txt --json --no-update
gitleaks dir . --redact --report-format json --report-path reports/audit-raw/p1-gitleaks.json
npm audit --json; (cd backend && npm audit --json)
```

## P2 — HTML / markup
```bash
MSYS_NO_PATHCONV=1 docker run --rm -v "$(pwd -W)/dist:/dist" ghcr.io/validator/validator:latest java -jar /vnu.jar --skip-non-html --format json --exit-zero-always /dist 2> reports/audit-raw/p2-vnu-dist.json
node scripts/audit/summarize-vnu.mjs reports/audit-raw/p2-vnu-dist.json > reports/audit-raw/p2-vnu-summary.txt
npx html-validate --config scripts/audit/htmlvalidate.audit.json --formatter json "dist/**/*.html" > reports/audit-raw/p2-html-validate.json
```

## P3 — SEO crawl & links (production, polite)
```bash
tools/.venv-audit/Scripts/scrapy.exe runspider scripts/audit/crawl/site_spider.py -a base=https://www.yassinechouraichi.com -O reports/audit-raw/p3-crawl.jsonl
tools/.venv-audit/Scripts/python.exe -I scripts/audit/crawl/analyze_crawl.py reports/audit-raw/p3-crawl.jsonl     # -> inventory CSV + issues list
MSYS_NO_PATHCONV=1 docker run --rm lycheeverse/lychee --no-progress --max-concurrency 4 --format markdown --include-fragments --accept '200..=299,403,429' $(tr -d '\r' < reports/audit-raw/p3-urls.txt)
```

## P4 — Performance (Lighthouse CI)
**PS**:
```powershell
$env:CHROME_PATH="$env:LOCALAPPDATA\ms-playwright\chromium-1255\chrome-win64\chrome.exe"
foreach ($ff in 'mobile','desktop') { $env:LHCI_FORM_FACTOR=$ff; Remove-Item -Recurse -Force .lighthouseci -ErrorAction SilentlyContinue
  npx lhci collect --config=scripts/audit/lighthouserc.cjs; npx lhci assert --config=scripts/audit/lighthouserc.cjs; npx lhci upload --config=scripts/audit/lighthouserc.cjs }
```
`LHCI_BASE=http://127.0.0.1:3000` to audit the local build instead of production. Existing comparators: `scripts/performance/compare_reports.py`.

## P5/P6 — Accessibility, functional & cross-browser
```bash
npx playwright test --config=scripts/audit/playwright/playwright.audit.config.ts     # 5 projects x all routes, axe on Chromium
node scripts/audit/summarize-browser.mjs > reports/audit-raw/p5-p6-summary.txt
npx pa11y-ci --config scripts/audit/pa11yci.audit.json --json > reports/audit-raw/p5-pa11y.json
```
Manual pass still required: keyboard-only navigation, visible focus, 200 % zoom, NVDA spot-check.

## P7 — Load (LOCAL ONLY)
```bash
for p in smoke normal spike; do k6 run -e BASE=http://127.0.0.1:3000 -e PROFILE=$p --summary-export reports/audit-raw/p7-k6-$p.json scripts/audit/k6/load-public.js; done
docker stats --no-stream   # sample during the run
```

## P8 — Runtime security
```bash
# production: passive only
MSYS_NO_PATHCONV=1 docker run --rm -v "$(pwd -W)/reports/audit-raw/p8-zap:/zap/wrk:rw" -u root zaproxy/zap-stable zap-baseline.py -t https://www.yassinechouraichi.com/ -m 2 -J zap-baseline-prod.json -r zap-baseline-prod.html
MSYS_NO_PATHCONV=1 docker run --rm ghcr.io/testssl/testssl.sh:latest --quiet --color 0 www.yassinechouraichi.com
# local only: active scan (container reaches the host via host.docker.internal)
MSYS_NO_PATHCONV=1 docker run --rm -v "$(pwd -W)/reports/audit-raw/p8-zap:/zap/wrk:rw" -u root zaproxy/zap-stable zap-full-scan.py -t http://host.docker.internal:3000/ -m 5 -J zap-full-local.json -r zap-full-local.html
```
