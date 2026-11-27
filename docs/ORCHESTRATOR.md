# ORCHESTRATOR — Yassine Chouraichi Portfolio

> **Read this file first, at the start of every development session.**
> It is the operating system of the project's engineering knowledge base.
> Invocation: *"Use docs/ORCHESTRATOR.md. <your task>"* or the installed `wee-orchestrator` skill.

| Field | Value |
|---|---|
| Ecosystem | Universal Website Engineering Ecosystem (WEE) v1.0 |
| Project | Yassine Chouraichi Portfolio |
| Created | 2026-11-14 |
| Registry | [LAYER_REGISTRY.md](LAYER_REGISTRY.md) |
| Authority | [DOCUMENTATION_AUTHORITY.md](DOCUMENTATION_AUTHORITY.md) |
| Change rules | [CHANGE_MANAGEMENT.md](CHANGE_MANAGEMENT.md) |

---

## 1. Prime Directives (never skip)

1. **Discover before you invent.** Reuse the documented architecture, components, patterns and playbooks. Never invent a new approach when an approved one exists.
2. **Plan before you code.** No application code is modified before the user explicitly approves a written plan (§6). "Plan only" requests stop at the plan.
3. **Evidence over assumption.** Every claim about the project cites a file, a command output or a measurement. Unknowns are written as unknowns.
4. **Never claim what you did not do.** A test is "passed" only if it was executed in this session and its output was read. An inspection is "complete" only if performed.
5. **Dependency-based scope.** Load only the documentation the task needs (§4), but expand scope whenever a dependency requires it.
6. **Canonical over duplicate.** One authoritative specification and one implementation per reusable pattern. Improve the canonical one; never fork a second copy.
7. **Sync after change.** After every verified implementation, update specifications, registries, playbooks and the changelog (§8). Documentation must describe the latest *verified* state, never an imagined future.
8. **Respect layer status.** A layer in `NOT_STARTED`, `NEEDS_UPDATE` or `BLOCKED` is not trustworthy: inspect the code directly and flag the gap in the plan.

## 2. Session Start Protocol

