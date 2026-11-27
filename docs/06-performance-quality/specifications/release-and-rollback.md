# Release & Rollback Procedures Specification

| Document Metadata | Details |
|---|---|
| Document Type | Release Engineering & Rollback Specification |
| Layer | 06 — Performance, Quality & Maintenance Engineering |
| Status | APPROVED |
| Version | 1.0 |
| Scope | Release lifecycle, tagging, CI/CD pipeline, zero-downtime rollback |

---

## 1. Release Lifecycle & Gating

Every production release follows a deterministic 5-stage progression:

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  1. PRE-FLIGHT│ ──> │  2. BUILD    │ ──> │  3. VERIFY   │ ──> │  4. DEPLOY   │ ──> │  5. POST-RUN │
│  Lint & Types│     │  Vite & HTML │     │  E2E & CWV   │     │  Docker Push │     │  Healthcheck │
└──────────────┘     └──────────────┘     └──────────────┘     └──────────────┘     └──────────────┘
```

### Stage 1: Pre-Flight Checks
- TypeScript compilation: `npm run lint` (`tsc --noEmit`) passes with 0 errors.
- Documentation integrity: `python validate_docs.py` passes with 0 errors.
- Secret scan: Ensure no local `.env` keys exist in committed code.

### Stage 2: Production Build
- Execute `npm run build`.
- Verify generation of `dist/` directory containing all 42 static route directories and assets.
- Verify asset bundle size budgets (`vendor-react < 80 kB gzip`, `index.js < 50 kB gzip`).

### Stage 3: Automated Verification
- Run proposed smoke test suite against preview server (`npm run test:e2e`).
- Verify HTTP 200 responses on all localized mother pages (`/fr/`, `/en/`, `/seo/referencement-technique/`, `/seo/audit-seo/`).
- Verify zero browser console errors and zero 404 asset requests.

### Stage 4: Production Deployment
- Build multi-stage Docker image: `docker build -t portfolio:vX.Y.Z .`.
- Tag image as `:latest` and `:vX.Y.Z`.
- Deploy container behind reverse proxy (Nginx / Cloudflare CDN).

### Stage 5: Post-Deployment Smoke Check
- Send HTTP GET request to `https://www.yassinechouraichi.com/` and check response code is `200 OK`.
- Validate SSL certificate validity and security headers (`HSTS`, `CSP`).

---

## 2. Emergency Rollback Procedure

If a critical regression occurs in production (e.g., SEO canonical errors, client-side hydration crash, broken lead form):

### Rollback SLA: `< 2 minutes` to complete restoration.

### Execution Steps:
1. **Container Rollback:**
   Point reverse proxy immediately back to the previous stable Docker container tag:
   ```bash
   docker stop portfolio-live
   docker run -d --name portfolio-live -p 80:80 portfolio:vPreviousTag
   ```
2. **CDN Cache Purge:**
   Trigger Cloudflare/CDN cache purge for all HTML pages (`purge_everything`).
3. **Git Tag Reversion:**
   Create an annotated hotfix branch or revert commit:
   ```bash
   git revert HEAD -m "revert: rollback release vX.Y.Z due to issue #..."
   git push origin main
   ```
4. **Post-Mortem Documentation:**
   Document incident in `docs/history/quality-audits/<date>-incident.md` detailing root cause, time to restore, and preventative measures.
