# Plan: Web Development Architecture — 20-Page Silo Cluster & Strategic Roadmap

**Date:** 2026-11-16  
**Status:** AWAITING APPROVAL  
**Authority:** [docs/ORCHESTRATOR.md](../../ORCHESTRATOR.md) · WEE Layer 04 (SEO Engineering), Layer 05 (Design System), Layer 02 (System Architecture)  
**Mode:** Task (Plan only — Stop and wait for approval)  

---

## 1. Executive Summary & Strategic Scope

This plan establishes the authoritative engineering architecture, keyword ownership, anti-cannibalization matrix, internal linking graph, and execution roadmap for the entire **Web Development Architecture Cluster (20 Pages)**:
- **10 French Commercial Hubs (Morocco & Francophone)**: `WEB-001` through `WEB-010`
- **10 English Commercial Hubs (Global, USA, UK, Europe & UAE)**: `WEB-001-EN` through `WEB-010-EN`

Every keyword, entity, search volume tier, and competitor positioning angle is derived directly from the real competitor SERP intelligence files located in:
`docs/04-seo-engineering/plan/competitor-research/` (20 analyzed Excel datasets).

```
                              ┌───────────────────────────────────┐
                              │     WEB-001 / WEB-001-EN          │
                              │     Root Mother Page Hub          │
                              │  /web-development/ (FR)           │
                              │  /en/web-development/ (EN)        │
                              └─────────────────┬─────────────────┘
                                                │ (Parent-to-Child Downlinks)
        ┌───────────────────┬───────────────────┼───────────────────┬───────────────────┐
        ▼                   ▼                   ▼                   ▼                   ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   WEB-002    │    │   WEB-003    │    │   WEB-004    │    │   WEB-005    │    │   WEB-006    │
│ Custom Dev   │    │  E-Commerce  │    │   Web Apps   │    │ Mobile Apps  │    │  WordPress   │
└──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘
        ▲                   ▲                   ▲                   ▲                   ▲
        └───────────────────┴───────────────────┼───────────────────┴───────────────────┘
                                                │ (Intra-Silo Sibling Crosslinks)
        ┌───────────────────┬───────────────────┼───────────────────┬───────────────────┐
        ▼                   ▼                   ▼                   ▼                   ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   WEB-007    │    │   WEB-008    │    │   WEB-009    │    │   WEB-010    │
│ UX/UI Design │    │ Maintenance  │    │ Redesign SEO │    │ Pricing Hub  │
└──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘
```

---

## 2. Authoritative Keyword Ownership & Anti-Cannibalization Registry

To ensure strict zero-cannibalization across all 500+ future pages, every page owns **exactly one primary search keyword** and a dedicated cluster of **mutually exclusive secondary keywords**.

### 2.1 French Cluster (`WEB-001` to `WEB-010`)

