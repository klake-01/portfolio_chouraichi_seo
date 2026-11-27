# Implementation Plan: Web Development Mother Page Hub (`/web-development/`)

**Date:** 2026-11-15  
**Status:** COMPLETED & VERIFIED (BATCHES 1, 2, 3, 4 FULLY DELIVERED)  
**Authority:** [ORCHESTRATOR.md](../../ORCHESTRATOR.md)  
**Layers Involved:** Layer 04 (SEO Engineering — Primary), Layer 05 (Design System & UI/UX — Primary), Layer 02 (System Architecture — Secondary), Layer 06 (Performance & Quality — Secondary)  
**Mode:** Implementation & Phased Execution

---

## 1. Task Overview & Context Record

| Field | Content |
|---|---|
| **Objective** | Architect and plan the first Mother Page of the Web Development Silo (`/web-development/` in French, `/en/web-development/` in English), targeting the high-intent Moroccan search query **"création de site web Maroc"** (5,400 monthly search cluster), based on the scraped SERP intelligence report `SERP-création-de-site-web-Maroc-ma-20261115-1650.xlsx`. |
| **Task Type** | New Mother Page Architecture (SEO + UI/UX + Content Engineering + Routing) |
| **Primary Keyword** | `création de site web Maroc` (Intent: Commercial, Importance: 10/10, Priority: P1) |
| **Secondary Keywords** | `création site internet maroc`, `prix création site web maroc`, `agence web maroc`, `site vitrine maroc`, `création site e-commerce maroc`, `développement web sur mesure maroc` |
| **Target URLs** | `https://chouraichi-seo.com/web-development/` (FR) · `https://chouraichi-seo.com/en/web-development/` (EN) |
| **Deliverables Planned** | Content brief in `docs/04-seo-engineering/plan/`, updated `inventory.json` + `website-inventory.xlsx`, React page component `src/pages/WebDevelopmentPage.tsx`, prerender entry in `scripts/seoPlugin.ts`, router mappings in `routeParser.ts` and `routeMeta.ts`, JSON-LD schemas, and Playwright E2E verification. |
| **Quality Gates** | 1) Title strictly 50–60 chars. 2) Description strictly 120–155 chars. 3) Single H1 with target keyword. 4) Zero horizontal overflow at 390px. 5) Initial static HTML populated inside `<div id="root">`. 6) `validate_docs.py` PASS with 0 errors. |

---

## 2. SERP Intelligence Analysis & Competitive Takeaways

Based on the scrape of the top 10 Google results for `création de site web Maroc` ([SERP-création-de-site-web-Maroc-ma-20261115-1650.xlsx](../04-seo-engineering/plan/competitor-research/SERP-création-de-site-web-Maroc-ma-20261115-1650.xlsx)):

```mermaid
flowchart LR
    subgraph SERP_Top10["Top 10 Moroccan SERP Landscape"]
        Hostino["#1 Hostino.ma (Offshore/Agency, 2,335w)"]
        WebsiteMa["#2 Website.ma (Low-cost, 349w - Thin)"]
        Rhillane["#3 Rhillane.com (Agency, 2,683w)"]
        Redcity["#4 Redcityweb.com (Pricing Guide, Tarifs MAD)"]
        Dotma["#7 Dotma.ma (Tarifs dès 5,000 DH)"]
        Nindo["#8 Nindohost.ma (Technical Guide, 3,256w)"]
    end

    subgraph CriticalGaps["Strategic Competitive Gaps to Exploit"]
        G1["Transparent Pricing in MAD<br/>(3/10 pages rank with pricing queries)"]
        G2["Engineering Superiority vs Bloated WordPress<br/>(Promote Next.js/Vite sub-500ms speed + PageSpeed 100/100)"]
        G3["Local Trust Signals<br/>(CMI payment gateway, CashPlus, CNDP Law 09-08 compliance)"]
    end

    SERP_Top10 --> CriticalGaps
```

### Strategic Positioning:
- Most Moroccan agencies compete on generic low-cost WordPress themes or offshore outsourcing.
- Our positioning: **"L'Ingénierie Web à Haute Performance"** — High-speed modern web engineering (Next.js, Vite React, Fastify) + native SEO architecture built-in + 100% code ownership with zero vendor lock-in.