Run once at the beginning of a session (keep it fast — read, don't re-inspect):

1. Read this file completely, including §11 *Project Knowledge Context*.
2. Read [LAYER_REGISTRY.md](LAYER_REGISTRY.md) → note each layer's status and version.
3. If any layer is `NOT_STARTED`, tell the user which layer skill to run next (initial generation is sequential: 01 → 06).
4. Read [DOCUMENTATION_AUTHORITY.md](DOCUMENTATION_AUTHORITY.md) once (conflict rules).
5. List `playbooks/` — a matching playbook turns a repeated task into a known recipe.

## 3. Task Interpretation

Translate the natural-language request into this record before anything else:

| Field | Content |
|---|---|
| Objective | What must exist / change when done |
| Task type | Match a row of the Layer Selection Matrix (§4) or "other" |
| Expected result | Observable outcome (URL, component, endpoint, metric) |
| Affected functionality | Features, pages, data touched |
| Existing implementation | What already exists (from docs, then verified in code) |
| Relevant files | Real paths |
| Layers | Primary + secondary |
| Dependencies | Components, data, routes, SEO entries, tests |
| Risks | Regressions, data loss, ranking loss, a11y, perf |
| Acceptance criteria | Testable, numbered |
| Playbook | Existing playbook name, or "new — create after approval" |

If the request is ambiguous and the ambiguity changes the plan, ask **one** clarifying question; otherwise state the assumption in the plan.

## 4. Layer Selection Matrix

| Task | Primary layers | Secondary layers |
|---|---|---|
| New web dev landing page / silo | 05 Design, 04 SEO, 02 Architecture | 06 Quality (PB: `build-dev-landing-page`) |
| New page | 04 SEO, 02 Architecture, 05 Design | 06 Quality |
| New SEO page / pSEO set | 04 SEO, 05 Design, 02 Architecture | 06 Quality |
| New admin dashboard / app module | 02 Architecture, 03 Backend, 05 Design | 06 Quality |
| New / enhanced database | 03 Backend | 02 Architecture, 06 Quality |
| New API / integration | 03 Backend, 02 Architecture | 06 Quality |
| Authentication / permissions | 03 Backend, 02 Architecture | 05 Design, 06 Quality |
| SEO strategy / internal linking / inventory | 04 SEO | 02 Architecture |
| Localization / new language | 04 SEO, 02 Architecture | 05 Design, 06 Quality |
| New animation / UI improvement / component fix | 05 Design | 02 Architecture, 06 Quality |
| Page speed / Core Web Vitals | 06 Quality | 02 Architecture, 05 Design |
| Refactor | 01 Codebase, 02 Architecture | all affected |
| Bug fix | layer owning the defect | 06 Quality |
| Full audit | all six | — |

The matrix is a routing guide, not a limit. Always check [DEPENDENCY_MAP.md](DEPENDENCY_MAP.md) for the touched components/entities.

**Documentation discovery order** (task-specific, never "read everything"):
1. Layer README of each selected layer → 2. its `rules/` → 3. the specific `specifications/` / `components/` / `page-patterns/` files → 4. matching playbook → 5. `history/CHANGELOG.md` for recent changes on the same area → 6. **the actual source files** (docs can be stale; code is ground truth for *what exists*, docs are ground truth for *how it must be built*).

Record conflicts between the request and any rule; resolve per [DOCUMENTATION_AUTHORITY.md](DOCUMENTATION_AUTHORITY.md).

## 5. Planning Rules

- One plan per task, saved to `history/plans/YYYY-MM-DD-<slug>.md` and shown to the user.
- Plans reference exact doc files and exact source paths.
- Steps are ordered by dependency: data → API → architecture/routing → components → pages → SEO metadata → tests → docs.
- Every reusable change lists its propagation targets (see CHANGE_MANAGEMENT §3).

## 6. Implementation Plan Template

```markdown
# Plan: <title>            Status: AWAITING APPROVAL
1. Task Overview
2. Current State            (with evidence: file paths)
3. Target State
4. Relevant Documentation   (exact .md files + skills used)
5. Affected Files           (create / modify / never touch)
6. Architecture Impact
7. Cross-Layer Impact       (SEO · Backend · Design · Performance · Testing)
8. Implementation Steps     (ordered, each small and verifiable)
9. Validation               (commands to run + acceptance criteria)
10. Documentation Updates   (files that will be updated after approval)
11. Risks & Open Decisions  (+ rollback)
Approval: reply "approve", "approve with changes: …", or "plan only".
```

## 7. Approval Gate

`USER REQUEST → INTERPRETATION → LAYER SELECTION → DOC DISCOVERY → CODE INSPECTION → PLAN → USER REVIEW → APPROVAL → IMPLEMENTATION → TESTS → DOC SYNC → FINAL REPORT`

- Never move silently from plan to implementation.
- Approval covers the plan as written. Material deviations during implementation → stop, explain, re-approve.
- Destructive operations (migrations dropping data, URL removals, dependency removal) need explicit confirmation even inside an approved plan.

## 8. After Implementation — Validation & Synchronization

1. Run the tests listed in the plan (see `06-performance-quality/validation/test-matrix.md`). Report real output; mark not-run tests as **NOT RUN** with the reason.
2. Update the specifications that changed (component spec, page pattern, API contract, schema, inventory…).
3. Apply change propagation (CHANGE_MANAGEMENT §3) — consumers of a changed canonical pattern.
4. Update [DEPENDENCY_MAP.md](DEPENDENCY_MAP.md) if dependencies changed.
5. Append to `history/CHANGELOG.md`; set the plan status to `IMPLEMENTED`.
6. **Create or update the playbook** in `playbooks/` (§10) so the next identical request is a one-line prompt.
7. If a layer's facts changed significantly, set it to `NEEDS_UPDATE` in the registry or refresh its §11 block.
8. Final report: what changed, test results, docs updated, open issues.

## 9. Layer Skills (initial generation & dedicated audits)

| Order | Skill | Generates |
|---|---|---|
| 0 | `wee-bootstrap` | this `/docs` skeleton + root files |
| 1 | `wee-codebase-intelligence` | `01-codebase-intelligence/` |
| 2 | `wee-system-architecture` | `02-system-architecture/` |
| 3 | `wee-backend-data` | `03-backend-data-engineering/` |
| 4 | `wee-seo-engineering` | `04-seo-engineering/` |
| 5 | `wee-design-system` | `05-design-system/` |
| 6 | `wee-performance-quality` | `06-performance-quality/` |
| 7 | `wee-orchestrator` (audit mode) | cross-layer audit + ecosystem report |

Each layer skill updates this file's §11 block, the registry and the changelog when it finishes. If a skill is not installed in the current agent, read `docs/<layer>/SKILL.md` and follow it — the project copy is authoritative.

## 10. Playbooks — "do it once, repeat forever"

A playbook is the approved recipe of a task type, extracted from its first successful implementation.
Path: `playbooks/<task-slug>.md` (e.g. `new-service-page.md`, `new-admin-crud-module.md`).
Contents: trigger phrases · inputs to ask for · docs to read · files to create/modify (with canonical components) · step list · tests · docs to update · known pitfalls · history of uses.
When a request matches a playbook, follow it and only plan the deltas. Improve the playbook when a better approach is approved.

## 11. Project Knowledge Context

> Written by the layer skills via `sync_orchestrator.py`. Do not hand-edit between markers; re-run the layer or edit the source spec and resync.

<!-- WEE:L01:START -->
### L01 — Codebase Intelligence  (status: NEEDS_REVIEW, v1.0, 2026-11-14)
- **Stack:** React 19.0.1, Vite 8.3.0, Tailwind CSS v4.3.3, TypeScript 7.0.2/ES2022, Motion 12.23.24, Lucide React 0.546.0. Build-time static prerender via custom `scripts/seoPlugin.ts`.
- **Package Manager & Scripts:** npm (`package-lock.json`) / Bun (`bun.lock`). Scripts: `dev` (`vite --port=3000`), `build` (`vite build`), `lint` (`tsc --noEmit`), `test:e2e` (points to missing path).
- **Routes:** 14 bilingual service/conversion routes (`/seo/`, `/seo/referencement-local`, `/seo/referencement-technique`, `/seo/audit-seo`, `/seo/seo-ecommerce`, `/seo/seo-international`, `/seo/recherche-mots-cles-contenu`, `/seo/geo-recherche-ia`, `/seo/seo-maroc`, `/seo/tarifs-consultant-seo`, `/pricing`, `/book-a-call`, `/blog`) + 7 bilingual legal routes (`/privacy-policy`, `/cookie-policy`, `/terms-and-conditions`, `/legal-notice`, `/accessibility`, `/privacy-requests`, `/disclaimer`).
- **Canonical Components:**
  - Layout & Router: `src/App.tsx`, `src/main.tsx`, `src/components/Navbar.tsx`, `src/components/Footer.tsx`.
  - Design Primitive: `src/components/ui/Button.tsx` (accessible glow/shimmer button).
  - Compliance: `src/services/consentManager.ts`, `src/components/compliance/CookieConsentBanner.tsx`, `CookiePreferencesModal.tsx`.
- **Data Sources:** 100% static in-memory TypeScript dictionaries: `src/data/portfolioData.ts` (bilingual text, 74KB+), `pricingConfig.ts`, `bookingConfig.ts`. No runtime database or server API.
- **Testing Status:** Playwright 1.65.0 installed, but 0 test spec files exist; configured path in `package.json` is missing.
- **Top Debt & Risks:**
  1. Monolithic `src/App.tsx` (1590 lines) mixing routing, meta tags, and JSON-LD schemas (`TD-001`).
  2. Missing E2E test suite leaving routing and prerendering unprotected against regressions (`RSK-001`).
  3. Unused dead dependencies: `express`, `@types/express`, `@google/genai`, `dotenv` (`TD-003`).
  4. Empty `public/_redirects` causing risk of 404s on deep-link reloads on static CDN hosts (`RSK-002`).
  5. Unreplaced commercial registration placeholders in legal pages (`RSK-003`).
- **Unknowns:** Exact production CDN hosting environment (Netlify, Cloudflare Pages, or custom host) and official corporate registration numbers.
<!-- WEE:L01:END -->

<!-- WEE:L02:START -->
### L02 — System Architecture  (status: NEEDS_REVIEW, v1.0, 2026-11-14)
- **Architecture:** Static-First Hybrid Single Page Application (SSG + CSR) built with React 19, Vite 8, and Tailwind CSS v4. Currently running on localhost with a planned transition to a multi-stage Docker environment (Node build -> Nginx Alpine static runner). 0 runtime databases and 0 admin dashboards; all content is in-memory TypeScript.
- **Rendering:** All 22 routes (14 service/conversion + 7 legal + 1 error) use build-time SSG via `scripts/seoPlugin.ts` for instant LCP, SEO meta tags, and Schema.org JSON-LD, hydrating on the client for interactive navigation.
- **Where New Code Goes:**
  - Page routes: `src/pages/` or `src/pages/legal/` (`[Name]Page.tsx`, lazy-loaded)
  - Hero visuals & mockups: `src/components/` (`[Name]HeroVisual.tsx`)
  - Fold sections: `src/components/` (`[Name]Section.tsx`)
  - Design primitives: `src/components/ui/` (`[Name].tsx`, e.g. `Button.tsx`)
  - Compliance & legal shells: `src/components/compliance/`
  - Static copy & data models: `src/data/` (`[name]Config.ts` or `[name]Data.ts`)
  - Client services & telemetry: `src/services/` (`[name]Manager.ts`)
  - Prerender & build scripts: `scripts/`
  - Future Docker backend/API: `src/server/` or isolated API container.
- **Route Registry:** `docs/02-system-architecture/specifications/routing-and-navigation.md` (authoritative table of 22 bilingual routes).
- **Component Classification:** 5-tier atomic model (Primitives: `Button`, `BrandLogo`; Visuals: `LaptopVisual`, `*HeroVisual`; Sections: `Hero`, `ServicesSection`, etc.; Layouts: `Navbar`, `Footer`, `LegalLayout`; Pages: `src/pages/*.tsx`).
- **Forbidden Imports:** `src/data/` must never import React or DOM APIs. `src/components/ui/` must never import pages or sections. No upward imports from lower tiers to higher containers.
- **ADRs Recorded:** ADR-001 (Hybrid SSG Build-Time Prerender), ADR-002 (Static In-Memory Data Layer / No DB), ADR-003 (Client-Side Privacy Consent), ADR-004 (Docker Containerization Strategy).
- **Top Risks:** Monolithic `src/App.tsx` (1,590 lines), route metadata drift between `App.tsx` and `seoPlugin.ts`, empty `public/_redirects` risking 404s on static CDN refreshes.
<!-- WEE:L02:END -->

<!-- WEE:L03:START -->
### L03 — Backend and Data Engineering  (status: NEEDS_REVIEW, v1.0, 2026-11-14)
- **Backend Status:** Currently none (pure static front-end; forms simulate submissions via `setTimeout`). Target architecture approved: **Fastify TypeScript Backend** running in Docker with **PostgreSQL 16** (relational persistence) and **Redis 7** (rate limiting, sessions, caching).
- **Data Sources:** Current in-memory models: `src/data/portfolioData.ts`, `pricingConfig.ts`, `bookingConfig.ts`. Target database models: PostgreSQL tables managed via Prisma (`prisma/schema.prisma`).
- **Core Entities:** `articles`, `article_translations` (bilingual FR/EN), `categories`, `client_leads` (inquiries from `ContactSection`), `audit_requests` (from `QuickAuditModal`), `bookings` (from `BookCallPage`), `privacy_requests` (GDPR/CNDP from `PrivacyRequestsPage`), `admin_users` (RBAC).
- **Endpoint Contracts:**
  - `POST /api/v1/client-leads` (Public, Rate limited 5/15m)
  - `POST /api/v1/quick-audits` (Public, Rate limited 3/15m)
  - `POST /api/v1/bookings` (Public, Rate limited 3/30m)
  - `POST /api/v1/privacy-requests` (Public, Rate limited 3/24h)
  - `GET /api/v1/articles` & `GET /api/v1/articles/:slug` (Public, Cached)
  - `POST /api/v1/auth/login` (Admin auth, 5 attempts/15m)
  - `GET /api/v1/health` & `GET /api/v1/ready` (Docker probes).
- **Validation Library:** **Zod** (strict runtime boundary validation on all request bodies and query params).
- **Environment Keys (Secrets Excluded):** `DATABASE_URL`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `REDIS_URL`, `REDIS_PASSWORD`, `SESSION_SECRET`, `RESEND_API_KEY`, `GEMINI_API_KEY`, `VITE_API_URL`.
- **Top Debt & Blocks:** Form submissions currently drop data on page reload (zero persistence); unused starter packages `express` and `@google/genai` in root `package.json`.
- **Approval Required Before:**
  1. Applying any PostgreSQL migration to staging or production.
  2. Modifying authentication mechanisms or role permissions (`ADMIN`, `EDITOR`, `VIEWER`).
  3. Altering PII retention windows or GDPR erasure workflows.
<!-- WEE:L03:END -->

<!-- WEE:L04:START -->
### L04 — SEO Engineering  (status: APPROVED, v1.1, 2026-11-15)
- **Inventory:** `docs/04-seo-engineering/inventory/inventory.json` & `website-inventory.xlsx`. 42 total pages (40 indexable routes + 2 noindex conversion/privacy portals). 100% synchronized with trailing slash standard.
- **URL & Routing Rules:** Lowercase, hyphen-delimited, maximum 2–3 segments depth (`/seo/[slug]/`). Absolute HTTPS canonicals. Root French canonical is strictly `https://www.yassinechouraichi.com/`. Rogue `/fr/` permanently returns HTTP 301 to `/`. English routes use `/en/`.
- **Metadata Standards:** 100% compliant with SERP rules: `<title>` strictly 50–60 characters (0 violations across 42 pages), `<meta name="description">` strictly 120–155 characters (0 violations across 42 pages).
- **On-Page & H1 Rules:** Exactly one `<h1>` per page. Mandatory inclusion of primary target search keyword in `<h1>` across all commercial/mother pages (22/22 verified).
- **Prerender & Inlinks:** Pre-rendered HTML in `dist/` contains full breadcrumbs and crawlable semantic footer distributing 21 static inlinks to every Mother Page.
- **Canonical & Hreflang Policy:** Self-referential absolute canonicals. Bidirectional `fr` and `en` alternates with `x-default` fallbacks pointing to the root domain.
- **Nginx Redirect Engine:** Production `nginx.conf` equipped with `absolute_redirect off;` and permanent 301 redirects for `/fr/` and all 22 legacy aliases.
- **500-Page Scale Architecture:** Documented in `docs/04-seo-engineering/rules/silo-and-pseo-scaling-rules.md`: strict silo purity, intra-silo link mesh, zero cross-silo child links, sitemap index chunking, parametric router dynamic imports, and O(1) Nginx map lookups.
- **New Page Creation Checklist:** `docs/04-seo-engineering/validation/seo-quality-checklist.md`.
<!-- WEE:L04:END -->

<!-- WEE:L05:START -->
### L05 — Design System  (status: NEEDS_REVIEW, v1.0, 2026-11-14)
- **Token Source:** `src/index.css` via Tailwind v4 `@theme` and CSS custom properties (`--brand-green: #92CC64`, `--bg-main: #FAFAF8`, `--dark-canvas: #171916`, `--dark-surface: #1F221E`).
- **Core Palette & Ratios:** Brand Mint on Dark Canvas = 9.30:1 (AAA); Obsidian on Light Canvas = 16.93:1 (AAA).
- **Typography:** Display/Heading: `GeistSans`; Data/Code/Metrics: `GeistMono`. Zero CLS self-hosted font loading with `font-display: swap`.
- **Canonical Components:**
  - Button primitive: `src/components/ui/Button.tsx` (primary mint, secondary obsidian, outline, ghost).
  - Cards: `KPICard`, `FrictionCard`, `BentoCard`, `CaseStudyCard`.
  - Global Shell: `Header.tsx` (glassmorphic sticky), `Footer.tsx` (4-column responsive).
  - Sections: `FAQAccordion.tsx` (Schema.org FAQPage aligned).
- **500-Page Scale Architecture:** The 8-part Mother Page Section Formula (`page-patterns/mother-page-blueprint.md`) enables generating 500+ programmatic SEO pages, mother hubs, and topic silos from a typed TypeScript/JSON data contract without code duplication.
- **Web Development Mother & Silo Landing Page Template:** Canonical component `src/templates/DevMotherPageTemplate.tsx` (governed by `patterns/dev-mother-page-template.md` and playbook `playbooks/build-dev-landing-page.md`). Must strictly enforce the 6 invariants: 1) Alternating two-color background cadence (`#FAFAF8` Warm Canvas / `#FFFFFF` Crisp White with `border-y border-[#E8EAE5]`, never middle dark bands); 2) Canonical `#99d868` mint button gradient; 3) Micro-typography hero indicators (zero AI icons); 4) Green gradient text with SVG curved underline on primary geographic entity; 5) Hero secondary CTA links to `/pricing/` (no price numbers in hero; transparent anchor card in Section 8); 6) Absolute zero emojis policy. Bottom conversion uses `#171B19` atmospheric island card with radial green glow & 28px matrix overlay.
- **Accessibility & Responsive:** Strict zero horizontal overflow at 320px viewport; minimum 44x44px touch targets; prominent 2px focus ring; `prefers-reduced-motion` compliance.
- **Before Building UI:** Read `docs/05-design-system/components/buttons.md` and `docs/05-design-system/page-patterns/mother-page-blueprint.md`.
<!-- WEE:L05:END -->

