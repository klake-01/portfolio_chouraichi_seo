# OpenReplay: self-hosted next to the website (same PC, same Cloudflare Tunnel)

Analytics & Behavior works without OpenReplay (first-party events, consent-gated). OpenReplay adds
**session replays** and **click heatmaps** at `https://replay.yassinechouraichi.com`.

It runs as its own Docker Compose stack (OpenReplay's official `scripts/docker-compose`, release v1.28.0),
not inside the portfolio's `docker-compose.yml`: it is ~20 containers with its own Postgres, Redis, ClickHouse
and object storage, fixed container names and migration profiles that DeployOS would replace or rename.
It shares the machine and the Cloudflare Tunnel with DeployOS.

```
visitor ─HTTPS─▶ Cloudflare ─▶ tunnel connector (deployos-cloudflared, network deployos-net)
                                 ├─ www.yassinechouraichi.com, yassinechouraichi.com ─▶ http://deployos-proxy:80 ─▶ portfolio
                                 └─ replay.yassinechouraichi.com ─▶ http://host.docker.internal:8090 ─▶ OpenReplay nginx
```

## 0. Requirements

| | |
|---|---|
| RAM / disk | ~8 GB RAM and 50 GB disk for OpenReplay on top of the site (docs minimum) |
| HTTPS | provided by Cloudflare; OpenReplay's Caddy (ports 80/443, Let's Encrypt) is disabled by `docker-compose.portfolio.yaml` |
| Tools | Docker Desktop (or Docker on Linux), Git Bash: `git`, `openssl`, `envsubst` |

## 1–3. Install and route

```bash
bash deploy/openreplay/install.sh      # from the repository root; re-run any time to restart/repair
```

The script clones OpenReplay into `~/openreplay` (outside the repo), generates its secrets once in
`~/openreplay/scripts/docker-compose/common.env` (**keep that file**), disables Caddy, publishes OpenReplay's
nginx on `127.0.0.1:8090` only, pulls the images and starts the stack (first run also creates buckets and schemas).

Manage it from `~/openreplay/scripts/docker-compose`: `docker compose ps`, `docker compose logs -f http`,
`docker compose stop`, `docker compose up -d`.

Cloudflare → Zero Trust → Networks → Tunnels → the tunnel used by DeployOS → Published application routes:

| Hostname | Service |
|---|---|
| `replay.yassinechouraichi.com` | `http://host.docker.internal:8090` |

Cloudflare terminates TLS and forwards `X-Forwarded-For` / `X-Forwarded-Proto: https`, which OpenReplay's nginx uses.

## 4. Create the project and keys

1. Open `https://replay.yassinechouraichi.com/signup`, create the admin account.
2. Preferences → Projects → create "www.yassinechouraichi.com", copy the **project key**.
3. Preferences → Account → copy the **organization API key** (secret).

## 5. Connect the portfolio

Create `.env` next to the portfolio's `docker-compose.yml` (never commit it):

```bash
OPENREPLAY_PROJECT_KEY=<project key>                                  # public by design
OPENREPLAY_INGEST_POINT=https://replay.yassinechouraichi.com/ingest
OPENREPLAY_DASHBOARD_URL=https://replay.yassinechouraichi.com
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
mirrors its object storage. With `install.sh` the names are:

```bash
OR_PG_CONTAINER=postgres OR_MINIO_VOLUME=openreplay_miniodata bash deploy/openreplay/backup.sh ./backups/openreplay
```

## 9. Privacy (GDPR / Loi 09-08)

- Recording starts only after analytics consent (enforced in `src/analytics/analytics.ts`).
- Inputs never recorded, e-mails/numbers masked, Do Not Track honoured, no network payloads,
  query strings stripped from recorded URLs.
- Update the privacy and cookie policies: tool (OpenReplay, self-hosted), purpose, retention, rights.
- Morocco: declare the processing to the CNDP before going live.
