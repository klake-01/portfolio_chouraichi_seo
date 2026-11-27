# Dependency Management Specification

| Document Metadata | Details |
|---|---|
| Document Type | Dependency Management Policy |
| Layer | 06 — Performance, Quality & Maintenance Engineering |
| Status | APPROVED |
| Version | 1.0 |
| Scope | Dependency vetting, lockfile management, package pruning |

---

## 1. Dependency Vetting Criteria

Before adding any new dependency to `package.json`, developers must evaluate:
1. **Bundle Cost:** Does the package add `> 15 kB` gzip to client bundles? (Check via Bundlephobia).
2. **Maintenance Status:** Has the package received updates in the last 6 months? Does it have active maintainers?
3. **Native Alternative:** Can this functionality be implemented cleanly in 50 lines of native TypeScript/CSS? (e.g. using CSS keyframes instead of Framer Motion).

---

## 2. Current Dependency Audit & Pruning Actions

| Package | Current Category | Audit Finding | Recommended Action |
|---|---|---|---|
| `react`, `react-dom` (v19) | `dependencies` | Core runtime | Keep up to date with patches |
| `@tailwindcss/vite`, `tailwindcss` (v4) | Mixed | Build tool / CSS engine | Move to `devDependencies` |
| `motion` (v12) | `dependencies` | **Unused in source code** | **Prune immediately** |
| `xlsx` (v0.18) | `dependencies` | Used only in inventory scripts | Move to `devDependencies` |
| `express` (v4) | `dependencies` | Legacy dev server | Evaluate removal post-Docker transition |
| `lucide-react` | `dependencies` | Icon library (named imports) | Keep; ensure tree-shaking |
| `@google/genai` | `dependencies` | AI service integration | Move to server backend / scripts |

---

## 3. Lockfile Governance

- `package-lock.json` must be committed to version control.
- In CI and Docker environments, always install via `npm ci` rather than `npm install` to ensure reproducible, deterministic builds.