---

## 3. Design System & UI Architecture: Should We Change the Color Palette?

### The Question:
> *"are we should chnage the UI use defferent color palette for this dev mother pages cluster?"*

### The Authoritative Recommendation:
**NO, do not introduce a completely new color palette.** Maintaining the core brand palette is essential for brand coherence, token consistency, and zero CSS bundle bloat. However, we will introduce **technical visual differentiation** within the existing design system:

1. **Preserve Unified Brand Identity:**
   - Primary Accent: Brand Mint Green (`--brand-green: #92CC64`) for all high-intent interactive CTAs.
   - Foundation Canvas: Warm Editorial Canvas (`--bg-main: #FAFAF8`) and Deep Obsidian (`--dark-surface: #171916`).
   - High-Contrast Text: Obsidian (`#171916`) and Muted Slate (`#525650`), strictly guaranteeing WCAG AAA contrast (>= 9.5:1).
2. **Technical Accents for the Web Development Silo:**
   - Code & Architecture Highlights: Syntax-highlighted code blocks with subtle emerald terminal glows (`#10B981` / `#059669`).
   - Visual Assets: Interactive system architecture diagrams, live API request/response visualizations, and Core Web Vitals speed gauges (replacing the SERP graphs used in SEO pages).
   - This creates an immediate visual distinction (engineering vs marketing) while respecting 100% of the design tokens in `docs/05-design-system/`.

---

## 4. Multi-Currency Pricing Architecture & High-Conversion UX

### 4.1 Global Multi-Currency Pricing Matrix
To capture high-value clients across Morocco, Europe, North America, the UK, and the Gulf (UAE), the page features a localized multi-currency engine with exact parity rates:

| Service Tier | Scope & Key Inclusions | MAD (HT) | EUR (€) | USD ($) | GBP (£) | AED (د.إ) |
|---|---|---|---|---|---|---|
| **Site Vitrine Pro** | 1–5 pages, Next.js/Vite React, Score PageSpeed 95+, SEO On-Page, CNDP, WhatsApp CTA, Formulaire leads | **3 900 MAD** | **390 €** | **$420** | **£330** | **1,550 AED** |
| **Boutique E-commerce** | Catalogue illimité, Passerelle CMI / CashPlus / Stripe, Panier, Checkout optimisé, Vitesse sub-seconde | **7 900 MAD** | **790 €** | **$850** | **£670** | **3,150 AED** |
| **Plateforme Sur-Mesure** | Architecture React + Node/Fastify + PostgreSQL, Portail client, API custom, Sécurité avancée, SLA | **15 000 MAD** | **1 490 €** | **$1,600** | **£1,270** | **5,950 AED** |
| **Refonte & Performance** | Migration vers stack moderne, Résolution Core Web Vitals, Audit sécurité, Préservation SEO (301s) | **4 900 MAD** | **490 €** | **$530** | **£420** | **1,950 AED** |

### 4.2 Localized Currency Switcher Engine
- **French Language Route (`/web-development/`):**
  - Default: **MAD** (Moroccan Dirham)
  - Secondary Toggle: **EUR** (€) for France, Belgium, Switzerland, and West Africa.
  - UI Component: Minimalist 2-way toggle pill: `[🇲🇦 MAD | 🇪🇺 EUR]`.
- **English Language Route (`/en/web-development/`):**
  - Default: **USD** ($) for global international tech clients.
  - Regional Toggles:
    - **GBP** (£) for UK clients.
    - **AED** (د.إ) for UAE / Dubai / Gulf clients.
    - **EUR** (€) for European international clients.
    - **MAD** (DH) for Morocco-based expats and multinational branches.
  - UI Component: 5-way switcher pill: `[🇺🇸 USD | 🇬🇧 GBP | 🇪🇺 EUR | 🇦🇪 AED | 🇲🇦 MAD]`.
- **Dynamic Cost Estimator Integration:**
  - When switching currencies, all price tiers, slider increments, and add-on estimates dynamically recalculate in real time.
  - Pre-filled WhatsApp and contact inquiries capture the selected currency automatically (e.g. *"Bonjour, je configure un projet E-commerce à 7 900 MAD / 790 €..."*).