| Code | URL Path | Primary Keyword (Sole Owner) | Title Tag (50–60 chars) | Meta Description (120–155 chars) | Exclusive Secondary Keywords | Negative Scope (Forbidden Targets) |
|---|---|---|---|---|---|---|
| **WEB-001** | `/web-development/` | `création de site web Maroc` | `Création Site Web Maroc : Agence Digital & Tarifs 2026` (54c) | `Création de site web au Maroc : site vitrine, e-commerce et sur-mesure. Performance ultra-rapide, SEO intégré et tarifs transparents. Devis sous 24h.` (149c) | `agence web maroc`, `création site internet maroc`, `conception site web maroc`, `développeur web maroc` | Do not target specific frameworks (React), CMS (WordPress), or pricing tables (owned by 002–010). |
| **WEB-002** | `/web-development/custom-development/` | `développement web sur mesure` | `Développement Web Sur Mesure Maroc \| Code Propriétaire` (54c) | `Ingénierie web sur mesure au Maroc : architectures performantes, zéro CMS lock-in, code propriétaire et conformité CNDP. Consultez nos experts.` (143c) | `développement web sur mesure au maroc`, `site internet sur mesure maroc`, `application web sur mesure maroc`, `code propriétaire maroc` | Exclude off-the-shelf WordPress themes, simple store builders, and mobile-only app stores. |
| **WEB-003** | `/web-development/ecommerce/` | `création site e-commerce Maroc` | `Création Site E-Commerce Maroc \| Paiement CMI & Ventes` (54c) | `Conception de boutiques e-commerce à forte conversion au Maroc : passerelle CMI, paiement carte bancaire, vitesse sub-seconde et SEO de fiches produits.` (151c) | `créer un site e-commerce au maroc`, `site e-commerce maroc paiement cmi`, `boutique en ligne maroc`, `agence e-commerce maroc` | Exclude non-transactional showcase sites, generic SaaS web apps, and CMS maintenance retainers. |
| **WEB-004** | `/web-development/web-applications/` | `développement application web React` | `Application Web React & SaaS Maroc \| Ingénierie Full-Stack` (58c) | `Développement d’applications web React, Next.js et TypeScript au Maroc. Plateformes SaaS, portails clients B2B et interfaces ultra-rapides et sécurisées.` (152c) | `agence react maroc`, `créer application react maroc`, `développement saas maroc`, `portail web b2b maroc` | Exclude simple marketing showcase sites, WooCommerce shops, and native iOS/Android codebases. |
| **WEB-005** | `/web-development/mobile-apps/` | `développement application mobile` | `Développement Application Mobile Maroc \| iOS & Android` (54c) | `Conception et développement d'applications mobiles iOS & Android au Maroc (React Native, Flutter). Expérience fluide, API robuste et publication stores.` (152c) | `créer une application mobile maroc`, `développement application mobile maroc`, `application react native maroc`, `application flutter maroc` | Exclude desktop browser web portals, brochure websites, and simple CMS themes. |
| **WEB-006** | `/web-development/wordpress/` | `développement WordPress sur mesure` | `Développement WordPress Sur Mesure \| Thèmes & ACF Maroc` (55c) | `Expertise WordPress sur mesure au Maroc : zéro constructeur lourd, thèmes légers Gutenberg/ACF, sécurité renforcée et vitesse sub-seconde garantie.` (146c) | `site wordpress sur mesure maroc`, `thème wordpress sur mesure`, `développeur wordpress maroc`, `expert wordpress maroc` | Exclude bespoke React/Next.js SPA/SaaS platforms and non-WordPress e-commerce systems. |
| **WEB-007** | `/web-development/ux-ui-design/` | `conception UX UI design` | `Conception UX UI Design Maroc \| Figma & Conversion Web` (53c) | `Design UX/UI stratégique au Maroc : wireframes interactifs, prototypes Figma, design systems scalables et optimisation du taux de conversion (CRO).` (146c) | `agence ux ui maroc`, `design figma maroc`, `prototype interactif maroc`, `ergonomie web maroc` | Exclude backend server devops, database queries, and ongoing code-level maintenance retainers. |
| **WEB-008** | `/web-development/maintenance-performance/` | `maintenance site web et performance` | `Maintenance Site Web & Performance \| Support 24/7 Maroc` (55c) | `Contrats de maintenance web au Maroc : infogérance, mises à jour critiques, monitoring 24/7, optimisation Core Web Vitals et conformité CNDP continue.` (150c) | `infogérance site web maroc`, `support technique site web maroc`, `optimisation vitesse site web`, `sécurité site internet maroc` | Exclude new greenfield website builds, total brand overhauls, and standalone UI wireframes. |
| **WEB-009** | `/web-development/website-redesign/` | `refonte de site web SEO` | `Refonte Site Web SEO Maroc \| Modernisation & Trafic Garanti` (59c) | `Refonte de site internet au Maroc avec maintien strict du SEO : plan de redirection 301, modernisation graphique, vitesse accrue et zéro perte de trafic.` (154c) | `refonte site internet maroc`, `migration seo site web`, `modernisation site web maroc`, `plan redirection 301 refonte` | Exclude brand-new blank domain creations or ongoing maintenance retainers on unchanged sites. |
| **WEB-010** | `/web-development/pricing/` | `tarif création site web Maroc` | `Tarif Création Site Web Maroc 2026 \| Prix Réels & Devis` (55c) | `Guide transparent des tarifs de création de site web au Maroc en 2026 : site vitrine, e-commerce, application sur-mesure. Devis clair sous 24h.` (143c) | `prix site web maroc`, `combien coute un site web maroc`, `devis site internet maroc`, `cout creation site maroc` | Exclude general SEO retainer pricing (owned by `/pricing/`) or non-web hosting consulting. |

