# Stage 1: Build the Vite React 19 application with SSG prerender
FROM node:22-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json ./
RUN npm ci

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

# Stage 2: Serve with lightweight Nginx web server
FROM nginx:1.27-alpine AS runner

# Remove default nginx static assets
RUN rm -rf /usr/share/nginx/html/*

# Copy built static files and assets from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose HTTP port
EXPOSE 80

# Health check probe
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://127.0.0.1/healthz || exit 1

# Run nginx in foreground
CMD ["nginx", "-g", "daemon off;"]
