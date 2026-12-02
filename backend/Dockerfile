FROM node:22-alpine AS builder

WORKDIR /app

ENV NPM_CONFIG_MAXSOCKETS=4 \
    NPM_CONFIG_FETCH_RETRIES=6 \
    NPM_CONFIG_FETCH_RETRY_MINTIMEOUT=2000 \
    NPM_CONFIG_FETCH_RETRY_MAXTIMEOUT=30000 \
    NPM_CONFIG_FETCH_TIMEOUT=120000

COPY package.json package-lock.json ./
RUN for attempt in 1 2 3; do \
      NODE_OPTIONS="--dns-result-order=ipv4first" npm ci --no-audit --no-fund && break; \
      if [ "$attempt" = "3" ]; then exit 1; fi; \
      echo "backend npm ci attempt $attempt failed, retrying in 5s..."; \
      rm -rf node_modules; \
      sleep 5; \
    done

COPY prisma ./prisma
RUN for attempt in 1 2 3; do \
      NODE_OPTIONS="--dns-result-order=ipv4first" npx prisma generate && break; \
      if [ "$attempt" = "3" ]; then exit 1; fi; \
      echo "prisma generate attempt $attempt failed, retrying in 5s..."; \
      sleep 5; \
    done

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production \
    NPM_CONFIG_MAXSOCKETS=4 \
    NPM_CONFIG_FETCH_RETRIES=6 \
    NPM_CONFIG_FETCH_RETRY_MINTIMEOUT=2000 \
    NPM_CONFIG_FETCH_RETRY_MAXTIMEOUT=30000 \
    NPM_CONFIG_FETCH_TIMEOUT=120000

COPY package.json package-lock.json ./
RUN for attempt in 1 2 3; do \
      NODE_OPTIONS="--dns-result-order=ipv4first" npm ci --omit=dev --no-audit --no-fund && break; \
      if [ "$attempt" = "3" ]; then exit 1; fi; \
      echo "backend runner npm ci attempt $attempt failed, retrying in 5s..."; \
      rm -rf node_modules; \
      sleep 5; \
    done

COPY prisma ./prisma
RUN for attempt in 1 2 3; do \
      NODE_OPTIONS="--dns-result-order=ipv4first" npx prisma generate && break; \
      if [ "$attempt" = "3" ]; then exit 1; fi; \
      echo "runner prisma generate attempt $attempt failed, retrying in 5s..."; \
      sleep 5; \
    done

COPY --from=builder /app/dist ./dist
COPY docker-entrypoint.sh ./
RUN chmod +x docker-entrypoint.sh

# Runtime hardening:
# - latest Alpine security fixes; su-exec lets the entrypoint drop root after preparing volumes
# - npm/npx/corepack are not needed at runtime (Prisma CLI is called from node_modules/.bin) and
#   ship their own vulnerable dependencies, so they are removed from the final image
RUN apk upgrade --no-cache && apk add --no-cache su-exec \
  && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
            /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack \
  && mkdir -p /app/uploads && chown -R node:node /app/uploads

EXPOSE 4000

HEALTHCHECK --interval=10s --timeout=5s --start-period=20s --retries=6 \
  CMD wget --quiet --tries=1 --spider http://127.0.0.1:4000/api/v1/health || exit 1

# Starts as root only to fix the ownership of the uploads volume (older volumes were written by
# root), then execs the server as the unprivileged "node" user (see docker-entrypoint.sh).
CMD ["./docker-entrypoint.sh"]
