# OpenReplay: self-hosted on the website's server

Analytics & Behavior works without OpenReplay (first-party events, consent-gated). OpenReplay adds
**session replays** and **click heatmaps**. This guide installs it on the same Ubuntu server as the
website, as a separate stack: the portfolio's `docker-compose.yml` is never merged with it.

Sources: docs.openreplay.com (deployment/deploy-docker, configuration/proxy-settings, sdk/constructor,
deployment/upgrade, configuration/cleanup-storage), verified 2026-11-26. Where the docs are silent this
guide says so and tells you what to check instead of guessing.

## 0. Requirements (from the docs)

| | Minimum |
|---|---|
| OS | Ubuntu 20.04 LTS (x86) |
| CPU / RAM / disk | 2 vCPU · 8 GB · 50 GB **for OpenReplay alone**, so on a shared server plan 8 GB free on top of the site |
| Network | public IP, a DNS name for OpenReplay, HTTPS (the tracker refuses insecure ingest outside `__DISABLE_SECURE_MODE`, a dev-only flag) |

The Docker Compose install is labelled **experimental** by OpenReplay. If the server is short on RAM,
use a separate small VPS instead: nothing below changes except the IP the subdomain points to.

### When the website runs on DeployOS (recommended: a separate server for OpenReplay)

