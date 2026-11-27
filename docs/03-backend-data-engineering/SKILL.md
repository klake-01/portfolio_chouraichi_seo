> Project copy of wee-backend-data v1.0, installed 2026-11-14.

---
name: wee-backend-data
description: WEE Layer 03. Inspects and governs the backend, database, data model, migrations, API contracts, authentication/authorization, security, storage, integrations and infrastructure of a website or web app (or documents their absence for static/front-end-only sites) — producing docs/03-backend-data-engineering/ and updating the WEE orchestrator. Use for "run backend-data-engineering", "layer 3", "document the database/API", "schema", "auth", or as step 3 after wee-system-architecture.
---

# Layer 03 — Backend & Data Engineering

**Skill version 1.0** · Prerequisites: Layers 01–02.
Follow `<skill-dir>/references/layer-protocol.md`.

## Objective
Establish and govern backend, database, data models, API contracts, authentication/authorization, security, and infrastructure. Documents the current absence of runtime databases and establishes the authoritative architecture for the planned Docker containerized backend with PostgreSQL and Redis.

## Mandatory rules
1. Inspect the current database/schema before designing anything new.
2. Never duplicate an existing entity without written justification.
3. Preserve data integrity (constraints, FKs, unique keys, transactions).
4. Schema changes only through version-controlled migrations — never manual prod edits.
5. Every endpoint has a documented contract (method, path, auth, request, response, errors).
6. Validate all external input at the boundary (schema validation with Zod / JSON Schema).
7. Protect sensitive data (PII minimisation, hashing, encryption at rest where needed).
8. Least-privilege access for users, roles, service keys and DB users.
9. Document relationships and data ownership (which module may write which table).
10. Every migration has a rollback/recovery plan; backups verified, not assumed.
11. **Never expose secrets** — no values in docs, logs or reports; key names only.
12. No new infrastructure without a defined requirement.
13. Read-only during generation: never run migrations, seeders or writes.
