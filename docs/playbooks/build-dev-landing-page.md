# Playbook: Build Web Development Landing Page

| Document Metadata | Details |
|---|---|
| Playbook ID | `PB-DEV-001` |
| Trigger | User requests a new Web Development mother hub, child service, topical silo, or regional landing page |
| Authority | [docs/ORCHESTRATOR.md](../ORCHESTRATOR.md) · WEE Layer 05 (Design System) & Layer 04 (SEO Engineering) |
| Canonical Template | `src/templates/DevMotherPageTemplate.tsx` |
| Design Pattern | [docs/05-design-system/patterns/dev-mother-page-template.md](../05-design-system/patterns/dev-mother-page-template.md) |
| Status | ACTIVE |

---

## 1. When to Use This Playbook

Use this playbook whenever you need to build or enhance:
- A new **Mother Hub** in the Web Development cluster (e.g., `/web-development/`, `/en/web-development/`).
- A **Topic Silo / Child Service** (e.g., `/web-development/e-commerce/`, `/web-development/saas-applications/`).
- A **Regional Web Engineering Page** (e.g., `/web-development/casablanca/`, `/web-development/marrakech/`).
- A **Programmatic SEO (pSEO) Variant** targeting high-intent commercial keywords.

---

## 2. Step-by-Step Execution Protocol

### Step 1: SEO Keyword & Intent Scoping
1. Identify the primary cluster target keyword (e.g., *création de site web Maroc*, *développement application web Casablanca*).
2. Establish search intent (Commercial/Transactional).
3. Validate metadata constraints:
   - `<title>`: strictly 50–60 characters.
   - `<meta name="description">`: strictly 120–155 characters.
   - `<h1>`: single H1 containing the exact primary search keyword.
4. Define canonical URL with trailing slash standard (e.g., `https://www.yassinechouraichi.com/web-development/silo/`).

### Step 2: Route & Schema Registration
1. **Route Parser (`src/router/routeParser.ts`):** Register route literal and slug matching.
2. **Route Meta (`src/router/routeMeta.ts`):** Register `<title>`, `<meta description>`, `<link rel="canonical">`.
3. **Route Schemas (`src/data/schemas/routeSchemas.ts`):**
   - Implement `route === '<your-route>'` branch injecting `Service`, `WebPage`, `BreadcrumbList`, and `FAQPage` schemas.
4. **Vite SEO Prerender Plugin (`scripts/seoPlugin.ts`):**
   - Register route metadata in `PAGES_META`.
   - Add SSG hero skeleton injection inside `<div id="root">`.
   - Add build-time `writeRoute` call in `closeBundle()`.

### Step 3: UI Construction via `DevMotherPageTemplate`
1. Instantiate the page using `src/templates/DevMotherPageTemplate.tsx`.
2. Populate the typed `DevPageDataContract` props:
   - **Hero:** Micro-typography indicators (no AI icons), `#99d868` primary button, secondary button to `/pricing/`, green gradient text + SVG underline on geographic entity.
   - **Background Cadence:** Enforce alternating `#FAFAF8` (Canvas A) and `#FFFFFF` (Canvas B with `border-y border-[#E8EAE5]`).
   - **Stats Strip:** White background with `#276A3C` figures.
   - **Pricing:** Section 8 Light Mint Card linking to `/pricing/`.
   - **Final CTA:** Obsidian card (`#171B19`) with radial ambient glow, 28px matrix canvas overlay, pulsing badge, and reassurance guarantees.
   - **Copy Standards:** Strict zero emojis policy.

### Step 4: Verification & Automated Testing
Run the following test matrix before releasing:
1. `npm run lint` (`tsc --noEmit`): 0 TypeScript errors.
2. `npm run build`: bundle compiled and static HTML prerendered with full schemas.
3. `docker compose cp dist/. frontend:/usr/share/nginx/html/`: deploy to running environment.
4. Run Playwright responsive test (`node scratch/test_web_dev_playwright.cjs`):
   - Desktop 1280px: 0px overflow.
   - iPhone 14 (390px): 0px overflow.
   - Small Android (360px): 0px overflow.
5. Run runtime schema audit (`node scratch/deep_seo_perf_audit.cjs`):
   - Confirm all 4 JSON-LD types (`Service`, `WebPage`, `BreadcrumbList`, `FAQPage`) in active browser DOM.

### Step 5: Knowledge Base & Inventory Synchronization
1. Update `docs/04-seo-engineering/inventory/inventory.json` & `website-inventory.xlsx`.
2. Update `docs/history/CHANGELOG.md`.
3. Run `python "C:\Users\HP\.gemini\config\skills\wee-bootstrap\scripts\validate_docs.py" --docs docs` to verify 0 errors, 0 warnings.
