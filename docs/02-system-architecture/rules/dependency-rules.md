# Dependency Rules

**Last verified:** 2026-11-14

## 1. Allowed Dependency Direction

```
Level 0 (Foundation):  TypeScript, CSS Tokens (src/index.css)
        │
Level 1 (Data):        src/data/ (Pure types & static data records)
        │
Level 2 (Services):    src/services/ (Browser storage, GPC, Consent)
        │
Level 3 (Atoms):       src/components/ui/ (Button.tsx)
        │
Level 4 (Organisms):   src/components/ (Navbar, Footer, Hero, Sections)
        │
Level 5 (Views):       src/pages/ (Page route components)
        │
Level 6 (App Shell):   src/App.tsx, src/main.tsx
```

Dependencies may only flow downwards or laterally within the same level. Upward imports (e.g. Level 1 importing Level 4) are strictly rejected.

## 2. Policy for Adding Third-Party Packages
Before installing any new `npm` package, verify all five criteria:
1. **No Native Replacement:** Can the functionality be achieved using standard ES2022 TypeScript, standard React 19 hooks, or native browser Web APIs? If yes, write native code.
2. **Bundle Cost Evaluation:** Verify bundle weight via Bundlephobia. Packages adding > 25KB gzipped to client bundles require an architectural exception and manual chunk splitting in `vite.config.ts`.
3. **No Redundant State Libraries:** Do not install Redux, Zustand, Recoil, or MobX for local component state.
4. **License & Security:** Permissive OSS licenses only (MIT, Apache-2.0, BSD, ISC). Zero unpatched CVE vulnerabilities.
5. **Placement Correctness:** Build tools, test utilities, and offline scripts belong strictly in `devDependencies`. Only code bundled for client execution belongs in `dependencies`.

## 3. Policy for Dead and Phantom Packages
- Any package declared in `dependencies` with zero import references in `src/` or `scripts/` must be uninstalled during regular maintenance.
- As discovered in Layer 01, `express`, `@types/express`, `@google/genai`, and `dotenv` are scheduled for immediate removal.
