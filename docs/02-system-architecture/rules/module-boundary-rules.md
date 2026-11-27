# Module Boundary Rules

**Last verified:** 2026-11-14

## 1. Directory Responsibility Boundaries

```
[UI Primitives: src/components/ui/]
           ▲
           │ (imported by)
[Components / Sections: src/components/]  ◄─── [Static Data: src/data/]
           ▲                                       │
           │ (imported by)                         │ (imported by)
[Pages & Templates: src/pages/]  ──────────────────┘
           ▲
           │ (lazy-imported by)
[Router & App Entry: src/App.tsx / main.tsx]
```

## 2. Strict Boundary Rules

### 2.1 The `src/data/` Isolation Rule
- `src/data/*` files must remain pure TypeScript data models.
- **FORBIDDEN:** Never import React, JSX, DOM manipulation functions, or CSS files into `src/data/`.
- **ALLOWED:** Primitive types, interfaces, enums, record dictionaries, static arrays.

### 2.2 The `src/components/ui/` Primitive Purity Rule
- UI primitives (such as `Button.tsx`) are foundational design system atoms.
- **FORBIDDEN:** Must never import from `src/pages/`, `src/components/*Section.tsx`, or `src/data/`.
- **ALLOWED:** Tailwind styling classes, Lucide React icons, standard React event handlers.

### 2.3 The `src/services/` Stateless / Headless Rule
- Services (e.g. `consentManager.ts`) handle browser APIs, localStorage, and external scripts.
- **FORBIDDEN:** Must never import React JSX components.
- **ALLOWED:** Browser DOM APIs (`window`, `document`, `navigator`, `localStorage`), TypeScript types.

### 2.4 The Upward Import Ban
- Lower-level modules must never import from higher-level containers:
  - `src/components/` must never import from `src/pages/` or `src/App.tsx`.
  - `src/services/` must never import from `src/components/` or `src/pages/`.
- No circular dependencies are permitted.
