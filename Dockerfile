# Stage 1: Build the Vite React 19 application with SSG prerender
FROM node:22-alpine AS builder

WORKDIR /app

# Mitigate Docker bridge IPv6 DNS hangs and high-concurrency socket drops during npm ci
ENV NPM_CONFIG_MAXSOCKETS=4 \
    NPM_CONFIG_FETCH_RETRIES=6 \
    NPM_CONFIG_FETCH_RETRY_MINTIMEOUT=2000 \
    NPM_CONFIG_FETCH_RETRY_MAXTIMEOUT=30000 \
    NPM_CONFIG_FETCH_TIMEOUT=120000

# Install dependencies with retry recovery for transient npm CDN drops
COPY package.json package-lock.json ./
RUN for attempt in 1 2 3; do \
      NODE_OPTIONS="--dns-result-order=ipv4first" npm ci --no-audit --no-fund && break; \
      if [ "$attempt" = "3" ]; then exit 1; fi; \
      echo "npm ci attempt $attempt failed, retrying in 5s..."; \
      rm -rf node_modules; \
      sleep 5; \
    done

# Ensure Linux musl native bindings exist even when package-lock.json was updated on Windows (npm/cli#4828)
RUN ARCH=$([ "$(uname -m)" = "aarch64" ] && echo "arm64" || echo "x64") \
  && (node -e "require.resolve('@rolldown/binding-linux-${ARCH}-musl')" 2>/dev/null \
    || NODE_OPTIONS="--dns-result-order=ipv4first" npm install --no-save --no-audit --no-fund \
      "@rolldown/binding-linux-${ARCH}-musl@$(node -p "require('./node_modules/rolldown/package.json').version")" \
      "@tailwindcss/oxide-linux-${ARCH}-musl@$(node -p "require('./node_modules/@tailwindcss/oxide/package.json').version")" \
      "lightningcss-linux-${ARCH}-musl@$(node -p "require('./node_modules/lightningcss/package.json').version")")

# Copy source code and configuration
COPY . .

# OpenReplay (optional). Empty = tracker disabled; the project key is public by design (it only
# identifies the project), the organization API key is NEVER passed to the frontend.
ARG VITE_OPENREPLAY_PROJECT_KEY=""
ARG VITE_OPENREPLAY_INGEST_POINT=""
ENV VITE_OPENREPLAY_PROJECT_KEY=$VITE_OPENREPLAY_PROJECT_KEY \
    VITE_OPENREPLAY_INGEST_POINT=$VITE_OPENREPLAY_INGEST_POINT

# Run production build and static prerendering
RUN npm run build

# Stage 2: Serve with lightweight Nginx web server (stable branch; patched OpenSSL/curl/brotli)
FROM nginx:1.30-alpine AS runner

# Pull the latest Alpine security fixes on top of the base image.
RUN apk upgrade --no-cache

# Remove default nginx static assets
RUN rm -rf /usr/share/nginx/html/*

# Copy built static files and assets from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration + shared security headers
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY deploy/nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf

# Run as the unprivileged "nginx" user. Docker containers allow unprivileged binding of port 80
# (net.ipv4.ip_unprivileged_port_start=0), so the port and every healthcheck stay unchanged.
RUN sed -i -e '/^user /d' -e 's#^pid .*#pid /tmp/nginx.pid;#' /etc/nginx/nginx.conf \
  && chown -R nginx:nginx /var/cache/nginx /etc/nginx/conf.d /usr/share/nginx/html \
  && touch /tmp/nginx.pid && chown nginx:nginx /tmp/nginx.pid
USER nginx

# Expose HTTP port
EXPOSE 80

# Health check probe
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://127.0.0.1/healthz || exit 1

# Run nginx in foreground
CMD ["nginx", "-g", "daemon off;"]
