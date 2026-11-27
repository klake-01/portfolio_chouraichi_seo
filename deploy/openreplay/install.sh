#!/usr/bin/env bash
# Installs (or restarts) self-hosted OpenReplay on this machine for https://replay.yassinechouraichi.com.
# Uses OpenReplay's official Docker Compose files, adapted for a Cloudflare Tunnel (see docker-compose.portfolio.yaml).
# Runs from Git Bash on Windows (Docker Desktop) or bash on Linux. Safe to re-run: secrets are generated only once.
#
#   bash deploy/openreplay/install.sh
#
# Settings (environment variables, all optional):
#   OPENREPLAY_DIR      where OpenReplay lives, outside this repository (holds the generated secrets)  [~/openreplay]
#   OPENREPLAY_VERSION  release tag                                                                     [v1.28.0]
#   OPENREPLAY_DOMAIN   public hostname                                                  [replay.yassinechouraichi.com]
#   OPENREPLAY_PORT     loopback port the tunnel targets (http://host.docker.internal:<port>)                  [8090]
set -Eeuo pipefail

DIR="${OPENREPLAY_DIR:-$HOME/openreplay}"
VERSION="${OPENREPLAY_VERSION:-v1.28.0}"
DOMAIN="${OPENREPLAY_DOMAIN:-replay.yassinechouraichi.com}"
PORT="${OPENREPLAY_PORT:-8090}"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

info() { printf '\033[0;32m[openreplay] %s\033[0m\n' "$*"; }
die() { printf '\033[0;31m[openreplay] %s\033[0m\n' "$*" >&2; exit 1; }

for cmd in git docker openssl envsubst; do command -v "$cmd" >/dev/null || die "$cmd is required"; done
docker info >/dev/null 2>&1 || die "Docker is not running"

if [[ ! -d "$DIR/.git" ]]; then
  info "Downloading OpenReplay $VERSION into $DIR"
  # LF line endings: the stack mounts shell scripts and SQL files into Linux containers.
  git -c core.autocrlf=false clone -q --depth 1 --branch "$VERSION" https://github.com/openreplay/openreplay.git "$DIR"
fi
cd "$DIR/scripts/docker-compose"

# Start from the pristine templates on every run (common.env keeps the generated secrets).
git checkout -q -- docker-envs docker-compose.yaml

if grep -q 'change_me_' common.env; then
  info "Generating secrets in $PWD/common.env (keep this file: it is needed to restart or upgrade)"
  sed -i "s/change_me_domain/${DOMAIN}/g" common.env
  for token in $(grep -o 'change_me_[a-zA-Z0-9_]*' common.env | sort -u); do
    sed -i "s/${token}/$(openssl rand -hex 16)/g" common.env
  done
fi
grep -q "^COMMON_DOMAIN_NAME=${DOMAIN}$" common.env || die "common.env is set up for another domain: $(grep '^COMMON_DOMAIN_NAME=' common.env)"

set -a
# shellcheck disable=SC1091
source common.env
set +a

# Per-service env files use ${COMMON_*} placeholders (OpenReplay's own installer runs envsubst the same way).
vars="$(grep -o '^COMMON_[A-Z_]*' common.env | sed 's/^/$/' | tr '\n' ' ')"
for f in docker-envs/*.env; do
  envsubst "$vars" < "$f" > "$f.tmp" && mv "$f.tmp" "$f"
done

cp "$HERE/docker-compose.portfolio.yaml" .
{
  cat common.env
  echo "OPENREPLAY_PORT=${PORT}"
  echo "COMPOSE_PROJECT_NAME=openreplay"
  echo "COMPOSE_PATH_SEPARATOR=:"
  echo "COMPOSE_FILE=docker-compose.yaml:docker-compose.portfolio.yaml"
} > .env

info "Pulling images (first run downloads several GB)"
docker compose pull --quiet

if [[ ! -f .portfolio-installed ]]; then
  info "First start: creating buckets and database schemas"
  COMPOSE_PROFILES=migration docker compose up -d
  touch .portfolio-installed
else
  docker compose up -d --remove-orphans
fi

info "OpenReplay is starting on http://127.0.0.1:${PORT} (allow 2-3 minutes)."
info "Cloudflare Tunnel route: ${DOMAIN} -> http://host.docker.internal:${PORT}"
info "Then sign up at https://${DOMAIN}/signup and copy the project key."