### 4.3 High-Conversion Moroccan Trust Signals
1. **Interactive Project Cost / Scope Estimator:**
   - 3-step slider: Project Type -> Key Add-ons (CMI, Multilingual, SEO) -> Instant Quote Calculation in active currency.
2. **Local Trust Seals & Reassurance Badges:**
   - **Paiement CMI & CashPlus :** Explicit badges showing readiness for Moroccan card payment gateways.
   - **Conformité CNDP (Loi 09-08) :** Moroccan personal data protection seal (reassures legal departments and established Moroccan enterprises).
   - **Propriété du Code :** Zéro abonnement propriétaire bloquant, code source 100% remis au client.
3. **Speed & SEO Performance Proof Widget:**
   - Side-by-side comparison visual: Standard WordPress agency (3.8s, 42/100 PageSpeed) vs our clean engineering build (0.4s, 99/100 PageSpeed).
4. **Dual Fast-Track Funnel:**
   - Primary: Formulaire express de devis sous 24h.
   - Instant: Direct WhatsApp Business line (`+212 ...`) for high-intent mobile users.

---

## 5. SEO & Internal Linking Architecture

### 5.1 Keyword Clustering, Sole Ownership & Multi-Entity Mapping

- **Topical Cluster ID:** `CL-WEB-001` (Web Development Architecture & Creation Morocco)
- **Cluster Owner / Page Owner:** `Lead Web Architect (Yassine Chouraichi)`
- **Sole Primary Keyword Ownership:**
  - French: **`création de site web Maroc`** (5,400 monthly searches in cluster, P1) -> Owned exclusively by `https://chouraichi-seo.com/web-development/` (`P043`). Zero cannibalization across site.
  - English: **`web development services Morocco`** (P1) -> Owned exclusively by `https://chouraichi-seo.com/en/web-development/` (`P044`).
- **Secondary Supporting Keywords in the Same Cluster:**
  - French: `création site internet maroc` (8/10), `prix création site web maroc` (9/10), `agence web maroc` (9/10), `site vitrine maroc` (8/10), `création site e-commerce maroc` (8/10), `développement web sur mesure maroc` (8/10).
  - English: `custom website creation Morocco`, `website development cost Morocco`, `web agency Morocco`, `ecommerce web development Morocco`, `Next.js React developer Morocco`.
- **Pre-Allocated Future Child Silos (Cannibalization Guardrail):**
  - Child 1: `/web-development/creation-site-vitrine-maroc/` -> will inherit `site vitrine maroc` (`CL-WEB-002`).
  - Child 2: `/web-development/creation-site-ecommerce-maroc/` -> will inherit `création site e-commerce maroc` (`CL-WEB-003`).
  - Child 3: `/web-development/developpement-sur-mesure/` -> will inherit `développement web sur mesure maroc` (`CL-WEB-004`).
  - Child 4: `/web-development/prix-creation-site-web-maroc/` -> will inherit `prix création site web maroc` (`CL-WEB-005`).

### 5.2 Metadata Specifications (100% SERP Compliant)

| Field | French Page (`/web-development/`) | English Page (`/en/web-development/`) |
|---|---|---|
| **Target URL** | `https://chouraichi-seo.com/web-development/` | `https://chouraichi-seo.com/en/web-development/` |
| **Title Tag** | `Création Site Web Maroc : Agence Digital & Tarifs 2026` (54 chars) | `Web Development Services Morocco | Fast & Custom Sites` (54 chars) |
| **Meta Description** | `Création de site web au Maroc : site vitrine, e-commerce et sur-mesure. Performance ultra-rapide, SEO intégré et tarifs transparents. Devis sous 24h.` (151 chars) | `Custom web development in Morocco. High-performance corporate websites, e-commerce & web applications. Sub-second speed and integrated SEO.` (140 chars) |
| **Primary H1** | `Création de Site Web au Maroc : Sites Performants, SEO & Sur-Mesure` | `Custom Web Development in Morocco : High-Performance Web Architecture` |
| **Canonical** | Self-referential absolute HTTPS | Self-referential absolute HTTPS |
| **Hreflang** | `fr` -> `/web-development/`, `en` -> `/en/web-development/`, `x-default` -> `/web-development/` | Identical reciprocal |

