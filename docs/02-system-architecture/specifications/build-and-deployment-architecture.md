# Build and Deployment Architecture

**Last verified:** 2026-11-14

## 1. Current Environment: Localhost Development Server

Currently, the application runs entirely on the developer's local machine:
- **Dev Command:** `npm run dev` (`vite --port=3000 --host=0.0.0.0`)
- **Port:** `3000` bound to `0.0.0.0`
- **Build Command:** `npm run build` (`vite build`)
- **Output:** Builds static assets and triggers `scripts/seoPlugin.ts` to output all prerendered HTML routes to `dist/`.
- **Preview:** `npm run preview` (`vite preview`) serves the compiled `dist/` directory locally.

## 2. Planned Future Architecture: Docker Containerized Environment

As explicitly required by the project roadmap, the application will transition to a **Docker container environment**. Because the application is a static-first SPA without database dependencies, the target container architecture is optimized for extreme lightness, high throughput, and zero Node.js runtime attack surface in production.

### 2.1 Multi-Stage Dockerfile Architecture

```dockerfile
# ==========================================
# STAGE 1: Build & Prerender Pipeline
# ==========================================
FROM node:22-alpine AS builder
WORKDIR /app

# Install dependencies deterministically
COPY package.json package-lock.json ./
RUN npm ci

# Copy project source and configuration
COPY . .

# Execute production build (TypeScript compile + Vite bundle + static prerender)
RUN npm run build

# ==========================================
# STAGE 2: Lightweight Production Web Server
# ==========================================
FROM nginx:alpine AS runner
WORKDIR /usr/share/nginx/html

# Clean default nginx html files
RUN rm -rf ./*

# Copy compiled static output from builder stage
COPY --from=builder /app/dist .

# Copy production nginx configuration with SPA rewrite rules & caching headers
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### 2.2 Production Nginx Configuration (`docker/nginx.conf`)
The Nginx configuration will solve the empty `_redirects` issue by providing native SPA rewrite fallbacks and optimal asset caching:
```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # Gzip Compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml+rss text/javascript image/svg+xml;

    # Static Assets with 1-Year Cache (Vite hashed bundles)
    location ~* \.(?:css|js|webp|png|jpg|jpeg|gif|ico|svg|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, max-age=31536000, immutable";
        try_files $uri =404;
    }

    # Prerendered HTML & SPA Fallback
    location / {
        try_files $uri $uri/ $uri/index.html /index.html;
    }

    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-Content-Type-Options "nosniff";
    add_header Referrer-Policy "strict-origin-when-cross-origin";
}
```

### 2.3 Docker Compose Specification (`docker-compose.yml`)
For local orchestration and development parity:
```yaml
version: '3.8'

services:
  web:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: ychouraichi_portfolio
    restart: unless-stopped
    ports:
      - "3000:80"
    environment:
      - NODE_ENV=production
```

## 3. Environment Variables & Secret Handling
- **Public Variables:** Handled via Vite's `import.meta.env.VITE_*` convention.
- **Sensitive Credentials:** Variables such as `GEMINI_API_KEY` (documented in `.env.example`) are not bundled into client-side JS bundles. If server-side API features are implemented in the future, keys will be injected into Docker container environments via `docker-compose.yml` or secret mounts.