DeployOS's Traefik owns ports 80/443 on its server and only routes to containers DeployOS deploys itself.
OpenReplay's installer is its own multi-container stack with its own proxy, so it is **not** deployed as a
DeployOS project (it is not part of the portfolio's `docker-compose.yml`). DeployOS does not document routing a
domain to a container it did not deploy, so:

- **Recommended:** install OpenReplay on a separate small VPS (it needs 8 GB RAM on its own anyway) and point
  `replay.chouraichi-seo.com` at that VPS. Follow §1–§4 there unchanged.
- Same server only if you can route `replay.` outside Traefik (e.g. a Cloudflare Tunnel you manage yourself,
  §3 option A, with OpenReplay's proxy on `127.0.0.1:880`). Check that DeployOS's own Cloudflare automation does
  not rewrite that tunnel's ingress rules before relying on it.

Connecting the portfolio on DeployOS replaces §5: see "§5 on DeployOS" below.

## 1. DNS

Create `replay.chouraichi-seo.com` pointing to the server (or to the Cloudflare Tunnel, §3).

## 2. Install (on the server)

```bash
# Official installer (Docker Compose flavour). DOMAIN_NAME is the only documented variable.
export DOMAIN_NAME=replay.chouraichi-seo.com
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/openreplay/openreplay/main/scripts/docker-compose/docker-install.sh)"
```

The installer writes a `common.env` next to its compose file (needed for upgrades, §6). Keep that folder.

**Ports.** OpenReplay's reverse proxy listens on 80/443 by default. The website's nginx/Cloudflare
already owns those ports on this server. The Docker install page does not document how to change them,
so after the install run:

```bash
docker ps --format 'table {{.Names}}\t{{.Ports}}'
```

and, if OpenReplay's proxy container binds `0.0.0.0:80/443`, edit its port mapping in the installer's
compose file to internal ports (e.g. `127.0.0.1:880:80` and `127.0.0.1:8443:443`), then
`docker compose up -d` in that folder. The website stack must keep 80/443.

## 3. Route `replay.<domain>` to OpenReplay

OpenReplay requires `X-Forwarded-For`, `X-Forwarded-Proto` and SSL. Public paths it serves include
`/ingest`, `/api`, `/v2/api`, `/static`, `/script`, `/mobs`, `/sessions-assets`, `/ws-assist`.

**Option A: Cloudflare Tunnel** (if the site already uses one) — add an ingress rule *before* the catch-all:

```yaml
# /etc/cloudflared/config.yml (excerpt)
ingress:
  - hostname: replay.chouraichi-seo.com
    service: http://127.0.0.1:880
    originRequest:
      httpHostHeader: replay.chouraichi-seo.com
  - hostname: chouraichi-seo.com
    service: http://127.0.0.1:3000
  - service: http_status:404
```

Cloudflare terminates TLS and sends `X-Forwarded-Proto: https`.

**Option B: host nginx in front of both stacks**: see `nginx-replay.conf.example` in this folder.

## 4. Create the project and keys

1. Open `https://replay.chouraichi-seo.com/signup`, create the admin account.
2. Preferences → Projects → create "chouraichi-seo.com", copy the **project key**.
3. Preferences → Account → copy the **organization API key** (secret).

## 5. Connect the portfolio

Create `.env` next to the portfolio's `docker-compose.yml` (never commit it):

```bash
OPENREPLAY_PROJECT_KEY=<project key>                                  # public by design
OPENREPLAY_INGEST_POINT=https://replay.chouraichi-seo.com/ingest
OPENREPLAY_DASHBOARD_URL=https://replay.chouraichi-seo.com
OPENREPLAY_API_KEY=<organization API key>                             # secret, backend only
```

Rebuild (the tracker settings are baked into the frontend at build time):

```bash
docker build -t portfolio_version_2-frontend \
  --build-arg VITE_OPENREPLAY_PROJECT_KEY="$OPENREPLAY_PROJECT_KEY" \
  --build-arg VITE_OPENREPLAY_INGEST_POINT="$OPENREPLAY_INGEST_POINT" .
docker build -t portfolio_version_2-backend ./backend
docker compose up -d --no-build frontend backend
```

(`docker compose up -d --build` also works where Compose builds are allowed; it reads the same `.env`.)

Then in the admin: Analytics & Behavior → Réglages → check both items are green.

### §5 on DeployOS

In the project's environment inventory set (names come from `docker-compose.yml` / `.deployos/environment.yaml`):

| Variable | Services | Kind |
|---|---|---|
| `OPENREPLAY_PROJECT_KEY` | frontend (build argument `VITE_OPENREPLAY_PROJECT_KEY`), backend | public, build-time |
| `OPENREPLAY_INGEST_POINT` | frontend (build argument `VITE_OPENREPLAY_INGEST_POINT`) | public, build-time, **must be the public `https://…/ingest` URL** |
| `OPENREPLAY_DASHBOARD_URL` | backend | runtime |
| `OPENREPLAY_API_KEY` | backend | **secret**, runtime, never a build argument |

The tracker values are baked into the bundle, so after changing them **redeploy the frontend** (a rebuild), not
just restart it. Leave both frontend values empty to ship the site without session replay.

### Verification checklist

1. Private window → accept *analytics* cookies → visit 3 pages, click a CTA.
2. OpenReplay → Sessions: the session appears within ~1 min; the replay plays; form fields are blank.
3. Admin → Sessions: the same session shows "Replay" → opens it.
4. Refuse cookies in another window → no session in OpenReplay, nothing in the admin.
5. OpenReplay → Heatmaps → "URL contains" `/seo/audit-seo/` → clicks are drawn (needs some traffic).

## 6. Upgrades (documented procedure)

```bash
git clone https://github.com/openreplay/openreplay --depth 1
cd openreplay/scripts/docker-compose
bash upgrade.sh /path/to/old/common.env
```

Keep the tracker version paired with the backend (OpenReplay 1.28 ↔ `@openreplay/tracker` 19.x; this repo
pins 19.2.0 in `package.json`).

## 7. Retention

OpenReplay keeps session metadata in its Postgres and **expires recording files after 180 days**
(object-storage lifecycle). First-party events: Admin → Réglages → *Conservation des événements*
(daily purge). State both durations in the privacy policy.

## 8. Backups

OpenReplay does not document a backup procedure. `backup.sh` in this folder dumps its Postgres and
mirrors its object storage; set the container names it prints with `docker ps` first.

## 9. Privacy (GDPR / Loi 09-08)

- Recording starts only after analytics consent (enforced in `src/analytics/analytics.ts`).
- Inputs never recorded, e-mails/numbers masked, Do Not Track honoured, no network payloads,
  query strings stripped from recorded URLs.
- Update the privacy and cookie policies: tool (OpenReplay, self-hosted), purpose, retention, rights.
- Morocco: declare the processing to the CNDP before going live.
