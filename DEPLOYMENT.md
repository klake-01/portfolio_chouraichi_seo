# Deploying www.yassinechouraichi.com on DeployOS

The repository is described by `docker-compose.yml` (what runs) and `.deployos/` (what Compose cannot say).
Production runs on DeployOS on the owner's machine, published through a Cloudflare Tunnel; no inbound port is open.

```
visitor ─HTTPS─▶ Cloudflare ─▶ tunnel connector "deployos-cloudflared" (DeployOS, network deployos-net)
   www.yassinechouraichi.com, yassinechouraichi.com ─▶ http://deployos-proxy:80 (Traefik) ─▶ frontend (nginx)
                                                                         /api, /uploads, /blog, sitemaps ─▶ backend
   replay.yassinechouraichi.com ─▶ http://host.docker.internal:8090 ─▶ OpenReplay (deploy/openreplay)
```

## Services

| Service | Type | Port | Public | Notes |
|---|---|---|---|---|
| `migrate` | job (tier 1) | — | no | `docker-entrypoint.sh migrate`: `prisma db push` (fails rather than lose data) + upsert seeds. Policy `on-change`. |
| `backend` | HTTP, internal | 4000 | no | Fastify API, health `/api/v1/health`. Starts after `migrate` exits 0. Volume `uploads_data` → `/app/uploads`. |
| `frontend` | HTTP | 80 | yes | nginx + prerendered site, health `/healthz`; proxies `/api`, `/uploads`, `/blog`, sitemaps to `backend:4000`; 301 `yassinechouraichi.com` → `www`. |
| `postgres` | managed PostgreSQL 16 | 5432 | no | alias `postgres`; generated `DATABASE_URL`. Username must not be `postgres` (reserved by DeployOS): use `portfolio_user`. |
| `redis` | managed Redis 7, no auth | 6379 | no | alias `redis`; rate limiting only (API falls back to memory). |

The compose file publishes no host port; local ports live in `docker-compose.local.yml`.

## Values

Production values are kept outside git in `.env.production` (generate secrets with `openssl rand -hex 32`).

| Where in DeployOS | Name | Value |
|---|---|---|
| Databases → PostgreSQL | Username / Password | `portfolio_user` / `POSTGRES_PASSWORD` |
| Databases → Redis | No password | ticked |
| backend | `JWT_SECRET`, `COOKIE_SECRET`, `ENCRYPTION_KEY` | secrets |
| backend | `MOCK_AI_RESPONSES` / `SITEMAP_CRAWL` | `false` / `on` |
| backend | `OPENREPLAY_DASHBOARD_URL` | `https://replay.yassinechouraichi.com` |
| backend | `OPENREPLAY_PROJECT_KEY`, `OPENREPLAY_API_KEY` | from OpenReplay (empty = replay off) |
| migrate | `ADMIN_EMAIL` / `ADMIN_PASSWORD` | `admin@yassinechouraichi.com` / secret |
| frontend (build) | `VITE_OPENREPLAY_INGEST_POINT` | `https://replay.yassinechouraichi.com/ingest` |
| frontend (build) | `VITE_OPENREPLAY_PROJECT_KEY` | OpenReplay project key (empty = replay off) |

- Changing `JWT_SECRET`/`ENCRYPTION_KEY` later makes the AI-provider keys stored in the database unreadable.
- The migrate job re-applies `ADMIN_PASSWORD` to the admin account on every run.
- Frontend values are baked in at build time: change them, then **redeploy** (not restart).

## Steps

1. **Cloudflare Tunnel for DeployOS** (Zero Trust → Networks → Tunnels): create a tunnel (Cloudflared), copy its
   token into `DepOS/.env` → `CLOUDFLARE_TUNNEL_TOKEN=`, start DeployOS with the connector:
   `docker compose --profile tunnel up -d` (in the DeployOS folder). Public application routes of that tunnel:
   `www.yassinechouraichi.com` and `yassinechouraichi.com` → `http://deployos-proxy:80`,
   `replay.yassinechouraichi.com` → `http://host.docker.internal:8090`. A hostname can belong to one tunnel only:
   remove it from any other tunnel first. DNS must be the tunnel CNAMEs (no A records).
