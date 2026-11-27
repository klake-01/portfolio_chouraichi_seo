# Code Quality Checklist

| Document Metadata | Details |
|---|---|
| Document Type | Code Quality Assurance Checklist |
| Layer | 06 — Performance, Quality & Maintenance Engineering |
| Status | APPROVED |
| Version | 1.0 |
| Scope | Pre-commit validation, TypeScript cleanliness, component boundaries |

---

## 1. Static Analysis & Type Safety

- [ ] **Clean Compilation:** `npm run lint` (`tsc --noEmit`) passes with 0 errors and 0 warnings.
- [ ] **No `any` Types:** All variables, parameters, and return types explicitly typed.
- [ ] **Strict Null Checks:** No unsafe property access on nullable objects without optional chaining (`?.`).

---

## 2. Component Design & Architecture

- [ ] **Component Size Limit:** No component exceeds 400 lines of code. (Monoliths refactored into focused sub-components).
- [ ] **Effect Cleanups:** All `useEffect` hooks with window event listeners return proper cleanup functions.
- [ ] **Clean Imports:** No relative imports going up more than 3 directory levels (`../../../`); use clean aliases (`@/`).
- [ ] **Canonical Primitives:** All buttons use `src/components/ui/Button.tsx`.

---

## 3. Security & Dependency Cleanliness

- [ ] **Zero High/Critical CVEs:** `npm audit` reports 0 high or critical vulnerabilities.
- [ ] **No Committed Secrets:** No API keys, credentials, or private tokens in source code or `.env`.
- [ ] **Lockfile In Sync:** `package-lock.json` matches `package.json` dependencies.
