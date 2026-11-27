# Plan: Backend, Database & Admin E2E Playwright Suite with Defensive Security Hardening

Date: 2026-11-18 · Status: IMPLEMENTED & VERIFIED · Playbook: new · Mode: task
Scope: Backend (`fastify`), Database (`postgresql` via `prisma`), Cache (`redis`), and Admin Dashboard (`/my-admin-portfolio-dashboard`)
Layers: L03 Backend & Data Engineering, L06 Performance & Quality, L02 System Architecture

---

## 1. Executive Summary & Objective

In alignment with WEE Layer 03 (Backend & Data Engineering) and Layer 06 (Quality & Security), this plan establishes an automated, exhaustive **End-to-End Playwright Validation Suite** and **Defensive Security Hardening Verification** for the entire backend and database stack:
- Multi-container Docker ecosystem: `portfolio_backend` (Fastify 5 + Node.js 22), `portfolio_postgres` (PostgreSQL 16), `portfolio_redis` (Redis 7), and `portfolio_frontend` (Nginx + React 19).
- Secure Admin Portal: [`http://localhost:3000/my-admin-portfolio-dashboard`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/admin/AdminDashboardPage.tsx).

### Core Goals:
1. **Full Lifecycle E2E Playwright Verification**: Authenticate, manage client leads, review diagnostic quick audits, update status flags with real-time PostgreSQL persistence, inspect analytics telemetry, and verify session management.
2. **Defensive Security & Anti-Hacking Suite**: Execute rigorous automated security audits testing SQL injection parameterization, brute-force rate limit lockout, session token integrity, boundary validation, and XSS containment.

---

## 2. Invariants & Security Guardrails

- **Zero Weaponized Exploits**: Defensive verification only using benign diagnostic strings and boundary conditions.
- **Strict Parameterization**: Verify Prisma ORM parameterizes 100% of queries with zero raw string interpolation.
- **Credential Integrity**: The canonical administrator credentials (`admin@chouraichi-seo.com`) will remain intact, with temporary testing passwords restored automatically.
- **Least-Privilege Isolation**: All administrative endpoints must reject unauthenticated or forged requests with HTTP 401 Unauthorized.
- **Performance & Health**: Containers must remain 100% healthy before, during, and after test execution.

---

## 3. Test Suites & Verification Scope

### Suite A: Full Admin Dashboard E2E Workflow (`scratch/test_admin_e2e_full.cjs`)
1. **Admin Authentication**:
   - Navigate to `/my-admin-portfolio-dashboard`.
   - Submit valid credentials (`admin@chouraichi-seo.com` / `AdminSecure2026!`).
   - Verify `session_token` HTTP-only cookie set with `SameSite=lax`.
   - Verify successful dashboard landing showing authenticated status.
2. **Lead Submission & Database Mutation**:
   - Send programmatic client lead payload via `POST /api/v1/client-leads`.
   - Verify record created in PostgreSQL `client_leads` table with status `NEW`.
   - Navigate to **Demandes Commerciales** tab in Admin Dashboard -> verify new lead appears in table.
   - Patch lead status to `CONTACTED` via UI -> verify database record updates and persists upon page refresh.
3. **Quick Audit Diagnostic Ingestion**:
   - Send diagnostic inquiry payload via `POST /api/v1/quick-audits`.
   - Verify record created in PostgreSQL `audit_inquiries` table with status `PENDING`.
   - Navigate to **Audits Express** tab in Admin Dashboard -> verify audit item renders.
   - Patch audit status to `ANALYZED` -> verify database update.
4. **Live Analytics Ingestion & Telemetry**:
   - Ingest page view via `POST /api/v1/analytics/track`.
   - Ingest cookie consent via `POST /api/v1/analytics/consent`.
   - Navigate to **Vue d'ensemble** -> verify counters increment dynamically.
5. **Secure Logout**:
   - Click **Déconnexion** in dashboard.
   - Verify `session_token` cookie cleared.
   - Verify redirection back to login view.

---

### Suite B: Defensive Security & Anti-Hacking Hardening (`scratch/test_security_hardening.cjs`)
1. **SQL Injection Defense**:
   - Send classic SQL injection probe strings in:
     - Login email: `admin' OR '1'='1' --` and `test@domain.com' UNION SELECT ...`
     - Lead search query & filter parameters.
     - Patch status parameters with malformed string payloads.
   - **Verification**: Zod schema boundary validation rejects invalid formats with HTTP 400, and Prisma parameterization neutralizes all SQL payloads, returning HTTP 401 on invalid credentials with **zero SQL syntax errors or database structure exposure**.
2. **Brute Force & Rate-Limit Lockout**:
   - Execute 6 rapid invalid login attempts to `/api/v1/auth/login`.
   - **Verification**: Redis-backed rate limiter activates on attempt 6, returning `HTTP 429 Too Many Requests` with rate limit headers and blocking further brute force guessing.
3. **Unauthorized Access & Token Tampering Defense**:
   - Request protected endpoints (`/api/v1/admin/leads`, `/api/v1/admin/audits`, `/api/v1/admin/analytics`, `/api/v1/auth/me`) with:
     - No cookie.
     - Tampered / forged JWT signature.
     - Invalid token string.
   - **Verification**: Fastify JWT verification strictly returns `HTTP 401 Unauthorized` with `{ success: false, error: { code: 'UNAUTHORIZED' } }`.
4. **Boundary Validation & Buffer/Payload Limits**:
   - Send oversized message payloads (> 3000 chars) to `/api/v1/client-leads`.
   - Send invalid email addresses, non-URL target inputs, and invalid status enum values.
   - **Verification**: Zod schema validation blocks invalid data at the controller boundary with structured HTTP 400 errors.
5. **XSS Payload Containment**:
   - Submit contact form message containing HTML/JS test payloads: `<script>alert('xss')</script>` and `<img src=x onerror=alert(1)>`.
   - Verify database stores strings as raw text without execution.
   - Inspect Admin Dashboard DOM via Playwright to verify React auto-escapes HTML and renders benign text with zero script execution.
6. **Container Health & Network Isolation**:
   - Query `/api/v1/health` and `/api/v1/ready`.
   - Verify PostgreSQL connection pool responds within < 50ms and Redis latency < 5ms.

---

## 4. Execution Workflow

```mermaid
flowchart TD
    A["1. Author Full E2E Playwright Suite (test_admin_e2e_full.cjs)"] --> B["2. Author Defensive Security Test Suite (test_security_hardening.cjs)"]
    B --> C["3. Execute E2E Suite & verify all mutations in PostgreSQL"]
    C --> D["4. Execute Security Suite (SQLi, Brute-Force, Auth Tampering, XSS)"]
    D --> E["5. Inspect & resolve any findings in Fastify or Prisma"]
    E --> F["6. Update docs/03-backend-data-engineering/ validation & CHANGELOG.md"]
    F --> G["7. Run WEE ecosystem validation (validate_docs.py)"]
```

---

## 5. Deliverables & Documentation Updates

1. **`scratch/test_admin_e2e_full.cjs`**: Automated Playwright script verifying all admin actions and database mutations.
2. **`scratch/test_security_hardening.cjs`**: Automated defensive security test suite verifying anti-hack resilience.
3. **`docs/03-backend-data-engineering/validation/api-validation.md`** & **`database-validation.md`**: Updated with verified test results and performance telemetry.
4. **`docs/history/CHANGELOG.md`**: Document Version 2.15 milestone.
