#!/bin/sh
set -e

# Usage:
#   docker-entrypoint.sh            start the API server (default)
#   docker-entrypoint.sh migrate    one-shot job: schema sync + idempotent seeds, then exit 0
#   docker-entrypoint.sh <cmd...>   run any other command (debugging)
#
# The container starts as root only to make the uploads volume writable for the "node" user
# (volumes created by older images are owned by root); every process then runs as "node".

RUN_AS=""
if [ "$(id -u)" = "0" ]; then
  if [ -d /app/uploads ]; then
    chown -R node:node /app/uploads 2>/dev/null || echo "==> Warning: could not chown /app/uploads"
  fi
  RUN_AS="su-exec node"
fi

run_migrations() {
  echo "==> Running Prisma database schema synchronization..."
  # No --accept-data-loss: a change that would drop data fails the job instead of running.
  $RUN_AS ./node_modules/.bin/prisma db push --skip-generate

  echo "==> Seeding admin user..."
  $RUN_AS node prisma/seed.cjs

  echo "==> Seeding CMS foundation (categories, SEO rules, CTAs, site_pages)..."
  $RUN_AS node prisma/seed-cms.cjs
}

case "${1:-serve}" in
  migrate)
    run_migrations
    echo "==> Migrations complete."
    ;;
  serve)
    echo "==> Starting Fastify production server..."
    exec $RUN_AS node dist/server.js
    ;;
  *)
    exec $RUN_AS "$@"
    ;;
esac
