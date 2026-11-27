# Performance Budgets Specification

| Document Metadata | Details |
|---|---|
| Document Type | Performance Budget Engineering Contract |
| Layer | 06 — Performance, Quality & Maintenance Engineering |
| Status | APPROVED |
| Version | 1.0 |
| Scope | Bundle budgets, network transfer budgets, memory constraints |

---

## 1. Budget Architecture & Route Types

To prevent gradual performance degradation as the project scales to 500+ pages, budgets are assigned by route classification:

| Route Type | Initial JS (Gzip) | Route Chunk (Gzip) | Total HTML (Gzip) | CSS (Gzip) | Total Page Weight |
|---|---|---|---|---|---|
| **Homepage (`/`)** | `< 120 kB` | N/A (Main) | `< 5 kB` | `< 25 kB` | `< 450 kB` (incl. images) |
| **Mother Pages (`/seo/*`)** | `< 120 kB` | `< 20 kB` | `< 6 kB` | `< 25 kB` | `< 500 kB` (incl. hero webp) |
| **Conversion Hubs (`/pricing`, `/book`)** | `< 120 kB` | `< 15 kB` | `< 4 kB` | `< 25 kB` | `< 250 kB` |
| **Legal / Compliance (`/terms`, `/privacy`)** | `< 120 kB` | `< 10 kB` | `< 8 kB` | `< 25 kB` | `< 180 kB` |

---

## 2. Chunk-Specific Budgets

Based on the verified build output of `vite build`:

| Asset / Chunk | Measured Size (Uncompressed) | Measured Size (Gzip) | Budget Limit (Gzip) | Status |
|---|---|---|---|---|
| `vendor-react` | `239.34 kB` | `75.46 kB` | `< 80.00 kB` | **PASS (Within Budget)** |
| `index.js` (Entry) | `185.20 kB` | `45.67 kB` | `< 50.00 kB` | **PASS (Near Ceiling)** |
| `index.css` | `111.55 kB` | `17.23 kB` | `< 25.00 kB` | **PASS (Within Budget)** |
| `SeoAuditPage.js` | `55.58 kB` | `15.35 kB` | `< 20.00 kB` | **PASS (Within Budget)** |
| `TechnicalSeoPage.js` | `53.19 kB` | `14.75 kB` | `< 20.00 kB` | **PASS (Within Budget)** |
| `LocalSeoPage.js` | `52.40 kB` | `14.18 kB` | `< 20.00 kB` | **PASS (Within Budget)** |

---

## 3. Enforcement Actions

1. **Automated Build-Time Checks:**
   A custom Vite plugin or post-build script checks generated files in `dist/assets/`. If any chunk exceeds its assigned gzip budget, the build outputs a warning. If it exceeds by `> 20%`, the CI build terminates with an error.
2. **Third-Party Script Ban:**
   No client-side marketing tracking scripts (e.g. Google Tag Manager, Hotjar, Facebook Pixel, HubSpot) may be added to the initial HTML bundle without explicit approval and deferred loading via Web Workers (e.g. Partytown) or post-consent async injection.
