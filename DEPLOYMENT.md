# Deploying on DeployOS

The repository is described by `docker-compose.yml` (what runs) and `.deployos/` (what Compose cannot say).

## Services

| Service | Type | Port | Public | Notes |
|---|---|---|---|---|
| `migrate` | job (tier 1) | — | no | `docker-entrypoint.sh migrate`: `prisma db push` (fails rather than lose data) + upsert seeds. Policy `on-change`. |
| `backend` | HTTP, internal | 4000 | no | Fastify API, health `/api/v1/health`. Starts after `migrate` exits 0. Volume `uploads_data` → `/app/uploads`. |
| `frontend` | HTTP | 80 | yes, `chouraichi-seo.com` | nginx + prerendered site, health `/healthz`; proxies `/api`, `/uploads`, `/blog`, sitemaps to `backend:4000`. |
| `postgres` | managed PostgreSQL 16 | 5432 | no | alias `postgres`; generated `DATABASE_URL`. Back it up from the Backups page. |
| `redis` | managed Redis 7, no auth | 6379 | no | alias `redis`; rate limiting only (API falls back to memory). |

## Variables to set in DeployOS

Required: `POSTGRES_PASSWORD` (or let DeployOS generate the database credentials), `JWT_SECRET`, `COOKIE_SECRET`,
`ADMIN_PASSWORD`. Optional: `ADMIN_EMAIL`, `ENCRYPTION_KEY`, the four `OPENREPLAY_*` variables
(see `deploy/openreplay/README.md` → "§5 on DeployOS"). Generate secrets with `openssl rand -hex 32`.

- Never reuse the local `.env` values in production.
- Changing `JWT_SECRET`/`ENCRYPTION_KEY` later makes the AI-provider keys stored in the database unreadable
  (re-enter them in the admin).
- The migrate job re-applies `ADMIN_PASSWORD` to the admin account on every run.

## Steps

1. Commit and push the branch (DeployOS only sees committed files; `.env`, `backups/`, `scratch/` are ignored).
2. DeployOS → new project from the repository → review the analysis: conflicts, environment inventory,
   security findings (the `sk-or-v1-mock-…` strings in `tests/` are fake fixtures), deployment plan.
3. Set the variables above, deploy, then check the readiness report.
4. Moving existing content: restore a `pg_dump` of the local database into the managed PostgreSQL, and copy the
   uploads volume (`docker run --rm -v portfolio_version_2_uploads_data:/v alpine tar c /v`) into the
   project's `uploads_data` volume. Volume file backups are not automatic on DeployOS yet.

## Local run

```bash
cp .env.example .env        # fill in values; uncomment COMPOSE_FILE to publish backend/db ports locally
docker compose up -d --build
```

Host ports for the backend (4000), PostgreSQL and Redis live in `docker-compose.local.yml`, which DeployOS never
reads, so in production only the frontend is published.

Where Compose builds are not allowed, build the images yourself (the job shares the backend image):

```bash
docker build -t portfolio_version_2-backend ./backend && docker tag portfolio_version_2-backend portfolio_version_2-migrate
docker build -t portfolio_version_2-frontend .
docker compose up -d --no-build
```
