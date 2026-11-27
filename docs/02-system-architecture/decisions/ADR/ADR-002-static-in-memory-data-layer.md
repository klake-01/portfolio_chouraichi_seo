# ADR-002: Static In-Memory TypeScript Data Layer (No Runtime Database)

- **Status:** Accepted (retro-documented)
- **Date:** 2026-11-14
- **Deciders:** Senior Architect & Product Owner

## Context
The portfolio delivers specialized consulting packages, case studies, client testimonials, and pricing scopes. The site is currently maintained by the developer/consultant directly, with updates managed via code commits rather than continuous daily editorial uploads by non-technical teams. Introducing a runtime database (PostgreSQL, MongoDB, SQLite) or a dynamic administrative dashboard at this stage would add substantial operational overhead: database connection pooling, ORM migrations, authentication/authorization layers, backup routines, security vulnerabilities (SQL injection, credential leaks), and hosting costs.

## Decision
Maintain all business content, multilingual copy, pricing tables, and booking rules strictly in version-controlled, strongly-typed TypeScript modules (`src/data/portfolioData.ts`, `pricingConfig.ts`, `bookingConfig.ts`). Reject the immediate integration of a runtime database or admin dashboard.

## Consequences
- **Positive:**
  - Zero database maintenance, zero connection failure risks, zero cold starts, zero backend attack vectors.
  - Full TypeScript type safety for all content fields; breaking schema changes are caught at compile-time by `tsc`.
  - Content history is completely versioned and auditable in Git.
- **Negative:**
  - Content edits require code modifications and a rebuild/redeploy rather than a CMS form submission.
- **Future Roadmap:**
  - If a dynamic blog, client portal, or non-technical editorial team is required in the future, a decoupled headless CMS or separate API container will be introduced via `docker-compose` without mutating the static frontend core.
