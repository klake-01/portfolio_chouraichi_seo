# Deployment context

- `frontend` (root Dockerfile): Vite build + static prerender, served by nginx on port 80. It is the only
  public service. nginx proxies `/api/`, `/uploads/`, `/blog/…`, `/sitemap*.xml` and unknown URLs
  (`/__redirect`) to `http://backend:4000`, so the hostname `backend` must resolve on the project network.
- `backend` (backend/Dockerfile): Fastify + Prisma on port 4000, internal only. It calls the frontend back at
  `http://frontend` (sitemap crawler, article shell, link graph), so the alias `frontend` must resolve too.
- `migrate`: same image as backend, `docker-entrypoint.sh migrate` = `prisma db push` (no data loss allowed)
  + upsert seeds. The seed re-applies ADMIN_PASSWORD on each run.
- No `prisma/migrations` folder: schema is synchronised with `db push`.
- OpenReplay is a separate self-hosted stack (deploy/openreplay/README.md), not part of this project. The
  frontend only needs the public project key and ingest URL at build time; tracking starts after analytics consent.
- Uploaded media live in the `uploads_data` volume mounted at `/app/uploads`.
- Production domain `www.yassinechouraichi.com` (apex 301 → www in nginx), published through a Cloudflare Tunnel
  to `deployos-proxy`. Google Tag Manager (GTM-KB4MC5RK) loads from index.html after Consent Mode defaults.
