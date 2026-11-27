#!/usr/bin/env bash
# OpenReplay backup (self-hosted, Docker Compose install).
# OpenReplay does not document a backup procedure: this script dumps its PostgreSQL database and copies
# its object storage volume. Check the container/volume names on YOUR server first:
#   docker ps --format '{{.Names}}' | grep -i -E 'postgres|minio'
#   docker volume ls | grep -i -E 'minio|postgres'
# Usage: OR_PG_CONTAINER=<name> OR_MINIO_VOLUME=<volume> ./backup.sh /backups/openreplay
set -euo pipefail

DEST="${1:-/backups/openreplay}"
PG_CONTAINER="${OR_PG_CONTAINER:?set OR_PG_CONTAINER (OpenReplay postgres container name)}"
MINIO_VOLUME="${OR_MINIO_VOLUME:?set OR_MINIO_VOLUME (OpenReplay object storage volume)}"
PG_USER="${OR_PG_USER:-postgres}"
STAMP="$(date +%Y%m%d-%H%M%S)"

mkdir -p "$DEST"
echo "==> PostgreSQL dump from $PG_CONTAINER"
docker exec "$PG_CONTAINER" pg_dumpall -U "$PG_USER" | gzip > "$DEST/openreplay-postgres-$STAMP.sql.gz"

echo "==> Object storage volume $MINIO_VOLUME"
docker run --rm -v "$MINIO_VOLUME":/data:ro -v "$DEST":/backup alpine \
  tar czf "/backup/openreplay-objects-$STAMP.tgz" -C /data .

echo "==> Keeping the 7 most recent backups"
ls -1t "$DEST"/openreplay-postgres-*.sql.gz 2>/dev/null | tail -n +8 | xargs -r rm -f
ls -1t "$DEST"/openreplay-objects-*.tgz 2>/dev/null | tail -n +8 | xargs -r rm -f
echo "Done: $DEST"
