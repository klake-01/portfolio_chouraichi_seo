# Plan: Header & Footer UX Optimization and Pricing Consolidation

**Status:** AWAITING APPROVAL  
**Layer Focus:** L05 (Design System & UX), L04 (SEO Engineering & Crawl Architecture), L02 (System Architecture & Routing)  
**Associated Playbook:** `docs/playbooks/build-web-dev-architecture-silos.md`  

---

## 1. Task Overview & User Intent

### Context & Problem Statement
1. **Header Mega-Menu Overload (UX/UI)**:
   - In `src/components/Navbar.tsx`, the "Développement Web" dropdown currently displays all 9 child silos crowded across two dense columns, plus an awkward static filler card in Column 3 (*"Stack React 19 & Vite: Code artisanal optimisé..."*).
   - This creates severe cognitive friction: prospective clients are overwhelmed with technical sub-specializations instead of being guided cleanly to their primary business intent.
2. **Pricing Page Duplication**:
   - The user correctly observed: *"why you add this page /web-development/pricing/ we have on pracing page shold not make douplications"*.
   - Having `/pricing/` (which already features category toggles for SEO and Web Development) alongside a separate `/web-development/pricing/` causes:
     - User confusion (two competing pricing destinations).
     - Potential cannibalization between `/pricing/` and `/web-development/pricing/`.
     - Scattered maintenance of pricing tiers.
3. **Footer Optimization (SEO & Crawl Architecture)**:
   - The Footer is the proper architectural location for exhaustive crawl coverage.
   - `src/components/Footer.tsx` currently uses obsolete `#services` anchors for web development and lacks a structured link matrix to the newly created silos.

---

## 2. Current State (Evidence-Based)

| Component / File | Current State | Defect / Limitation |
| :--- | :--- | :--- |
| `src/components/Navbar.tsx` | 9 child links in 2 columns + static text card in Col 3. | High visual clutter; non-interactive text box; violates progressive disclosure. |
| `src/pages/PricingPage.tsx` | Contains both `SEO_PRICING_TIERS` and `WEB_PRICING_TIERS` with category toggle and estimator. | Single source of truth already exists at `/pricing/` and `/en/pricing/`, making `/web-development/pricing/` redundant. |
| `src/pages/DevPricingPage.tsx` | Standalone page at `/web-development/pricing/`. | Duplicates pricing functionality; competes with `/pricing/`. |
| `src/components/Footer.tsx` | Lines 224–270 point to dummy `#services` hash anchors. | Google crawler and users cannot discover all 9 child silos from the footer. |

---

## 3. Target State & Architectural Solution

```
┌────────────────────────────────────────────────────────────────────────┐
│                        TOP NAVIGATION (HEADER)                         │
│   Curated, high-intent entry points only (3 core + 3 specializations)   │
│   Actionable quote card in Col 3 (Zero static non-clickable cards)     │
└────────────────────────────────────┬───────────────────────────────────┘
                                     │
                 ┌───────────────────┴───────────────────┐
                 ▼                                       ▼
┌─────────────────────────────────┐   ┌──────────────────────────────────┐
│      MOTHER PAGE HUBS           │   │      AUTHORITATIVE PRICING       │
│  /web-development/              │   │  /pricing/ & /en/pricing/        │
│  Full contextual matrix to all  │   │  Single source of truth with     │
│  silos & case studies           │   │  ?service=web tab auto-selection │
└────────────────┬────────────────┘   └──────────────────────────────────┘
                 │
                 ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        SITEWIDE FOOTER (5 COLS)                        │
│   Exhaustive crawl mesh: 100% indexed link coverage to all 20 silos,   │
│   compliance pages, tools, and direct contact channels.                │
└────────────────────────────────────────────────────────────────────────┘
```

