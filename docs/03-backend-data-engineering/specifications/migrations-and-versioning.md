# Migrations and Versioning Specification

**Last verified:** 2026-11-14

## 1. Migration Strategy: Prisma Migrate

All PostgreSQL schema modifications are executed via **Prisma Migrate**:
- Migration folder: `backend/prisma/migrations/`
- Migration naming convention: `YYYYMMDDHHMMSS_<slug>` (e.g. `20261115120000_init_articles_and_leads`).
- Execution in Docker:
  - Development: `npx prisma migrate dev --name <migration_name>`
  - Production (Docker entrypoint, `migrate` job): `./node_modules/.bin/prisma db push --skip-generate`, run as the `node` user (npm/npx are removed from the runtime image)

## 2. Zero-Downtime Deployment & Safety Rules
1. **Never Drop or Rename in a Single Step (Expand/Contract Pattern):**
   - Step 1 (Expand): Add new nullable column. Deploy new backend code writing to both old and new columns.
   - Step 2 (Backfill): Migrate existing historical data.
   - Step 3 (Contract): Switch readers to new column and remove references to old column.
   - Step 4 (Cleanup): Drop old column in a subsequent migration.
2. **Lock Timeouts:**
   - Every migration must execute with a strict lock timeout (`SET lock_timeout = '3s';`) to prevent locking tables during high traffic.
3. **Rollback Protocols:**
   - Before running migrations in production, a pre-migration snapshot is captured (`pg_dump`).
   - Each migration directory includes a `down.sql` script detailing the inverse DDL commands needed to revert the schema change cleanly.