---

### 2.2 English Cluster (`WEB-001-EN` to `WEB-010-EN`)

| Code | URL Path | Primary Keyword (Sole Owner) | Title Tag (50–60 chars) | Meta Description (120–155 chars) | Exclusive Secondary Keywords | Negative Scope (Forbidden Targets) |
|---|---|---|---|---|---|---|
| **WEB-001-EN** | `/en/web-development/` | `custom web development services` | `Custom Web Development Services \| Fast & Scalable Sites` (55c) | `Engineering high-performance custom websites, web applications and digital platforms for international enterprises. Sub-second speed and native SEO.` (149c) | `bespoke web development company`, `senior web development services`, `full stack web development`, `enterprise web architecture` | Do not compete with specific CMS WordPress silos, standalone mobile apps, or pricing-only pages. |
| **WEB-002-EN** | `/en/web-development/custom-development/` | `bespoke web software development` | `Bespoke Web Software Development \| Tailored Engineering` (56c) | `Bespoke web software development for scaling startups and enterprises. Clean TypeScript, decoupled APIs, zero vendor lock-in, and full code ownership.` (150c) | `custom software engineering`, `bespoke web application development`, `tailored enterprise web development`, `proprietary codebase development` | Exclude low-code WordPress CMS builds, simple storefronts, and off-the-shelf theme tweaking. |
| **WEB-003-EN** | `/en/web-development/ecommerce/` | `ecommerce website development` | `Ecommerce Website Development \| Fast & High Conversion` (54c) | `Custom ecommerce website development engineered for high sales conversion: instant page loads, international payment gateways, and friction-free checkout.` (154c) | `custom ecommerce platform`, `bespoke online store development`, `enterprise ecommerce engineering`, `high conversion storefront` | Exclude non-transactional marketing websites, internal SaaS tools, and CMS maintenance. |
| **WEB-004-EN** | `/en/web-development/web-applications/` | `React web application development` | `React Web Application Development \| Modern SaaS Portals` (55c) | `React and Next.js web application development: responsive dashboards, SaaS client portals, real-time interfaces, and resilient TypeScript backends.` (147c) | `custom react web application`, `saas platform development`, `next js web application`, `b2b portal development` | Exclude simple static blogs, WooCommerce shops, and native iOS/Android codebases. |
| **WEB-005-EN** | `/en/web-development/mobile-apps/` | `mobile app development services` | `Mobile App Development Services \| iOS & Android Apps` (52c) | `End-to-end mobile app development services (React Native & Flutter). Native feel, offline-first sync, robust backend integrations, and App Store readiness.` (154c) | `react native app development`, `flutter mobile development`, `cross platform mobile development`, `ios and android development` | Exclude desktop-only browser apps, WordPress plugins, and standard website redesigns. |
| **WEB-006-EN** | `/en/web-development/wordpress/` | `custom WordPress development` | `Custom WordPress Development \| Headless & Lightweight` (54c) | `Custom WordPress development with zero bloated builders: bespoke Gutenberg blocks, ACF architecture, headless APIs, strong security, and top PageSpeed.` (153c) | `bespoke wordpress theme development`, `headless wordpress engineering`, `acf custom block development`, `wordpress speed optimization` | Exclude proprietary non-CMS platforms (React/Next SPA) and mobile app development. |
| **WEB-007-EN** | `/en/web-development/ux-ui-design/` | `UX UI design services` | `UX UI Design Services \| High-Conversion Product Design` (53c) | `User-centric UX UI design services: deep user journey research, Figma interactive design systems, responsive wireframes, and measurable conversion lift.` (151c) | `product design services`, `figma design system development`, `conversion rate ux optimization`, `interactive prototype design` | Exclude server devops, database queries, and code-level maintenance retainers. |
| **WEB-008-EN** | `/en/web-development/maintenance-performance/` | `website maintenance and optimization` | `Website Maintenance & Optimization \| 24/7 SLA Support` (54c) | `Proactive website maintenance and optimization: 24/7 uptime monitoring, security patching, Core Web Vitals speed tuning, and SLA-backed support.` (145c) | `website maintenance retainer`, `core web vitals optimization`, `web application support services`, `proactive website security updates` | Exclude new greenfield website builds, total brand overhauls, and standalone UI wireframes. |
| **WEB-009-EN** | `/en/web-development/website-redesign/` | `SEO website redesign services` | `SEO Website Redesign Services \| Zero Ranking Loss Plan` (54c) | `Strategic SEO website redesign services: modern full-stack UI overhaul, 301 redirect architecture, and seamless migration with zero organic traffic loss.` (153c) | `website migration and redesign`, `seo safe website overhaul`, `legacy website modernization`, `301 redirect website redesign` | Exclude new blank-domain launches or maintenance retainers on existing unchanged designs. |
| **WEB-010-EN** | `/en/web-development/pricing/` | `web development cost estimate` | `Web Development Cost Estimate \| Transparent Rates 2026` (55c) | `Web development cost estimate & transparent pricing guide: showcase websites, custom web apps, and ecommerce. Transparent written quotes in 24 hours.` (149c) | `website development pricing guide`, `custom web development rates`, `web app development cost`, `transparent web development quote` | Exclude general SEO retainer pricing (owned by `/en/pricing/`) or standalone server hosting. |

