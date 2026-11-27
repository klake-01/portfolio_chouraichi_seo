# Architecture Overview

**Last verified:** 2026-11-14

## 1. High-Level System Architecture Diagram

```mermaid
flowchart TD
    subgraph BuildPipeline ["Build & Prerender Pipeline (Node / Vite)"]
        A["Vite Bundler (ES2022)"] --> B["Tailwind CSS v4 Compiler"]
        A --> C["React 19 Rollup Chunks (vendor-react, vendor-motion, vendor-icons)"]
        A --> D["scripts/seoPlugin.ts (closeBundle)"]
        D --> E["Prerendered Static HTML Files (40+ routes with JSON-LD & Noscript)"]
        B & C & E --> F["Compiled Output: dist/"]
    end

    subgraph RuntimeEnvironments ["Target Execution Environments"]
        G["Localhost Dev Server (Current): vite --port=3000 --host=0.0.0.0"]
        H["Docker Container (Planned): Multi-stage Dockerfile (Node Build -> Nginx Alpine Static)"]
        I["Edge / Cloud CDN (Planned): Netlify / Cloudflare Pages / Cloud Run"]
    end

    subgraph ClientRuntime ["Client Browser Runtime"]
        J["Initial HTML Load (Sub-second LCP from preloaded static assets)"] --> K["React 19 Hydration (src/main.tsx)"]
        K --> L["src/App.tsx Client Router (URL Path Parsing & Language State)"]
        L --> M["Consent & Telemetry (src/services/consentManager.ts)"]
        L --> N["Lazy Component Loading (React.lazy Sections & Pages)"]
        N --> O["In-Memory Static Data Store (src/data/portfolioData.ts)"]
    end

    F -.-> G
    F -.-> H
    F -.-> I
    G & H & I --> J
```

## 2. Architectural Summary
The portfolio is engineered as a **Static-First Single Page Application (Hybrid SSG + CSR)**. 

### Current Execution Mode (Localhost)
- Operates locally via Vite's internal development server (`vite --port=3000 --host=0.0.0.0`).
- Hot Module Replacement (HMR) is active locally (configurable via `DISABLE_HMR`).
- Static assets are served directly from `public/` and source files from `src/`.

### Planned Future Execution Mode (Docker Container)
- As specified for the project roadmap, the application will be containerized using a clean multi-stage `Dockerfile`:
  1. **Builder Stage (`node:22-alpine`):** Executes `npm ci` and `npm run build`, generating the complete `dist/` directory with all prerendered static routes.
  2. **Production Runner Stage (`nginx:alpine` or `caddy:alpine`):** Copies solely the static `dist/` output into a minimal web server container with zero Node.js runtime overhead, configured for HTTP/2, gzip/brotli compression, and immutable cache-control headers.
  3. **Local Docker Compose:** Runs via `docker-compose up` mapping port `80:80` (or `3000:80`) to provide an identical local representation of production without requiring local Node dependencies.

### Database & Backend Status
- **Current:** 0 runtime databases, 0 API endpoints, 0 admin dashboards. All content is stored in version-controlled TypeScript data structures.
- **Future-Proofing:** Because the presentation layer is decoupled from data through structured interfaces (`src/data/`), an API layer (REST/GraphQL/Headless CMS) or lightweight admin panel can be connected in the future without refactoring visual components.