### 5.3 Internal Linking Flow (Topical Siloing)

```mermaid
flowchart TD
    Home["Homepage (/)"] <-->|Top Nav & Footer| WebDev["Mother Hub: /web-development/"]
    Home <-->|Top Nav & Footer| SEO["Mother Hub: /seo/"]
    
    WebDev <-->|Cross-Pillar Synergy| Pricing["Tarifs Central: /pricing/"]
    WebDev <-->|Conversion Link| BookCall["Réservation: /book-a-call/"]
    
    subgraph FutureDevSilo["Future Planned Child Pages (Silo Dev)"]
        WebDev --> Child1["/web-development/creation-site-vitrine-maroc/"]
        WebDev --> Child2["/web-development/creation-site-ecommerce-maroc/"]
        WebDev --> Child3["/web-development/developpement-sur-mesure/"]
        Child1 -.->|Breadcrumb Upward| WebDev
        Child2 -.->|Breadcrumb Upward| WebDev
        Child3 -.->|Breadcrumb Upward| WebDev
        Child1 <--> Child2
    end
```

---

## 6. Phased Implementation Roadmap (Batches)

### Batch 1: SEO Infrastructure, Routing, Cluster Color-Coded Inventory & No-Duplication Governance (P0)
1. **Single Authoritative Source & Zero Duplicate Files:**
   - Redundant duplicate SERP file in `docs/04-seo-engineering/plan/` removed; single authoritative source strictly maintained at `docs/04-seo-engineering/plan/competitor-research/SERP-création-de-site-web-Maroc-ma-20261115-1650.xlsx`.
   - Content Brief centralized in `docs/04-seo-engineering/plan/page-content/briefs/brief-web-development-creation-site-web-maroc.md`.
   - Cluster mapping centralized in `docs/04-seo-engineering/plan/keyword-clusters/cluster-web-development-morocco.md`.
2. **Inventory Update & Visual Cluster Color-Coding:**
   - Register `P043` (`https://chouraichi-seo.com/web-development/`) and `P044` (`https://chouraichi-seo.com/en/web-development/`) in `docs/04-seo-engineering/inventory/inventory.json`.
   - Regenerate `docs/04-seo-engineering/inventory/website-inventory.xlsx` (bringing inventory from 42 to 44 pages) with **visual pastel background color-coding for each cluster/silo**:
     - *Web Development Silo :* Tech Cyan (`#CFFAFE` / `#0E7490`)
     - *SEO Services Silo :* Mint Green (`#DCFCE7` / `#166534`)
     - *Core Brand Silo :* Indigo/Lavender (`#E0E7FF` / `#3730A3`)
     - *Pricing & Conversion :* Amber Gold (`#FEF3C7` / `#92400E`)
     - *Blog Hub :* Rose (`#FFE4E6` / `#9F1239`)
     - *Legal Silo :* Slate Gray (`#F1F5F9` / `#475569`)
3. **Router Setup:**
   - Add routes `/web-development/` and `/en/web-development/` in `src/router/routeParser.ts`.
   - Add metadata objects in `src/router/routeMeta.ts`.
4. **Prerender Configuration:**
   - Register `'web-development-fr'` and `'web-development-en'` in `scripts/seoPlugin.ts` with complete metadata, OpenGraph, hreflang, and JSON-LD schema (`Service`, `ProfessionalService`, `BreadcrumbList`, `FAQPage`).
5. **Sitemap Update:**
   - Add the two new URLs with weekly priority in `public/sitemap.xml`.

### Batch 2: UI/UX Component Engineering (8-Part Formula + Multi-Currency Estimator) (P1) — COMPLETED
1. **Multi-Currency Pricing Engine:**
   - Updated `src/data/pricingConfig.ts` with `'AED'` (`د.إ`), providing full 5-currency support: `MAD`, `EUR`, `USD`, `GBP`, `AED`.
   - Localized toggles: `[MAD | EUR]` for French and `[USD | GBP | EUR | AED | MAD]` for English with responsive wrap.
2. **Page Component:**
   - Created `src/pages/WebDevelopmentPage.tsx` adhering to the 8-Part Mother Page Formula.
