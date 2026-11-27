# Database Architecture Specification

**Last verified:** 2026-11-14

## 1. Engine Specifications

### 1.1 PostgreSQL 16 (Relational Primary Store)
- **Container Image:** `postgres:16-alpine`
- **Port:** Internal Docker port `5432` (not exposed to public internet)
- **Collation & Encoding:** `UTF-8` / `C.UTF-8` (mandatory for Arabic and French multilingual characters)
- **Connection Pooling:** Managed via Prisma Client connection pool or PgBouncer in high-traffic scenarios (pool size: 10–20 connections per container).

### 1.2 Redis 7 (In-Memory Cache & Token Store)
- **Container Image:** `redis:7-alpine`
- **Port:** Internal Docker port `6379`
- **Persistence Mode:** Append-Only File (AOF) with `appendfsync everysec` for durable rate-limiting counters.
- **Max Memory Policy:** `allkeys-lru` (evicts least recently used cache items when memory reaches 256MB limit).
- **Key Namespaces:**
  - `rl:<ip>:<endpoint>` — Sliding window rate limit counters (TTL: 15 mins).
  - `sess:<session_id>` — Admin session token data (TTL: 8 hours).
  - `cache:articles:list` — Serialized article list cache (TTL: 1 hour, invalidated on mutation).
  - `cache:audit:<domain_hash>` — Cached Lighthouse/SEO telemetry scores (TTL: 24 hours).

## 2. Current In-Memory Data Migration Plan
Currently, all content resides in `src/data/`:
- `portfolioData.ts` (Case studies, testimonials, FAQs).
- `pricingConfig.ts` (Tiers, scopes, deliverables).
- `bookingConfig.ts` (Time slots, consultation formats).

### Migration Steps to Database:
1. **Seed Pipeline:** Develop a seed script (`prisma/seed.ts`) that reads the existing TypeScript records and populates PostgreSQL initial tables.
2. **Dual-Read Transition:** During initial rollout, the frontend can query the API for dynamic blog articles while retaining static fallbacks from `src/data/` for critical homepage sections to preserve zero-latency performance.

## 3. Backup, Disaster Recovery & High Availability
- **Automated Nightly Dumps:** Scheduled cron job in Docker executing `pg_dump -Fc` compressed snapshots.
- **Storage:** Encrypted backups pushed to external off-site object storage (S3/Cloudflare R2).
- **Recovery Time Objective (RTO):** < 30 minutes.
- **Recovery Point Objective (RPO):** < 24 hours.
