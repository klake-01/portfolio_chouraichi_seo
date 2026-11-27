#!/bin/sh
set -e

# Usage:
#   docker-entrypoint.sh            start the API server (default)
#   docker-entrypoint.sh migrate    one-shot job: schema sync + idempotent seeds, then exit 0
#   docker-entrypoint.sh <cmd...>   run any other command (debugging)

run_migrations() {
  echo "==> Running Prisma database schema synchronization..."
  # No --accept-data-loss: a change that would drop data fails the job instead of running.
  npx prisma db push --skip-generate

  echo "==> Seeding admin user..."
  node prisma/seed.cjs

  echo "==> Seeding CMS foundation (categories, SEO rules, CTAs, site_pages)..."
  node prisma/seed-cms.cjs
}

case "${1:-serve}" in
  migrate)
    run_migrations
    echo "==> Migrations complete."
    ;;
  serve)
    echo "==> Starting Fastify production server..."
    exec node dist/server.js
    ;;
  *)
    exec "$@"
    ;;
esac
