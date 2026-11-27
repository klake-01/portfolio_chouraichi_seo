# System Architecture Inspection Report — Layer 02

**Date:** 2026-11-14  
**Project:** Yassine Chouraichi Portfolio (`ychouraichi-portfolio`)  
**Domain:** `https://www.yassinechouraichi.com/`  
**Architect:** WEE System Architecture Agent  
**Status:** Complete with known limitations  

---

## 1. Executive Summary
This report formalizes the system architecture of the **Yassine Chouraichi Portfolio**. Building upon Layer 01's factual inventory, this layer establishes how the system operates, maps component and routing hierarchies, documents architectural decisions, and establishes strict code-governance rules for future growth.

The application operates as a **Static-First Single Page Application (SSG + CSR)** combining Vite 8, React 19, and Tailwind CSS v4 with a custom build-time static HTML & JSON-LD prerender plugin (`scripts/seoPlugin.ts`). The codebase contains zero runtime databases and zero administrative dashboards; all content is modeled in version-controlled TypeScript data structures. Currently running locally on localhost, the architecture establishes a direct roadmap to containerization via multi-stage Docker (Node build → Nginx Alpine static server), ensuring high performance, zero attack surface, and deployment portability.

---

## 2. Scope
### Inspected:
- Entry points: `index.html`, `src/main.tsx`, `src/App.tsx`.
- Routing system: `src/App.tsx:114-220`, `scripts/seoPlugin.ts`.
- Component architecture: 54 `.tsx` components, atomic tiers (primitives, visuals, sections, layouts, pages).
- Data flow: `src/data/portfolioData.ts`, `pricingConfig.ts`, `bookingConfig.ts`, `src/services/consentManager.ts`.
- Build and bundling pipeline: `vite.config.ts`, `package.json`, chunk splitting rules.
- Localhost development environment vs planned containerized Docker environment.

### Excluded:
- Layer 03 database and API implementation details (confirmed absent).
- Layer 05 design token color palette derivations.
- Layer 04 keyword cannibalization and sitemap rankings.

---

## 3. Current State
- **Execution Mode:** Localhost development server (`vite --port=3000 --host=0.0.0.0`).
- **Rendering:** Hybrid SSG + CSR. Static HTML files with pre-rendered Schema.org JSON-LD and preloaded LCP images are generated for 40+ routes during build; React 19 hydrates on the client for interactive navigation.
- **Data Layer:** Purely in-memory typed TypeScript dictionaries. No backend database, ORM, or headless CMS.
- **Admin Interface:** None. Updates occur via Git code commits.
- **State Management:** URL-driven routing (`window.location.pathname`) + component-level React `useState` + local browser storage (`localStorage` for consent and language preference).
- **Module Boundaries:** Generally disciplined, but `src/App.tsx` has grown into a 1,590-line monolithic shell that unifies routing, head management, schema generation, and view rendering.

---

## 4. Findings

### 4.1 Strengths
1. **Zero Cold Starts & Maximum Speed:** Pure static delivery eliminates database latency, cold starts, and server-side crash risks.
2. **Comprehensive SEO Pre-Rendering:** Every localized route has a corresponding prerendered `index.html` with hardcoded noscript semantic fallbacks and structured data.
3. **Clean Decoupling of Data & UI:** Content, pricing packages, and booking formats are isolated into `src/data/`, allowing visual components to remain purely presentational.
4. **Fine-Grained Code Splitting:** Rollup vendor chunks separate React, Motion, and Lucide React, while all subpages and below-the-fold sections are lazy-loaded.

### 4.2 Problems & Architectural Debt
1. **Monolithic Router & Shell (`src/App.tsx`):** At 1,590 lines, `src/App.tsx` violates the Single Responsibility Principle by combining route matching, DOM head mutation, JSON-LD generation, and view orchestration.
2. **Dual Route & Metadata Definition:** Adding or modifying a route requires simultaneous updates in `src/App.tsx`, `scripts/seoPlugin.ts`, and `public/sitemap.xml`, creating a risk of configuration drift.
3. **Empty Redirects on Static Hosts:** `public/_redirects` is empty (0 bytes), leaving client-side page refreshes vulnerable to 404 errors on Netlify/Cloudflare CDN hosts.
4. **Dormant Backend Dependencies:** `package.json` contains unused packages (`express`, `@google/genai`, `dotenv`) from prior starters.

### 4.3 Missing Architectural Elements
1. Docker configuration (`Dockerfile`, `docker-compose.yml`, `nginx.conf`) to transition from localhost to a standard containerized environment.
2. Modular routing and SEO head hook to decompose `src/App.tsx`.
3. Standardized SPA fallback rule in `_redirects` or Nginx `try_files`.

---