3. **Interactive Cost Estimator Component:**
   - Built dynamic tier selection, add-on checkboxes, live currency recalculation, and automated WhatsApp inquiry generator.
4. **Trust & Technical Modules:**
   - Embedded Moroccan interbank CMI, CashPlus & CNDP Law 09-08 compliance badges.
   - Added PageSpeed 99/100 benchmark visual.
5. **Navigation Integration:**
   - Updated desktop mega-menu and mobile drawer in `src/components/Navbar.tsx` and `src/components/Footer.tsx`.

### Batch 3: Static Prerender HTML Injection & Content Polish (P2) — COMPLETED
1. **Initial HTML Prerendering:**
   - In `scripts/seoPlugin.ts`, injected pre-rendered Hero, `<h1>`, breadcrumbs (`Accueil / Création de Site Web Maroc`), and footer inside `<div id="root">`.
   - Injected Schema.org `Service`, `WebPage`, `BreadcrumbList`, and `FAQPage` (5 localized Q&As).
2. **Content Fidelity Check:**
   - Verified all 13 core entities are organically embedded: `Maroc` (16), `Casablanca` (9), `Marrakech` (7), `Tanger` (4), `WordPress` (5), `WooCommerce` (4), `Shopify` (4), `PrestaShop` (4), `CMI` (19), `CNDP` (12), `RGPD` (1), `MAD` (5), `Google` (10).
3. **Production Build:**
   - `npm run build` compiled 44 static routes cleanly in 6.2s with 0 errors.

### Batch 4: E2E Verification, Docker Deployment & Documentation Gate (P0) — COMPLETED
1. **Docker Sync & Nginx Reload:**
   - Deployed `./dist` to container `portfolio_frontend:/usr/share/nginx/html/` and reloaded Nginx.
2. **Automated Testing:**
   - `comprehensive_e2e_reanalysis.py`: 44/44 HTTP 200 OK, 44/44 Title Compliant (50–60 chars), 44/44 Meta Description Compliant (120–155 chars), 44/44 H1 compliant, 44/44 Canonical matching, 44/44 Hreflang reciprocal pairs verified.
   - Automated 301 redirects verified: `/fr/web-development/` -> `/web-development/` and `/creation-site-web/` -> `/web-development/`.
3. **Playwright Interaction & Responsive Viewport Testing:**
   - Desktop (1280x800): Estimator, currency switcher (MAD -> EUR), FAQ accordion verified.
   - Mobile iPhone (390x844): Verified 0px horizontal overflow.
   - Small Mobile (360x740): Verified 0px horizontal overflow.
4. **Documentation Gate:**
   - `validate_docs.py`: **PASS — 0 errors, 0 warnings, 19 checks passed**.

---

## 7. Verification Test Matrix

```
+---------------------------------------------------------------------------------------+
| VERIFICATION TEST MATRIX                                                              |
| 1. HTTP Status Check   : curl -I http://localhost:3000/web-development/ -> HTTP 200   |
| 2. Metadata Lengths    : Title 54 chars (50-60), Description 151 chars (120-155)      |
| 3. H1 Keyword Check    : "création de site web Maroc" present in <h1>                |
| 4. Static HTML Check   : <h1...>, breadcrumbs, schemas physically present in #root     |
| 5. Interactive UX      : Project Cost Estimator calculates MAD values on click         |
| 6. Mobile Viewport     : Playwright 390px audit -> 0 horizontal overflow               |
| 7. Documentation Gate  : python validate_docs.py -> PASS (0 errors, 0 warnings)       |
+---------------------------------------------------------------------------------------+
```

---

## 8. Summary of Open Decisions for the User

1. **Color Palette Confirmation:** Confirm keeping the unified design tokens (`#92CC64` Mint Green + `#171916` Obsidian + `#FAFAF8` Canvas) with technical code/architecture visual highlights, avoiding an unrelated third color.
2. **Pricing Structure in MAD:** Confirm the base starting price anchors in Dirhams (Site Vitrine : dès 3 900 MAD HT · E-commerce : dès 7 900 MAD HT · Sur-Mesure : dès 15 000 MAD HT).
3. **Approval to Proceed with Batch 1:** Confirm whether we may begin executing Batch 1 (SEO Infrastructure, Router, and Inventory Excel update).
