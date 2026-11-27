# Database Governance Rules

**Last verified:** 2026-11-14

## 1. Engine Standards & Allocations
- **Primary Relational Store:** **PostgreSQL 16+** (Alpine container in Docker).
  - Handles persistent domain records: Articles, Categories, Leads/Clients, QuickAuditRequests, Bookings, PrivacyRequests, AdminUsers.
- **In-Memory Cache & Ephemeral Store:** **Redis 7+** (Alpine container in Docker).
  - Handles rate-limiting token buckets, API session tokens, pre-calculated SEO audit caches, and background job queue state (BullMQ).

## 2. Relational Schema & Table Conventions
1. **Naming Conventions:**
   - Table names: `snake_case`, pluralized (e.g. `articles`, `client_leads`, `audit_requests`, `admin_users`).
   - Column names: `snake_case` (e.g. `created_at`, `client_email`, `is_published`).
   - Foreign key columns: `singular_table_id` (e.g. `category_id`, `client_id`).
   - Primary keys: UUIDv7 or `gen_random_uuid()` (standard `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`) to eliminate enumeration attacks.
2. **Mandatory Timestamps:**
   - Every persistent table must declare `created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL` and `updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL`.
3. **Data Integrity & Constraints:**
   - Foreign keys must explicitly define `ON DELETE` behavior (`ON DELETE RESTRICT` for financial/lead records; `ON DELETE CASCADE` only for pure child lookup rows).
   - Unique constraints must be enforced at the database level (e.g. unique article slugs per language: `UNIQUE(slug, lang)`).

## 3. Migration & Versioning Governance
1. **Strictly Versioned Migrations:** Direct manual schema mutations in staging or production databases are **strictly forbidden**.
2. **Migration Tooling:** Managed exclusively via **Prisma Migrate** (`prisma/migrations/`) or **Drizzle Kit**.
3. **Rollback & Safety Verification:**
   - Every schema migration script must have a corresponding rollback strategy verified in local Docker before landing.
   - Column drops or table renames must follow the 2-step expand/contract migration pattern to ensure zero-downtime deployments.
4. **Automated Seed Data:** Development seed scripts (`prisma/seed.ts`) must populate deterministic fixtures for local developer testing.