---

## 3. Header Navigation & Information Architecture

### 3.1 Header Services Navigation Plan
The global header will feature an intuitive, high-converting desktop mega-dropdown and clean mobile accordion:
1. **Dropdown Label:** `Développement Web` (FR) / `Web Development` (EN).
2. **Top Row (Primary Pillars):**
   - **Création Site Vitrine & Sur Mesure** -> `/web-development/custom-development/`
   - **Boutiques E-Commerce CMI** -> `/web-development/ecommerce/`
   - **Applications Web & Portails React** -> `/web-development/web-applications/`
   - **Applications Mobiles iOS & Android** -> `/web-development/mobile-apps/`
3. **Bottom Row (Specialized Solutions & Pricing):**
   - **Développement WordPress Pro** -> `/web-development/wordpress/`
   - **Conception UX/UI & Figma** -> `/web-development/ux-ui-design/`
   - **Maintenance & Vitesse Web** -> `/web-development/maintenance-performance/`
   - **Refonte de Site SEO** -> `/web-development/website-redesign/`
   - **Tarifs & Forfaits Ingénierie** -> `/web-development/pricing/`
4. **Hub Link:** Distinct bottom anchor *"Voir tous les services d'ingénierie web"* -> `/web-development/`.

---

## 4. Internal Linking Graph & Sibling Mesh Architecture

To comply with Layer 04 Silo Purity Rules, linking follows this strict mathematical routing graph:

```
[Mother Hub: /web-development/]
      │ (Links to all 9 child silos in Section 4 & Footer)
      ├──► /custom-development/  ──(crosslinks)──► /web-applications/ + /pricing/
      ├──► /ecommerce/           ──(crosslinks)──► /ux-ui-design/ + /pricing/
      ├──► /web-applications/    ──(crosslinks)──► /custom-development/ + /maintenance-performance/
      ├──► /mobile-apps/         ──(crosslinks)──► /web-applications/ + /ux-ui-design/
      ├──► /wordpress/           ──(crosslinks)──► /ecommerce/ + /maintenance-performance/
      ├──► /ux-ui-design/        ──(crosslinks)──► /custom-development/ + /web-applications/
      ├──► /maintenance-performance/ ──(crosslinks)──► /website-redesign/ + /pricing/
      ├──► /website-redesign/    ──(crosslinks)──► /maintenance-performance/ + /pricing/
      └──► /pricing/             ──(crosslinks)──► /custom-development/ + /ecommerce/
```