<!-- WEE:L06:START -->
### L06 — Performance and Quality  (status: NEEDS_REVIEW, v1.0, 2026-11-14)
- **Performance Baseline:** `npm run build` succeeds in 11.87s, 1717 modules, 42 static HTML routes generated.
- **Entry Bundles (Measured):** `vendor-react` = 239.34 kB (75.46 kB gzip); `index.js` = 185.20 kB (45.67 kB gzip); `index.css` = 111.55 kB (17.23 kB gzip). All within initial budgets.
- **Commands:** Lint: `npm run lint` (`tsc --noEmit`); Build: `npm run build`; E2E: `npm run test:e2e`.
- **CWV Targets:** LCP <= 1.2s (mobile 4G) / <= 0.6s (desktop); INP <= 80ms; CLS = 0.00 (aspect-[3/2] preserved).
- **High-Animation Mechanics:** 60 FPS GPU-composited CSS transforms via CSS variables; `requestAnimationFrame` debouncing on cursor tilt; reduced-motion instant collapse (`duration: 0.01ms`); `content-visibility: auto` on off-screen sections.
- **Top Performance Blocks Detected:**
  1. Empty `#root` prerendering in `seoPlugin.ts` delaying FCP/LCP until client JS executes.
  2. Cross-route image preload mismatch: subpages preloading homepage laptop visual.
  3. Monolithic `src/App.tsx` (1,590 lines) containing all route schemas.
  4. Unused `"motion"` package in dependencies.
- **Testing & Release:** Test matrix defined in `validation/test-matrix.md`; proposed Playwright suite in `specifications/proposed/`; release checklist in `validation/release-checklist.md`.
- **Before Modifying UI/Code:** Review `docs/06-performance-quality/rules/performance-governance.md` and `docs/06-performance-quality/validation/test-matrix.md`.
<!-- WEE:L06:END -->

## 12. Prompt Cookbook

- `Use docs/ORCHESTRATOR.md. Plan the implementation of <task>.` → plan only
- `Use docs/ORCHESTRATOR.md. <task>.` → plan → wait for approval → implement → validate → sync
- `Use docs/ORCHESTRATOR.md. Repeat playbook build-dev-landing-page for "<topic>".`
- `Use docs/ORCHESTRATOR.md. Repeat playbook new-service-page for "<topic>".`
- `Use docs/ORCHESTRATOR.md. Run the cross-layer audit.`
- `Run the wee-<layer> skill in update mode.` → refresh one layer after big changes