## 5. Evidence
- High-level system architecture and diagram: [specifications/architecture-overview.md](../specifications/architecture-overview.md)
- Application entry and lifecycle: [specifications/application-architecture.md](../specifications/application-architecture.md)
- Frontend rendering and CSS architecture: [specifications/frontend-architecture.md](../specifications/frontend-architecture.md)
- Backend and database status (none/static): [specifications/backend-architecture.md](../specifications/backend-architecture.md)
- Component hierarchy and registry: [specifications/component-architecture.md](../specifications/component-architecture.md)
- Authoritative route registry: [specifications/routing-and-navigation.md](../specifications/routing-and-navigation.md)
- Data flow specification: [specifications/data-flow-architecture.md](../specifications/data-flow-architecture.md)
- API architecture and third-party integrations: [specifications/api-architecture.md](../specifications/api-architecture.md)
- Build and Docker deployment architecture: [specifications/build-and-deployment-architecture.md](../specifications/build-and-deployment-architecture.md)
- Architectural Decision Records: [decisions/ADR/](../decisions/ADR/ADR-001-hybrid-ssg-prerender-architecture.md)

---

## 6. Risks
- **RSK-001 (High):** Routing drift between `src/App.tsx` and `scripts/seoPlugin.ts` leading to mismatched canonical tags or broken client-side routing.
- **RSK-002 (High):** 404 errors on deep-link reloads when deployed to static CDN hosting without an SPA rewrite rule.
- **RSK-003 (Medium):** Localhost-only workflow creating environment inconsistencies across team members or deployment servers without Docker containerization.
- **RSK-004 (Low):** Monolithic `App.tsx` increasing cognitive load and merge conflict risks during team collaboration.

---

## 7. Recommendations

### P0 — Immediate / Structural
1. **Implement Docker Environment:** Create a multi-stage `Dockerfile` (Node 22 Alpine build → Nginx Alpine runner) and `docker-compose.yml` to enable instant containerized testing and deployment.
2. **Fix SPA Fallback Rewrite:** Populate `public/_redirects` with `/* /index.html 200` to guarantee deep link resilience on CDN hosts.

### P1 — Modularization & Quality
3. **Decompose `src/App.tsx`:** Extract route parsing into a custom hook (`useRouter.ts`) and meta tag/JSON-LD management into a dedicated `<MetaHead />` component.
4. **Remove Unused Dependencies:** Uninstall `express`, `@types/express`, `@google/genai`, and `dotenv`.

### P2 — Maintainability
5. **Centralize Route Metadata:** Unify route definitions into a single shared TypeScript config consumed by both runtime `App.tsx` and build-time `seoPlugin.ts`.
6. **Enforce Import Direction Boundaries:** Ensure automated linters reject any upward imports from `src/data/` or `src/components/ui/`.

---

## 8. Deliverables
All 14 deliverables for Layer 02 are generated and verified in `docs/02-system-architecture/`:
- `README.md` (Layer Contract A–J)
- `SKILL.md` (Project copy of skill v1.0)
- `rules/architecture-governance.md` ("Where does new code go?" decision table)
- `rules/module-boundary-rules.md` (Directory responsibilities & boundary constraints)
- `rules/dependency-rules.md` (Import flow & package addition policy)
- `specifications/architecture-overview.md` (Mermaid diagram & system overview)
- `specifications/application-architecture.md` (Entry points & global state)
- `specifications/frontend-architecture.md` (SSG/CSR rendering & Tailwind v4)
- `specifications/backend-architecture.md` (Static front-end status & future API roadmap)
- `specifications/component-architecture.md` (Atomic classification & shared component registry)
- `specifications/routing-and-navigation.md` (Authoritative 22-route registry)
- `specifications/data-flow-architecture.md` (Sequence diagram & data stores)
- `specifications/api-architecture.md` (External integrations & future API specs)
- `specifications/build-and-deployment-architecture.md` (Localhost + Multi-stage Docker)
- `decisions/ADR/` (ADR-001 through ADR-004)
- `validation/architecture-compliance-checklist.md` (Orchestrator validation matrix)
- `reports/architecture-inspection-report.md` (This 11-section report)

---

## 9. Validation
- Structural audit: 100% of required specifications, rules, ADRs, and checklists generated.
- All template placeholders resolved.
- Markdown links tested and verified.

---

## 10. Outstanding Issues & User Decisions
1. **Docker Setup Implementation:** Would you like to generate the `Dockerfile`, `docker/nginx.conf`, and `docker-compose.yml` now or in Layer 06 (Performance & Quality)?
2. **`App.tsx` Refactoring Approval:** Do you approve decomposing the 1,590-line `src/App.tsx` into modular routing and metadata components during the next implementation sprint?

---

## 11. Completion Status
**Complete with known limitations** (current localhost architecture and static front-end constraints fully documented; future Docker and backend containerization roadmaps formalized).