### Inlink Safeguards:
- Every child silo receives **>= 21 inlinks**:
  - 1 inlink from Header Navigation Dropdown.
  - 1 inlink from Mother Page Body (Pillars Grid).
  - 2 contextual inlinks from sibling silos.
  - 1 inlink from Breadcrumb hierarchies of child articles.
  - 16 inlinks from pre-rendered static footer link matrix.
- Every child silo provides a prominent return path to the mother hub via `<nav aria-label="Breadcrumb">` and within Section 1 subtext.

---

## 5. Supporting Silo Content & Editorial Engine (54 Topics)

For each of the 9 child silos, 3 high-intent informational and technical articles will be registered to feed topical authority into the mother pages:

| Silo | French Supporting Article Topics (FR) | English Supporting Article Topics (EN) |
|---|---|---|
| **Custom Dev** | 1. Architecture monolithique vs découplée pour entreprises au Maroc<br>2. Pourquoi le code propriétaire surpasse les CMS en B2B<br>3. Guide technique de conformité CNDP Loi 09-08 pour applications web | 1. Monolithic vs Decoupled Web Architecture: Decision Framework<br>2. Why Bespoke Web Software Delivers Higher 5-Year Compound ROI<br>3. Zero-Dependency TypeScript Architecture: Engineering for Longevity |
| **E-Commerce** | 1. Intégration passerelle CMI au Maroc : homologation et sécurité<br>2. WooCommerce vs Shopify vs Sur-Mesure : comparatif 2026<br>3. Optimisation du checkout e-commerce sur mobile au Maroc | 1. Multi-Currency Payment Gateway Integration: Architecture Guide<br>2. Headless Commerce with Shopify vs Custom React Benchmark<br>3. Reducing Cart Abandonment in International D2C Checkout Funnels |
| **Web Apps** | 1. Créer une application React avec Vite et Next.js au Maroc<br>2. Architecture d'un portail client B2B sécurisé avec Fastify & Postgres<br>3. Gestion du cache temps réel : React Query et Redis en production | 1. Scaling React & Next.js SaaS: Server Components vs Client State<br>2. B2B Client Portal Security: Role-Based Access Control Architecture<br>3. Optimizing High-Volume PostgreSQL Queries with Redis Layers |
| **Mobile Apps** | 1. React Native vs Flutter : quel framework pour le marché marocain ?<br>2. Publication Google Play et App Store pour entreprises au Maroc<br>3. Architecture API REST et WebSocket pour synchronisation temps réel | 1. React Native vs Flutter: Native Bridges & Maintenance Costs<br>2. Offline-First Mobile Architecture: SQLite Local Sync with Cloud<br>3. App Store Optimization & CI/CD Fastlane Deployment Pipelines |
| **WordPress** | 1. Développement de blocs Gutenberg sur-mesure avec React et ACF<br>2. Sécuriser WordPress en production sans extensions superflues<br>3. Atteindre 95+ PageSpeed sur WordPress en éliminant Elementor | 1. Custom Gutenberg Block Development with React & ACF Pro<br>2. Hardening WordPress Security: Server-Level Configurations<br>3. Achieving Sub-500ms TTFB on WordPress: Caching & Object Cache |
| **UX/UI Design** | 1. Construire un Design System scalable sur Figma pour développeurs<br>2. Accessibilité web WCAG 2.2 AA : checklist opérationnelle UX/UI<br>3. Wireframing et tests utilisateurs : valider avant de coder | 1. Building Scalable Design Systems in Figma with Code-Synced Tokens<br>2. WCAG 2.2 AA Compliance Audit: Contrast, Focus & Touch Targets<br>3. User Journey Mapping Frameworks for High B2B Conversion |
| **Maintenance** | 1. Audit Core Web Vitals : corriger le LCP et INP au Maroc<br>2. Plan de reprise d'activité (PRA) et sauvegardes cloud automatisées<br>3. Maintenance préventive vs corrective : pourquoi un contrat SLA protège vos revenus | 1. Deep Core Web Vitals Diagnostic: Solving LCP & INP at Scale<br>2. Automated Disaster Recovery & Database Snapshot Strategies<br>3. Defining Engineering SLAs: Response Times & Uptime Guarantees |
| **Redesign** | 1. Migration SEO de site web : méthodologie pour 0 perte de trafic<br>2. Plan de redirection 301 et cartographie d'URL lors d'une refonte<br>3. Refonte graphique et modernisation technique sans friction SEO | 1. SEO Website Migration Playbook: Retaining 100% Organic Rankings<br>2. 301 Redirect Mapping Matrix: Legacy URL Crawling & Regex<br>3. Technical Re-Platforming: Migrating from Legacy CMS to TypeScript |
| **Pricing** | 1. Combien coûte un site web au Maroc en 2026 ? Décryptage des devis<br>2. Site vitrine, e-commerce ou sur-mesure : budget et coûts cachés<br>3. Forfait fixe vs régie dédiée : quel modèle financier pour un projet web ? | 1. How Much Does Custom Web Development Cost in 2026?<br>2. Fixed-Price vs Dedicated Sprint Retainers: Cost-Benefit for CTOs<br>3. Hidden Costs in Web Development: Hosting, Licenses & Compliance |

