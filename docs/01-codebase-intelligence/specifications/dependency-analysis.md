# Dependency Analysis

**Last verified:** 2026-11-14

## 1. Runtime Dependencies (`dependencies`)

| Package | Declared Version | Actual Usage in Code | Risk Assessment | Action Required |
|---|---|---|---|---|
| `react` | `^19.0.1` | Core UI engine (`src/main.tsx`, components) | **Low** — Modern major release. | Keep up to date. |
| `react-dom` | `^19.0.1` | DOM mounting (`src/main.tsx`) | **Low** — Aligned with `react`. | Keep up to date. |
| `@tailwindcss/vite` | `^4.3.3` | Tailwind v4 Vite bundler integration (`vite.config.ts:1`) | **Low** — Official Tailwind plugin. | Keep up to date. |
| `@vitejs/plugin-react` | `^6.1.1` | React Fast Refresh & JSX transpilation (`vite.config.ts:2`) | **Low** — Standard Vite plugin. | Keep up to date. |
| `motion` | `^12.23.24` | Animation primitives and transitions | **Low** — Modern Motion library. | Keep up to date. |
| `lucide-react` | `^0.546.0` | UI icon set (used across navbar, hero, pages) | **Low** — Actively imported. | Keep up to date. |
| `vite` | `^8.3.0` | Build tool & dev server | **Low** — Modern major release. | Move to `devDependencies` during next cleanup. |
| `express` | `^4.21.2` | **Zero imports** in `src/` or `scripts/` | **High** — Unused dead dependency bloat in runtime deps. | Remove via `npm uninstall express`. |
| `@google/genai` | `^2.4.0` | **Zero imports** in `src/` or `scripts/` | **High** — Unused AI Studio leftover dependency. | Remove via `npm uninstall @google/genai`. |
| `dotenv` | `^17.2.3` | **Zero imports** in `src/` or `scripts/` | **Medium** — Redundant (Vite handles env natively). | Remove via `npm uninstall dotenv`. |
| `xlsx` | `^0.18.5` | Only imported in `scripts/generate_excel.js` | **Medium** — Belongs in `devDependencies`. | Move to `devDependencies`. |

## 2. Development Dependencies (`devDependencies`)

| Package | Declared Version | Purpose in Project | Risk Assessment |
|---|---|---|---|
| `typescript` | `^7.0.2` | Static typing and `tsc --noEmit` linting | **Low** — Necessary build-time tool. |
| `tailwindcss` | `^4.3.3` | Tailwind CSS v4 compiler core | **Low** — Core build tool. |
| `autoprefixer` | `^10.4.21` | CSS vendor prefixing | **Low** — CSS pipeline. |
| `esbuild` | `^0.25.0` | High-speed bundler underpinning Vite | **Low** — Sub-dependency pinned. |
| `tsx` | `^4.21.0` | TypeScript script executor for node scripts | **Low** — Useful for running standalone TS scripts. |
| `@playwright/test` | `^1.65.0` | End-to-end browser test runner | **High** — Test runner present, but configured path `docs/codebase-quality-system/playwright/playwright.config.ts` does not exist; no tests currently executable. |
| `@types/react` | `^19.3.0` | TypeScript definitions for React 19 | **Low** — Aligned with runtime React. |
| `@types/react-dom` | `^19.3.0` | TypeScript definitions for React DOM 19 | **Low** — Aligned with runtime React DOM. |
| `@types/node` | `^22.14.0` | Node.js standard library typings | **Low** — Necessary for build scripts. |
| `@types/express` | `^4.17.21` | Express typings | **Medium** — Orphaned typings for unused `express`. |

## 3. Package Manager & Lockfile Audit
- **Inconsistency:** Both `package-lock.json` (npm) and `bun.lock` (Bun) exist in the root repository.
- **Risk:** Developers or deployment CI using `bun install` vs `npm install` may produce divergent dependency trees or build artifacts.
- **Recommendation:** Standardize on one package manager (e.g. npm with `package-lock.json` or Bun with `bun.lock`) and remove the redundant lockfile.