2. **DeployOS → Deploy app** from `klake-01/portfolio_chouraichi_seo`, branch `main`; set the values above; Networking:
   frontend domains `www.yassinechouraichi.com` + `yassinechouraichi.com`, delete the backend `.localhost` domain;
   Resources: backend 768 MB / timeout 180 s. Deploy.
3. **OpenReplay**: `bash deploy/openreplay/install.sh`, sign up, then set the three `OPENREPLAY_*` values and redeploy
   (see `deploy/openreplay/README.md`).
4. **Google Tag Manager / GA4**: one-time container import and settings in `deploy/gtm/README.md`.
5. **Cloudflare cache for HTML** (Caching → Cache Rules → Create rule "HTML edge cache"): when
   hostname equals `www.yassinechouraichi.com` and URI path does not start with `/api/`, `/uploads/`,
   `/my-admin-portfolio-dashboard` and does not end with `.xml` → Eligible for cache, Edge TTL "Use cache-control
   header" (nginx sends `s-maxage=600`), Browser TTL "Respect origin". After each deploy: Caching →
   Configuration → Purge Everything.
6. **Search Console**: Domain property `yassinechouraichi.com`, submit `https://www.yassinechouraichi.com/sitemap.xml`
   only after `/sitemap-pages.xml` lists URLs (admin → "Mettre à jour le sitemap").
7. **Cloudflare TLS** (SSL/TLS → Edge Certificates): Minimum TLS Version **TLS 1.2**, TLS 1.3 **On**, Always Use HTTPS
   **On**. TLS 1.0/1.1 currently cap the SSL Labs/testssl grade at B (audit P8-05); this is a zone setting, not code.
8. **Responsive variants for older CMS images** (once, after deploying the media pipeline): run the backfill inside the
   backend container — npm is not shipped in the runtime image, so call node directly:
   `docker exec portfolio_backend node dist/scripts/backfillMediaMetadata.js`. Blog cards and article banners then
   get `srcset` candidates instead of the 1 600–1 700 px originals (audit P4-06).
9. **Extra CORS origins** (optional): the API only answers browsers from `https://www.yassinechouraichi.com`,
   `https://yassinechouraichi.com` and local hosts. A preview domain must be listed in the backend variable
   `CORS_ORIGINS` (comma-separated, full origins).

### Checks

- `https://www.yassinechouraichi.com/` 200, `https://yassinechouraichi.com/x/` → 301 to `www`.
- `/robots.txt`, `/sitemap.xml`, `/llms.txt` use `https://www.yassinechouraichi.com`.
- `/api/v1/health` 200. If it is 502, the backend is down (DeployOS → backend logs); pages still load and
  `/sitemap.xml` falls back to the build-time list (`X-Sitemap-Source: static-fallback` header).
- Page source of `/seo/audit-seo/` contains `data-prerendered` and the full page text (static prerender).
- Accept cookies, browse: Admin → Analytics & Behavior shows the visit; GA4 Realtime shows it; OpenReplay → Sessions.
  GTM loads on the first interaction (or 6 s after load), so Tag Assistant needs a click/scroll first.
- Security: `curl -sI https://www.yassinechouraichi.com/` shows `content-security-policy`, `x-content-type-options`
  and no nginx version; `curl -sI -H 'Origin: https://evil.example' https://www.yassinechouraichi.com/api/v1/health`
  has **no** `access-control-allow-origin` (CI Stage 4 checks both after each deploy).

### Moving existing content

Restore a `pg_dump` of the local database into the managed PostgreSQL, run `deploy/rename-domain.sql` on it if it
predates the domain change, and copy the uploads volume
(`docker run --rm -v portfolio_version_2_uploads_data:/v alpine tar c /v`) into the project's `uploads_data` volume.

## Local run

```bash
cp .env.example .env        # fill in values and uncomment COMPOSE_FILE: site on http://localhost:3000
docker compose up -d --build
```

Where Compose builds are not allowed, build the images yourself (the job shares the backend image):

```bash
docker build -t portfolio_version_2-backend ./backend && docker tag portfolio_version_2-backend portfolio_version_2-migrate
docker build -t portfolio_version_2-frontend .
docker compose up -d --no-build
```