### Pillar A: Streamlined, Symmetrical Header Mega-Menu
1. **Column 1 — Solutions Majeures (3 Core Business Pillars)**:
   - **Création de Site Web & Sur Mesure** (`/web-development/custom-development/`): Sites vitrines modernes et architecture logicielle sur mesure.
   - **Boutiques E-Commerce** (`/web-development/ecommerce/`): Boutiques haute conversion, intégration paiement CMI & Stripe.
   - **Applications Web & SaaS** (`/web-development/web-applications/`): Portails React 19, tableaux de bord et plateformes métiers.
2. **Column 2 — Évolution & Performance (3 High-Demand Services)**:
   - **Refonte de Site Web Sécurisée** (`/web-development/website-redesign/`): Modernisation globale avec conservation 100% des acquis SEO.
   - **Développement WordPress Épuré** (`/web-development/wordpress/`): Thèmes Gutenberg & ACF sur mesure, zéro extension superflue.
   - **Maintenance & Vitesse 90+** (`/web-development/maintenance-performance/`): Surveillance 24/7, Core Web Vitals et score Lighthouse garanti.
3. **Column 3 — Cadrage & Devis Immédiat (Conversion Focus)**:
   - **Remove completely**: The static dead card *"Stack React 19 & Vite: Code artisanal..."*.
   - **Add**: An interactive, high-conversion consultation card:
     - Title: **Estimation & Cahier des Charges**
     - Subtitle: *"Recevez une estimation détaillée et un cadrage technique pour votre projet sous 24h."*
     - Direct CTA: **Demander un devis Développement ->** (triggers `onOpenContact()` or `/pricing/?service=web`).
4. **Bottom Bar of Mega-Menu**:
   - Sub-silo discoverability: *"Découvrir également : [Applications Mobiles iOS & Android] · [Design UX/UI] · [Hub Technologies ->]"*
   - Gives fast access without cluttering the main grid.
5. **Mobile Accordion**:
   - Display the 6 principal services + direct link to Hub & Pricing, avoiding an endless 12-item list on mobile viewports.

---

### Pillar B: Consolidation of the Pricing Architecture
1. **Single Authoritative Pricing Hub**:
   - The authoritative pricing destination for both SEO and Web Development is **`/pricing/`** (FR) and **`/en/pricing/`** (EN).
   - In `src/pages/PricingPage.tsx`, add support for URL query / hash detection:
     - If accessed via `/pricing/?service=web` or `/pricing/#web`, initialize `activeCategory` to `'web'`.
     - Automatically scroll smoothly to the web pricing tiers.
2. **Elimination of Duplicate Page & 301 Redirection**:
   - In `nginx.conf`, configure a permanent 301 redirect:
     ```nginx
     rewrite ^/web-development/pricing/?$ /pricing/?service=web permanent;
     rewrite ^/en/web-development/pricing/?$ /en/pricing/?service=web permanent;
     ```
   - In `src/router/routeParser.ts`, redirect `/web-development/pricing/` directly to `/pricing/?service=web`.
   - In `inventory.json` & `docs/04-seo-engineering/rules/keyword-ownership.md`:
     - Map `tarif création site web Maroc` and `web development cost estimate` directly to `/pricing/` (Web tab).
   - Retire `DevPricingPage.tsx` from the active bundle to save ~20 kB of JavaScript.

---

### Pillar C: Exhaustive 5-Column Footer (Crawl Optimization)
Transform `src/components/Footer.tsx` into a structured 5-column architecture:

1. **Column 1 (Brand & Coordonnées)**:
   - Y.CHOURAICHI Logo, positionnement consultant SEO & dev web, email, téléphone, localisation Casablanca & International.
2. **Column 2 (Services SEO)**:
   - Hub Stratégie SEO (`/seo/`)
   - Référencement au Maroc (`/seo/seo-maroc/`)
   - Audit SEO Complet (`/seo/audit-seo/`)
   - SEO Technique & Vitesse (`/seo/referencement-technique/`)
   - SEO Local & Google Maps (`/seo/referencement-local/`)
   - SEO E-Commerce (`/seo/seo-ecommerce/`)
   - GEO & Référencement IA (`/seo/geo-recherche-ia/`)
   - Recherche de Mots Clés (`/seo/recherche-mots-cles-contenu/`)
   - SEO International (`/seo/seo-international/`)
