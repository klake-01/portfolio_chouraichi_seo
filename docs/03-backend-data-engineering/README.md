# Layer 03 — Backend and Data Engineering

## A. Layer Identity

| Field | Value |
|---|---|
| **Layer Number** | 03 |
| **Layer Name** | Backend and Data Engineering |
| **Domain** | Backend services, database architecture, data modeling, API contracts, security & Docker infrastructure |
| **Purpose** | Govern the data layer, document current static front-end constraints, and establish the technical blueprint for the planned Fastify + PostgreSQL + Redis Docker backend |
| **Version** | 1.0 |
| **Status** | NEEDS_REVIEW |

## B. Primary Goal
Establish full architectural and data governance for the portfolio: document the current absence of runtime databases, audit simulated form behaviors, and specify the complete implementation blueprint for containerized PostgreSQL 16 (persistent articles, client leads, bookings) and Redis 7 (rate limiting, sessions, caching) using Fastify with TypeScript.

## C. Scope
- **Controls:** `docs/03-backend-data-engineering/` deliverables, specifications, rules, Prisma schemas, and reports.
- **Inspects:** `src/data/` static models, form implementations (`ContactSection.tsx`, `QuickAuditModal.tsx`, `BookCallPage.tsx`, `PrivacyRequestsPage.tsx`), `src/services/consentManager.ts`, backend package dependencies.
- **May Generate:** Database schemas, API contracts, security rules, Docker Compose infrastructure specifications, ER diagrams.
- **May Modify:** WEE orchestrator status and dependency links via `sync_orchestrator.py`.
- **Must Not Modify:** Source code in `src/`, application config files, production databases.
- **Depends On:** Layer 01 (`docs/01-codebase-intelligence/`), Layer 02 (`docs/02-system-architecture/`).

## D. Mandatory Rules
1. **Never Assume a Database:** Ground current specs in physical codebase reality (static front-end, zero active DB).
2. **Boundary Validation Mandatory:** Every inbound API request must be validated with Zod / JSON Schema.
3. **No Unversioned Schema Changes:** All database DDL must be versioned through Prisma Migrate scripts.
4. **Preserve Sensitive Data & PII:** Protect client contact info under Moroccan Law 09-08 and GDPR. Zero secrets logged or committed.
5. **Rate Limiting Enforcement:** Public forms must be shielded via Redis sliding-window token buckets.

## E. Skill Execution
- **When to Run:** Step 3 of WEE setup, or when designing/modifying database models, backend API endpoints, auth mechanisms, or Docker services.
- **Inputs:** `docs/01-codebase-intelligence/`, `docs/02-system-architecture/`, `src/data/`, form components.
- **Steps:** Audit current data sources & forms → Evaluate backend framework (Fastify vs NestJS) → Model PostgreSQL entities → Model Redis cache & rate-limiting → Author API contracts → Specify Docker Compose setup → Validate via `validate_docs.py`.
- **Outputs:** 16 specifications, rules, schemas, and reports in `docs/03-backend-data-engineering/`.
- **Completion Check:** Passes `validate_docs.py` with 0 errors.

## F. Deliverables

| Path | Purpose |
|---|---|
| `README.md` | Contract A–J for Layer 03 |
| `SKILL.md` | Project copy of `wee-backend-data` skill |
| `rules/backend-engineering-rules.md` | Fastify standards, boundary validation, controller-service patterns |
| `rules/database-governance.md` | PostgreSQL 16 & Redis 7 naming, constraints, and migration rules |
| `rules/api-governance.md` | REST conventions, HTTP status codes, Redis rate limiting rules |
| `rules/security-rules.md` | PII minimization (Law 09-08 / GDPR), Argon2id hashing, XSS/SQLi defense |
| `specifications/backend-architecture.md` | Fastify vs NestJS evaluation, container architecture & block diagram |
| `specifications/database-architecture.md` | PostgreSQL engine config, connection pooling, Redis caching & backups |
| `specifications/data-model-and-entities.md` | 6 core domain entities (Articles, Leads, Bookings) with ER diagram |
| `specifications/database-schema.md` | Complete Prisma schema (`schema.prisma`) and SQL definitions |
| `specifications/relationships-and-integrity.md` | Foreign key cascades, B-tree/GIN indexing, GDPR erasure protocol |
| `specifications/migrations-and-versioning.md` | Prisma Migrate workflow, zero-downtime rules, rollback plan |
| `specifications/api-contracts.md` | Endpoint contracts for all forms (Contact, QuickAudit, Booking, Privacy) |
| `specifications/authentication-and-authorization.md` | Redis stateful sessions, HttpOnly cookies, Argon2id, RBAC matrix |
| `specifications/storage-and-integrations.md` | S3/R2 media storage, transactional email (Resend/Postmark) |
| `specifications/infrastructure-and-environments.md` | Complete multi-container `docker-compose.yml` & env variable inventory |
| `validation/database-validation.md` | Database readiness and governance checklist |
| `validation/api-validation.md` | API contracts, rate limiting, and security checklist |
| `reports/backend-data-inspection-report.md` | Authoritative 11-section backend inspection report |

## G. Validation
Checklists maintained at [validation/database-validation.md](validation/database-validation.md) and [validation/api-validation.md](validation/api-validation.md). Verified via `validate_docs.py`.

## H. Reports
Authoritative report located at [reports/backend-data-inspection-report.md](reports/backend-data-inspection-report.md).

## I. Maintenance
Trigger Layer 03 re-inspection whenever:
- A new database entity or field is introduced.
- A new API endpoint or form submission handler is created.
- The backend framework or container architecture is modified.
- Authentication, session mechanisms, or regulatory compliance policies change.

## J. Dependencies
- Depends On: `docs/01-codebase-intelligence/` (Layer 01), `docs/02-system-architecture/` (Layer 02).
- Feeds Into: `docs/04-seo-engineering/` (Layer 04), `docs/05-design-system/` (Layer 05), `docs/06-performance-quality/` (Layer 06).
- Orchestrator: [docs/ORCHESTRATOR.md](../ORCHESTRATOR.md).
