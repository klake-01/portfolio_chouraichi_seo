# Tool Selection — Handbook vs this project

Source: *Website Testing Tools Handbook* (Nov 2026 edition, ~60 tools in 10 categories). Selection made 2026-12-01 for this stack: React 19 + Vite 8 + Tailwind 4 SSG prerender → Nginx; Fastify 5 + Prisma 6 + PostgreSQL + Redis in Docker; production via DeployOS + Cloudflare Tunnel.

Rule: one tool per job. A tool is added only when it detects a failure class nothing in the repo already detects.

| Category | Adopted (new) | Already in repo | Skipped — reason |
|---|---|---|---|
| Browser E2E | — | Playwright (`tests/e2e`, specs 00–10) | Cypress, Selenium, Puppeteer, WebdriverIO, Robot Framework — duplicate Playwright |
| Performance (lab) | Lighthouse 13 + Lighthouse CI | Lighthouse JSON + `scripts/performance/*.py` | WebPageTest (heavy self-host); sitespeed.io/Browsertime — only if LHCI cannot explain a regression |
| Field CWV | web-vitals (needs app code → future batch) | OpenReplay tracker | — |
| Load | k6 | — | Locust, JMeter, Gatling, Artillery, Fortio, Autocannon — one load tool is enough |
| Crawl / SEO | Scrapy (inventory spider), Lychee (links), Nu HTML Checker (vnu), html-validate | `npm run ci:seo` gate | Crawl4AI (AI extraction, not validation), broken-link-checker (unmaintained), webhint (low activity) |
| Accessibility | @axe-core/playwright, pa11y-ci (HTML_CodeSniffer runner) | — | `axe-playwright` (community wrapper; official Deque package preferred). Accessibility Insights = manual browser extension, used for manual passes |
| Visual regression | Playwright `toHaveScreenshot` (no new dependency) | Playwright | BackstopJS, reg-suit, jest-image-snapshot, Storybook — overkill for this site |
| Security | OWASP ZAP, Trivy, Semgrep, testssl.sh, TruffleHog | gitleaks, `npm audit`, `npm run ci:security` | Nuclei, BBOT — attack-surface recon, not needed for one owned site |
| API / unit / integration | — | Vitest (+ coverage-v8, Testing Library), `node --test`, integration suites | Jest (Vitest), Supertest (Fastify `inject`), Testcontainers (compose already), Bruno/MSW optional |
| Monitoring | Sentry (recommended, needs app code → future batch) | OpenReplay, custom analytics | Umami (duplicate analytics), Prometheus/Grafana (overkill for a single DeployOS host; revisit if traffic grows) |

## Pipeline placement (handbook §10 mapped to this repo)
| Stage | Tools | Where |
|---|---|---|
| Every change | `tsc`, Vitest, html-validate, Semgrep, gitleaks | CI Stage 1 (Semgrep/html-validate not yet wired) |
| Preview / PR | Playwright, axe, LHCI (warn), `ci:seo` | CI Stage 2–3 (axe/LHCI not yet wired) |
| Scheduled | Scrapy crawl, Lychee, LHCI on prod, ZAP baseline, testssl | manual today → candidate weekly workflow |
| Before release | k6 on Docker staging, ZAP full on staging, Trivy images | manual (`docs/tooling/RUNBOOK.md`) |
| After release | OpenReplay, (Sentry), prod smoke | CI Stage 4 + dashboards |
