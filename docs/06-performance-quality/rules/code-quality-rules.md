# Code Quality & Maintainability Rules

| Document Metadata | Details |
|---|---|
| Document Type | Code Quality Engineering Standards |
| Layer | 06 — Performance, Quality & Maintenance Engineering |
| Status | APPROVED |
| Version | 1.0 |
| Scope | TypeScript strictness, linting, architectural boundaries, dependency hygiene |

---

## 1. TypeScript Strictness Standards

1. **Zero Unchecked `any`:** The use of `any` is strictly prohibited in application code. Use `unknown`, generic parameters, or explicit interfaces.
2. **Strict Mode Enabled:** `tsconfig.json` must enforce:
   - `"strict": true`
   - `"noImplicitAny": true`
   - `"strictNullChecks": true`
   - `"noUnusedLocals": true`
   - `"noUnusedParameters": true`
3. **Type-Checking Command:** `npm run lint` (`tsc --noEmit`) must exit with code 0 on all PRs and build pipelines.

---

## 2. React 19 Architectural Quality Rules

1. **No Monolithic Root Components:** Files exceeding **400 lines of code** must be decomposed into focused sub-components. (Flagged: `src/App.tsx` at 1590 lines must be decomposed into dedicated route controllers and separate JSON-LD modules).
2. **Isolated State & Minimal Re-renders:** 
   - Never lift state higher than necessary.
   - Do not re-render heavy parent layouts when typing into modal inputs or hovering over visual cards.
3. **Lazy-Load Below the Fold:** Every section below the hero on commercial landing pages must be code-split via `React.lazy()` with zero-layout-shift fallbacks.
4. **Clean Effect Lifecycles:** Every `useEffect` adding an event listener (`resize`, `scroll`, `mousemove`) must return an explicit cleanup function that removes the listener.

---

## 3. Dependency Governance & Hygiene

1. **Runtime vs. Dev Dependencies:**
   - Packages used only during compilation (e.g. `esbuild`, `tsx`, `autoprefixer`, `@playwright/test`, `xlsx` if only used in scripts) must be placed in `devDependencies`.
   - Never add large libraries (> 50 kB) without an architectural review and bundle impact calculation.
2. **Dead Dependency Auditing:**
   - Unused dependencies (such as `"motion"` in `package.json` when CSS transitions are used) must be pruned to avoid supply chain vulnerabilities and bloated node_modules.
3. **Single Icon Import Pattern:**
   - Prefer named icon imports from `lucide-react` with tree-shaking verification. Never use dynamic string-based icon resolvers that pull in the entire icon library.

---

## 4. Error Handling & Defensive Coding

1. **Graceful Fallbacks:** Route errors, API failures, or missing data must render user-friendly fallback states rather than throwing uncaught exceptions that unmount the entire React application.
2. **Error Boundaries:** Enclose route sections in React Error Boundaries to isolate component crashes without breaking the global navigation or footer.