---

## 6. Phased Implementation Roadmap (5 Batches)

```
┌────────────────────────────────────────────────────────────────────────┐
│ BATCH 1: SEO Registry & Inventory Synchronization                      │
│ - Add 18 new pages to inventory.json and website-inventory.xlsx        │
│ - Validate Title (50-60), Meta (120-155), H1s, Canonical & Hreflangs   │
├────────────────────────────────────────────────────────────────────────┤
│ BATCH 2: Routing, Prerendering & Schema Infrastructure                 │
│ - Register routes in routeParser.ts, routeMeta.ts, routeSchemas.ts     │
│ - Configure seoPlugin.ts for static HTML prerender with #root hero SSG │
│ - Configure Nginx 301 redirects for rogue /fr/ paths                   │
├────────────────────────────────────────────────────────────────────────┤
│ BATCH 3: Core Silos Implementation (WEB-002, 003, 004, 005 FR & EN)    │
│ - Build Custom Dev, E-Commerce, Web Apps, Mobile Apps pages using      │
│   canonical DevMotherPageTemplate.tsx                                  │
│ - 0px mobile overflow, micro-typography, #99d868 buttons, no emojis    │
├────────────────────────────────────────────────────────────────────────┤
│ BATCH 4: Specialized Silos (WEB-006, 007, 008, 009 FR & EN)            │
│ - Build WordPress, UX/UI Design, Maintenance, Website Redesign pages   │
│ - Sibling cross-linking and Schema.org FAQPage / Service validation    │
├────────────────────────────────────────────────────────────────────────┤
│ BATCH 5: Pricing Hub (WEB-010 / 010-EN), Header Nav & Final E2E Audit  │
│ - Build dedicated Web Dev Pricing pages with multi-currency engine     │
│ - Upgrade global Header services dropdown navigation                   │
│ - Run Playwright E2E suite across 360px, 390px, 1280px viewports       │
│ - Update documentation and validate WEE ecosystem (0 errors, 0 warns)  │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 7. Acceptance Criteria

1. All 20 URLs strictly follow trailing slash standard (`/web-development/[silo]/` and `/en/web-development/[silo]/`).
2. Self-referential canonicals match 100%; bidirectional `fr`, `en`, and `x-default` hreflang tags rendered on all pages.
3. Every `<title>` strictly between 50 and 60 characters; every meta description strictly between 120 and 155 characters.
4. Single H1 on each page containing the primary keyword with exact match.
5. All 20 primary keywords and 80 secondary keywords are unique with zero cannibalization.
6. All pages built from `src/templates/DevMotherPageTemplate.tsx` enforce the 6 strict invariants: alternating 2-color background cadence, `#99d868` primary button, micro-typography indicators, SVG underline, pricing anchor in Section 8, zero emojis.
7. Playwright E2E tests confirm 0px horizontal overflow across mobile (360px, 390px) and desktop (1280px).
8. `validate_docs.py` passes with 0 errors and 0 warnings.