3. **Column 3 (Développement Web - 100% Silos Link Matrix)**:
   - Hub Développement Web (`/web-development/`)
   - Développement Sur Mesure (`/web-development/custom-development/`)
   - Création E-Commerce Maroc (`/web-development/ecommerce/`)
   - Applications Web React (`/web-development/web-applications/`)
   - Applications Mobiles iOS & Android (`/web-development/mobile-apps/`)
   - Développement WordPress (`/web-development/wordpress/`)
   - Conception UX/UI Design (`/web-development/ux-ui-design/`)
   - Maintenance & Vitesse Web (`/web-development/maintenance-performance/`)
   - Refonte de Site Web Sécurisée (`/web-development/website-redesign/`)
4. **Column 4 (Tarifs & Outils Pratiques)**:
   - Grille Tarifaire & Forfaits (`/pricing/`)
   - Simulateur de Devis en Ligne (`/pricing/`)
   - Audit SEO Gratuit 5 Points (Modal)
   - Réserver un Appel d'Évaluation (`/book-a-call/`)
   - Blog & Analyses Techniques (`/blog/`)
5. **Column 5 (Conformité Légale & CNDP)**:
   - Mentions Légales (`/legal-notice/`)
   - Politique de Confidentialité (`/privacy-policy/`)
   - Gestion des Cookies (Modal Preferences + `/cookie-policy/`)
   - Conditions Générales (`/terms-and-conditions/`)
   - Déclaration d'Accessibilité (`/accessibility/`)
   - Droits CNDP & RGPD (`/privacy-requests/`)
   - Décharge de Responsabilité (`/disclaimer/`)

---

## 4. Implementation Steps Order

1. **Step 1: Pricing Page Parameter & Tab Auto-Switching**
   - Update `src/pages/PricingPage.tsx` to read `window.location.search` (`?service=web`) or hash (`#web`) and set `activeCategory = 'web'` on mount.
   - Verify smooth switching and currency support.
2. **Step 2: Streamline Header Mega-Menu in `src/components/Navbar.tsx`**
   - Refactor desktop Web Development mega-menu to 3 curated columns (3 primary services + 3 specializations + 1 actionable consultation card).
   - Remove static text box *"Stack React 19 & Vite..."*.
   - Add secondary discoverability links in the bottom bar (*"Applications Mobiles · Design UX/UI"*).
   - Streamline mobile accordion to 6 principal items.
3. **Step 3: Upgrade Sitewide Footer in `src/components/Footer.tsx`**
   - Replace dummy `#services` anchors with the exact 9 child silo URLs in French and English.
   - Structure clean 5-column layout with responsive grid (`grid-cols-1 md:grid-cols-2 lg:grid-cols-5` or `12-col` proportional).
4. **Step 4: Consolidate Routing & Nginx Redirects**
   - Add permanent 301 redirect in `nginx.conf` and `scripts/seoPlugin.ts`:
     `/web-development/pricing/` -> `/pricing/?service=web`.
   - Update `src/router/routeParser.ts`.
5. **Step 5: Testing & Quality Gate**
   - Run `npx tsc --noEmit` -> 0 errors.
   - Run `npm run build` -> verify static generation.
   - Run Playwright test suite verifying:
     - Header mega-menu desktop & mobile navigation.
     - Footer 100% crawl links (all 20 pages return 200).
     - `/pricing/?service=web` correctly activates web tab.
     - 0px horizontal overflow across all mobile viewports.
6. **Step 6: Documentation & Ecosystem Synchronization**
   - Update `docs/04-seo-engineering/inventory/inventory.json` & `website-inventory.xlsx`.
   - Update `docs/history/CHANGELOG.md` to Version 2.2.
   - Run `validate_docs.py` to confirm 19/19 checks pass.
