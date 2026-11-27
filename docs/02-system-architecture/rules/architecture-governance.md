# Architecture Governance Rules

**Last verified:** 2026-11-14

## 1. Core Architectural Principles
1. **Simplicity First:** No external runtime state management library (Redux, Zustand) or backend framework until genuine dynamic multi-user state or transactional database requirements emerge.
2. **SEO & Static-First Hydration:** Every route must be indexable and renderable at build time with comprehensive Schema.org JSON-LD and preloaded LCP assets.
3. **Strict Separation of Concerns:** Route rendering, DOM `<head>` injection, business data models, and presentation components must have dedicated, non-overlapping ownership.
4. **Predictable Code Placement:** Developers and AI agents must follow the canonical placement table below without inventing ad-hoc directory patterns.
5. **Container-Ready Clean Decoupling:** Keep build outputs strictly self-contained within `dist/` and assets in `public/` so the app can trivially transition from localhost Vite dev to a multi-stage Docker container (Node build → Nginx static server).

## 2. "Where Does New Code Go?" Decision Table

| Code Category | Target Directory | File Naming Convention | Allowed Imports | Forbidden Imports |
|---|---|---|---|---|
| **New Page Route Container** | `src/pages/` (or `src/pages/legal/`) | `[Name]Page.tsx` | Components, UI, data, services, Lucide icons | Other full Page components |
| **Hero / Service Visual Component** | `src/components/` | `[Name]HeroVisual.tsx` | Lucide icons, motion, Tailwind classes | Page components, data files |
| **Section Component (Fold Section)** | `src/components/` | `[Name]Section.tsx` | `src/components/ui/*`, `src/data/*` | Page components |
| **Shared Design Primitive** | `src/components/ui/` | `[Name].tsx` (e.g. `Button.tsx`) | React, Lucide, Tailwind | Pages, sections, data models |
| **Compliance & Privacy Component** | `src/components/compliance/` | `[Name].tsx` | `src/services/consentManager.ts`, UI | Page components |
| **Static Data / Copy / Pricing** | `src/data/` | `[name]Config.ts` or `[name]Data.ts` | TypeScript types only | Any React component or DOM API |
| **Client Service / Telemetry** | `src/services/` | `[name]Manager.ts` or `[name]Service.ts` | Web APIs (`localStorage`, `window`), types | React components, JSX |
| **Build-Time Prerender Tooling** | `scripts/` | `[name].ts` or `[name].py` | Node built-ins (`fs`, `path`), Vite types | React client runtime files |
| **Future API / Backend Route (Docker)** | `src/server/` (Future Layer 03) | `[resource].controller.ts` | Node runtime, Express/Fastify | React client UI components |

## 3. Decision Tree for Adding Features

```
User requests a new feature
  ├── Is it a new URL/Page?
  │     └── Create `src/pages/[Name]Page.tsx`
  │     └── Register in `src/App.tsx` AND `scripts/seoPlugin.ts`
  │     └── Add entry in `docs/02-system-architecture/specifications/routing-and-navigation.md`
  ├── Is it a new UI primitive (e.g., Badge, Input, Modal)?
  │     └── Place in `src/components/ui/[Name].tsx`
  │     └── Follow WCAG AA/AAA and `--brand-green` color token constraints
  ├── Is it structured copy, pricing tier, or service list?
  │     └── Add to `src/data/[name]Config.ts`
  │     └── Never hardcode large multilingual text blocks inside JSX components
  └── Is it a deployment or environment script?
        └── Place in `scripts/` or root `Dockerfile` / `docker-compose.yml`
```
