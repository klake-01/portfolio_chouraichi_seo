# ADR-004: Docker Containerization Architecture for Production & Staging

- **Status:** Proposed & Approved for Implementation
- **Date:** 2026-11-14
- **Deciders:** Lead Architect & Developer

## Context
The application currently runs in a localhost environment via Vite (`vite --port=3000 --host=0.0.0.0`). As the project roadmap progresses toward production deployment and team collaboration, running directly on host Node environments creates risks of dependency drift, inconsistent global Node/npm/bun versions, and host configuration conflicts. Furthermore, serving the app in production via a full Node server is unnecessary and wasteful because the app compiles to static HTML/JS/CSS assets.

## Decision
Adopt a **multi-stage Docker containerization strategy**:
1. Stage 1 (`node:22-alpine`): Executes `npm ci` and `npm run build`, compiling the React 19 app and triggering `scripts/seoPlugin.ts` to output all static HTML files into `dist/`.
2. Stage 2 (`nginx:alpine`): Copies the compiled `dist/` directory into a minimal Nginx container with custom SPA try_files rewrites (`try_files $uri $uri/ $uri/index.html /index.html`), gzip/brotli compression, and immutable cache headers.
3. Orchestrate local container execution via `docker-compose.yml` binding port `3000:80`.

## Consequences
- **Positive:**
  - Guaranteed environment parity across local development, CI/CD, staging, and production.
  - Zero Node runtime overhead in production; ultra-minimal RAM consumption (< 15MB) and zero vulnerability surface from Node runtime dependencies.
  - Resolves client-side SPA refresh 404 risks by enforcing Nginx `try_files` natively.
- **Negative:**
  - Requires developers to have Docker Desktop or Docker Engine installed to run containerized builds locally.
