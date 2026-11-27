# Backend Architecture Specification

**Last verified:** 2026-11-14

## 1. Current State: Zero Active Runtime Backend

At present, the project operates entirely without an active backend server:
- Frontend is a static React 19 Single Page Application with build-time prerendering (`seoPlugin.ts`).
- Forms (`ContactSection`, `QuickAuditModal`, `PrivacyRequestsPage`, `BookCallPage`) simulate submissions in client memory.
- Leftover unused dependencies exist in `package.json` (`express`, `@google/genai`, `dotenv`) without active server execution.

## 2. Target Architecture: Containerized Fastify + PostgreSQL + Redis Stack

To support persistent articles/blog content, client lead management, and automated audit processing, the target architecture establishes an independent containerized backend service running in Docker alongside the frontend.

### 2.1 Backend Framework Evaluation & Decision

| Framework | Language | Throughput / Perf | Type Sharing with React 19 | Ecosystem & Overhead | Verdict |
|---|---|---|---|---|---|
| **Fastify** | TypeScript | **Ultra-High** (> 35k req/s) | **Native & Seamless** (shared Zod schemas) | Lightweight, low memory (~40MB RAM), native JSON Schema | **RECOMMENDED & APPROVED** |
| **NestJS** | TypeScript | High (~15k req/s) | Seamless | Heavyweight enterprise decorators, high cognitive load | Viable alternative for large enterprise teams |
| **Express** | TypeScript | Moderate (~8k req/s) | Good | Legacy architecture, slower async router, no native schema validation | Rejected (outdated standard) |
| **FastAPI** | Python | High (~20k req/s) | Poor (requires separate TS types generator) | Excellent for AI, but splits codebase into dual-language stack | Secondary option only if heavy Python ML is required |

**Decision:** **Fastify with TypeScript** is selected as the primary backend framework. It provides unmatched Node.js throughput, zero-copy JSON serialization, native schema validation, and allows full TypeScript contract sharing with the frontend application.

### 2.2 System Block Diagram

```mermaid
flowchart TD
    subgraph ClientLayer ["Client Layer (Browser)"]
        UI["React 19 Frontend (SPA / Prerendered)"]
        Forms["Forms: Contact, QuickAudit, Booking, Privacy"]
    end

    subgraph DockerEnv ["Docker Environment (docker-compose)"]
        Nginx["Nginx Reverse Proxy (:80 / :443)"]
        
        subgraph BackendService ["Backend API Container (:4000)"]
            Fastify["Fastify TypeScript Server"]
            Zod["Zod Route Input Validation"]
            Services["Domain Services (Articles, Leads, Audits, Auth)"]
            Prisma["Prisma ORM (Data Layer)"]
        end

        subgraph DataStores ["Data & Cache Storage"]
            Postgres[("PostgreSQL 16: Persistent Store (Articles, Leads, Bookings)")]
            Redis[("Redis 7: Rate-Limit, Sessions, Audit Cache")]
        end
    end

    UI & Forms -->|"HTTPS Requests /api/v1/*"| Nginx
    Nginx -->|"Proxy Pass /api/v1/*"| Fastify
    Fastify --> Zod --> Services --> Prisma
    Fastify <-->|"Sliding Window & Session Tokens"| Redis
    Prisma <-->|"Type-Safe Queries (Connection Pool)"| Postgres
```

## 3. Communication & Integration Flow
- The frontend makes asynchronous `fetch()` requests to `/api/v1/...` endpoints.
- In development (Localhost), Vite proxies `/api` to `http://localhost:4000` via `vite.config.ts:server.proxy`.
- In production (Docker), Nginx intercepts `/api/v1/` and routes traffic internally to the `backend` container on Docker's private bridge network, shielding the database and Redis from external exposure.
