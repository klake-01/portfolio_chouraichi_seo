# Technology Stack

**Last verified:** 2026-11-14

## 1. Verified Core Technologies

| Area | Technology | Version | Role | Evidence | Confidence |
|---|---|---|---|---|---|
| **Frontend Framework** | React | `^19.0.1` | Client-side reactive UI rendering | `package.json:23`, `src/main.tsx:1` | Verified |
| **DOM Renderer** | React DOM | `^19.0.1` | DOM attachment & client root mount | `package.json:24`, `src/main.tsx:1` | Verified |
| **Build Tool & Bundler** | Vite | `^8.3.0` | Development server, ES module bundling, build pipeline | `package.json:25`, `vite.config.ts:4` | Verified |
| **CSS Framework** | Tailwind CSS | `^4.3.3` | Utility-first styling & theme token management | `package.json:17,36`, `vite.config.ts:1`, `src/index.css:1` | Verified |
| **Language & Typings** | TypeScript | `^7.0.2` (dev) | Static type safety and compile-time verification | `package.json:38`, `tsconfig.json:1-28` | Verified |
| **Animation Engine** | Motion | `^12.23.24` | Hardware-accelerated UI animations & transitions | `package.json:22`, `vite.config.ts:32` | Verified |
| **Icon System** | Lucide React | `^0.546.0` | SVG icons for navigation, features, and UI controls | `package.json:21`, `vite.config.ts:34`, `src/App.tsx:14` | Verified |
| **Prerender Engine** | Vite Plugin (Custom) | Internal | Static HTML generation with SEO metadata & JSON-LD | `scripts/seoPlugin.ts:8`, `vite.config.ts:5,9` | Verified |
| **Testing Harness** | Playwright Test | `^1.65.0` | End-to-end browser testing (currently unconfigured) | `package.json:29` | Verified |

## 2. Runtime & Tooling Scripts

| Category | Tool / Script | Version / Source | Purpose | Evidence |
|---|---|---|---|---|
| **Dev Server** | `npm run dev` | Vite 8 | Local dev server (`--port=3000 --host=0.0.0.0`) | `package.json:8` |
| **Build** | `npm run build` | Vite 8 | Bundles client JS/CSS & triggers `seoPlugin` prerender | `package.json:9`, `vite.config.ts:9` |
| **Type Check** | `npm run lint` | TypeScript `tsc` | Verifies types without emitting JS (`tsc --noEmit`) | `package.json:12` |
| **E2E Tests** | `npm run test:e2e` | Playwright | Targeted E2E runner (points to missing path) | `package.json:13` |
| **Excel Generator** | `scripts/generate_excel.js` | `xlsx ^0.18.5` | Programmatic SEO / inventory spreadsheet generation | `scripts/generate_excel.js:1` |
| **Audit Scripts** | Python 3 scripts | Python stdlib | Lighthouse metrics extraction, LCP/TBT analyzers | `scripts/analyze_lighthouse.py`, `scripts/performance/` |

## 3. Unused & Phantom Dependencies

| Package | Declared In | Status | Reason & Evidence |
|---|---|---|---|
| `express` | `dependencies` (`^4.21.2`) | **Unused** | Zero import statements across `src/` or `scripts/`. |
| `@types/express` | `devDependencies` (`^4.17.21`) | **Unused** | Unused types corresponding to the unused `express` package. |
| `@google/genai` | `dependencies` (`^2.4.0`) | **Unused** | No imports found in source code; project is currently static/client-side. |
| `dotenv` | `dependencies` (`^17.2.3`) | **Redundant** | Vite natively handles environment variables via `import.meta.env`. |
| `xlsx` | `dependencies` (`^0.18.5`) | **Misplaced** | Only imported in `scripts/generate_excel.js`; belongs in `devDependencies`. |

## 4. Not Present (Checked & Confirmed)
- **State Management Store:** No Redux, Zustand, MobX, or Jotai; state is handled locally via React `useState` and `useEffect`.
- **Backend Framework / API Routes:** No active Node/Express, NestJS, Next API routes, or Python API server.
- **ORM / Database:** No Prisma, Drizzle, TypeORM, PostgreSQL, MySQL, SQLite, or MongoDB dependencies.
- **Active E2E Test Files:** No `.spec.ts` or `.test.ts` test suites in the repository root or `src/`.

## 5. Unknowns & Pending Verifications
- Production hosting target: `_redirects` file exists in `public/` but is currently empty (0 bytes). Need confirmation whether the primary production environment is Netlify, Cloudflare Pages, Vercel, or Google Cloud Run (referenced in `.env.example`).
