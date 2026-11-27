# Repository Structure

**Last verified:** 2026-11-14

## 1. Annotated Directory Tree

```
portfolio_version_2/
├── docs/                                # WEE Engineering Ecosystem Knowledge Base
│   ├── ORCHESTRATOR.md                 # Universal Master Task Driver & Memory
│   ├── LAYER_REGISTRY.md               # Status and version tracking for layers 01-06
│   ├── SYSTEM_ARCHITECTURE.md          # Architectural baseline and governance
│   ├── DEPENDENCY_MAP.md               # Cross-file and component dependency graph
│   ├── DOCUMENTATION_AUTHORITY.md      # Precedence rules and single source of truth
│   ├── CHANGE_MANAGEMENT.md            # Change approval and versioning workflow
│   ├── 01-codebase-intelligence/       # Layer 01: Repository intelligence & inspection
│   ├── 02-system-architecture/         # Layer 02: Architecture governance (pending)
│   ├── 03-backend-data-engineering/    # Layer 03: Backend, DB & API contracts (pending)
│   ├── 04-seo-engineering/             # Layer 04: SEO architecture & inventory (pending)
│   ├── 05-design-system/               # Layer 05: Tokens, UI components & motion (pending)
│   ├── 06-performance-quality/         # Layer 06: CWV budgets, E2E tests & release (pending)
│   ├── history/                        # Changelogs and task execution plans
│   └── playbooks/                      # Reusable task execution recipes
├── public/                              # Static public assets served by Vite
│   ├── favicons/                       # Multi-resolution brand icons and page favicons
│   ├── pages_componente/               # Service-specific visual illustrations & blobs
│   ├── _redirects                      # Web server redirect configuration (currently empty)
│   ├── robots.txt                      # Search engine crawler crawl rules and directives
│   ├── sitemap.xml                     # Authoritative bilingual XML sitemap (355 lines)
│   └── *.webp                          # Root brand imagery, avatars, and hero graphics
├── reports/                             # Performance measurement and Lighthouse exports
│   └── performance/                    # Historical and latest baseline JSON benchmark files
├── scripts/                             # Node.js and Python automation & build utilities
│   ├── performance/                    # Python Core Web Vitals, TBT & viewport analyzers
│   ├── seoPlugin.ts                    # Vite build-time static HTML & JSON-LD prerender plugin
│   ├── build_bilingual_inventory.py    # Bilingual page inventory generator
│   └── generate_excel.js               # Spreadsheet data compiler
├── src/                                 # Application source code (React 19 + TypeScript)
│   ├── assets/                         # Local bundled project assets and case-study images
│   ├── components/                     # Reusable UI sections, layouts, and interactive modals
│   │   ├── compliance/                 # Cookie consent banner, preference center & legal layout
│   │   ├── ui/                         # Base design system primitives (Button, etc.)
│   │   └── *Visual.tsx                 # High-resolution hero vector/visual components
│   ├── data/                           # Structured static content, pricing, and booking data
│   │   ├── bookingConfig.ts            # Calendar booking slots, consultation formats & FAQs
│   │   ├── portfolioData.ts            # Master bilingual text database (74KB+)
│   │   └── pricingConfig.ts            # Pricing tiers, features, deliverables & deliverables
│   ├── pages/                          # Primary application page views and templates
│   │   ├── legal/                      # 7 compliance & legal templates (GDPR, CNDP, CCPA)
│   │   └── *Page.tsx                   # Service pages (Audit, Local, Technical, Ecommerce, etc.)
│   ├── services/                       # Client-side singleton services (consentManager.ts)
│   ├── App.tsx                         # Client-side router, SEO metadata dispatcher & root view
│   ├── index.css                       # Tailwind CSS v4 root import & custom design tokens
│   └── main.tsx                        # React application DOM entry point
├── .env.example                         # Environment variable documentation (keys only)
├── .gitignore                           # Git exclusion rules
├── bun.lock                             # Bun package lockfile
├── index.html                           # Root HTML document, meta preloaders & fallback noscript
├── metadata.json                        # AI Studio app metadata descriptor
├── package.json                         # Node dependencies, scripts and package definition
├── package-lock.json                    # NPM package lockfile
├── tsconfig.json                        # TypeScript compiler options
└── vite.config.ts                       # Vite bundler, alias, chunking & plugin configuration
```

## 2. Directory Responsibilities

| Directory | Primary Responsibility | Modification Governance |
|---|---|---|
| `docs/` | Authoritative engineering knowledge base and task logs | Managed strictly through WEE skills |
| `src/components/` | Modular React presentation components and visuals | Governed by Layer 05 (Design System) |
| `src/pages/` | Distinct route containers and editorial copy | Governed by Layer 02 & Layer 04 (SEO) |
| `src/data/` | Authoritative data models for pricing, content & booking | Governed by Layer 03 & Layer 04 |
| `src/services/` | Telemetry, consent, and external service adapters | Governed by Layer 03 (Backend/Data) |
| `public/` | Unprocessed static assets, sitemaps, and icons | Governed by Layer 04 & Layer 06 |
| `scripts/` | Tooling for prerendering, audits, and performance QA | Governed by Layer 06 (Quality) |

## 3. Structural Conventions & Patterns
- **Path Aliasing:** `@/*` maps to project root `./*` in `tsconfig.json:20` and `vite.config.ts:12`.
- **Naming Conventions:**
  - React components and pages use `PascalCase` (`SeoAuditPage.tsx`, `Hero.tsx`).
  - Service modules and configuration files use `camelCase` (`consentManager.ts`, `bookingConfig.ts`).
  - Documentation files use uppercase or kebab-case (`ORCHESTRATOR.md`, `technology-stack.md`).
- **Dual Lockfile Redundancy:** Both `bun.lock` and `package-lock.json` reside at root, indicating mixed package manager usage across environments.
