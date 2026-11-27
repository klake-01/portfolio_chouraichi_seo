# API Governance Rules

**Last verified:** 2026-11-14

## 1. URL Path Conventions & Versioning
- **Prefix:** All backend endpoints must be prefixed with `/api/v1/` to clearly separate API traffic from static frontend page routes.
- **Resource Naming:** Nouns in plural kebab-case (e.g. `/api/v1/client-leads`, `/api/v1/articles`, `/api/v1/quick-audits`, `/api/v1/bookings`).
- **RPC Action Endpoints:** When an action does not map cleanly to standard REST CRUD, append a verb: `/api/v1/quick-audits/analyze`, `/api/v1/auth/login`.

## 2. HTTP Method & Status Mapping

| Method | Idempotent | Standard Success Code | Use Case |
|---|---|---|---|
| `GET` | Yes | `200 OK` | Retrieve entities or query lists |
| `POST` | No | `201 Created` or `200 OK` | Create leads, submit audits, schedule bookings |
| `PUT` | Yes | `200 OK` | Full entity replacement |
| `PATCH` | Yes | `200 OK` | Partial updates (e.g. update lead status to 'contacted') |
| `DELETE` | Yes | `204 No Content` | Delete/archive entities |

## 3. Rate Limiting Governance (Redis-Backed)
To prevent scraping, spam submissions, and Denial of Service (DoS):
1. **Public Form Endpoints (`/api/v1/client-leads`, `/api/v1/quick-audits`, `/api/v1/bookings`):**
   - Window: 15 minutes.
   - Limit: Maximum 5 submissions per IP address.
   - Storage: Redis sliding window counter (`@fastify/rate-limit` using `redis` store).
2. **Public Content Endpoints (`GET /api/v1/articles`):**
   - Window: 1 minute.
   - Limit: 120 requests per IP address.
3. **Authentication Endpoints (`/api/v1/auth/login`):**
   - Window: 15 minutes.
   - Limit: 5 failed attempts per IP / username before temporary lockout.

## 4. Security Headers & CORS Policy
- **CORS:** Restrict `Access-Control-Allow-Origin` strictly to the production frontend domain (`https://www.yassinechouraichi.com`) and local development origins (`http://localhost:3000`, `http://127.0.0.1:3000`). Wildcard `*` origins are forbidden on authenticated endpoints.
- **CSRF Protection:** Authenticated administrative requests using browser cookies must validate SameSite `Lax` or `Strict` and require an anti-CSRF token header (`x-csrf-token`).
