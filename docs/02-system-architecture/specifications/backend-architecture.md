# Backend Architecture

**Last verified:** 2026-11-14

## 1. Current Architectural Status: Purely Static Front-End (No Active Backend)

The project currently contains **no active backend server, runtime database, or server-side API endpoints**:
- **Database:** None (0 databases, 0 tables, 0 ORM libraries).
- **Admin Dashboard:** None (all content changes are committed as code edits to `src/data/`).
- **Authentication / Authorization:** None required; all pages and features are publicly accessible.
- **Server Execution:** The application executes purely on the client side in the user's browser, served statically by Vite locally and static file servers in production.

## 2. Legacy / Dormant Backend Artifacts
In Layer 01, several unused dependencies were identified in `package.json`:
- `express` (`^4.21.2`): Leftover from previous scaffolding; no server file is executed.
- `@types/express` (`^4.17.21`): Orphaned typings.
- `@google/genai` (`^2.4.0`): Leftover from AI Studio starter app; zero imports exist in `src/`.
- `dotenv` (`^17.2.3`): Redundant (Vite handles env vars natively).

These dormant artifacts are scheduled for clean uninstallation.

## 3. Future Roadmap: Adding Backend & Docker Capabilities

When the project matures to require an admin dashboard, dynamic blog CMS, contact form database, or booking management, the recommended architecture is:

### Phase 1: Static Containerization (Immediate Target)
Deploy the frontend as a self-contained Docker container:
- Multi-stage Dockerfile compiling static assets into an Nginx Alpine container.
- Zero Node.js runtime in production; extreme memory efficiency (< 15MB RAM).

### Phase 2: Decoupled Headless Backend / API Service (Future Milestone)
If dynamic features (e.g. form processing, dashboard, CMS) are added:
- Maintain strict decoupling: keep the frontend as an independent client/static build.
- Implement a dedicated API microservice (e.g. Fastify/Express or Next.js API/FastAPI) running in a separate container or serverless function.
- Connect via authenticated REST or GraphQL endpoints with CORS protection.
- This ensures that heavy backend additions never compromise the sub-second Core Web Vitals and SEO rankings of the public portfolio.
