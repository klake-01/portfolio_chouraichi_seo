# Plan: Fix SEO Silos H1 Gradient, SVG Underlines, Hero CTA Price Eradication, and Multi-Section Animations
Date: 2026-11-17 · Status: IMPLEMENTED & VERIFIED · Playbook: new · Mode: task

---

## 1. Executive Summary & Problem Analysis

Following the rollout of Version 2.11, deep visual review against the authoritative benchmark ([`SeoStrategyPage.tsx` / `http://localhost:3000/seo/`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/SeoStrategyPage.tsx)) identified critical visual and animation regressions across four specific silo pages:
- [`/seo/recherche-mots-cles-contenu/`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/KeywordResearchPage.tsx) (`KeywordResearchPage.tsx`)
- [`/seo/seo-ecommerce/`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/EcommerceSeoPage.tsx) (`EcommerceSeoPage.tsx`)
- [`/seo/geo-recherche-ia/`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/GeoAiSearchPage.tsx) (`GeoAiSearchPage.tsx`)
- [`/seo/seo-international/`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/InternationalSeoPage.tsx) (`InternationalSeoPage.tsx`)

### The 5 Identified Discrepancies:
1. **Hero H1 Typography Mismatch**:
   - *Current issue*: Using outdated `underline decoration-[#92CC64] decoration-wavy decoration-2` without the brand text gradient.
   - *Required fix*: Mirror the exact benchmark from `http://localhost:3000/seo/`: dual-accent styling featuring:
     a) Emerald linear text gradient (`bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black`)
     b) Luxury hand-drawn SVG curved underline (`viewBox="0 0 260 14"`, `stroke="#92CC64"`, `strokeWidth="3.6"`) with `relative inline-block sm:whitespace-nowrap`.
2. **Hero Secondary CTA Button Price Contamination**:
   - *Current issue*: Buttons display pricing text like `(dès 1 500 DH)` or `(from $150)`.
   - *Required fix*: Eradicate all price numbers, currency codes, and amounts from hero CTA buttons across the entire SEO Silo. Enforce clean, high-conversion action copy (e.g., `Consulter les tarifs et forfaits` / `Explore Pricing & Packages`).
3. **Section 1 Below Hero (Proof Statistics)**:
   - *Current issue*: Cards lack reactive `statsVisible` staggered entrance classes (`opacity-0 translate-y-4` -> `opacity-100 translate-y-0`) and `transitionDelay`.
   - *Required fix*: Connect `statsVisible` to each stat card with staggered delay (`i * 80ms`) and hover micro-spring lifts (`hover:-translate-y-1.5`).
4. **Section 2, 3 & 4 Below Hero (Bottlenecks, Deliverable Pillars & Methodology)**:
   - *Current issue*: Cards in Section 2 (Bottlenecks), Section 3 (Four Core Pillars / Deliverables), and Section 4 (Obsidian Methodology Stepper) lack orchestrated entrance transitions.
   - *Required fix*: Connect `bottlenecksVisible`, `deliverablesVisible`, and `methodologyVisible` with choreographed `idx * 60ms–90ms` staggered delays and GPU-composited CSS transitions.
5. **Internal Linking Section (Strategic Sibling Services)**:
   - *Current issue*: Wrong ref attached (`ref={faqRef}` instead of `ref={siblingsRef}`) and cards lack `siblingsVisible` transitions, top green highlight bar, and hover micro-animations.
   - *Required fix*: Bind `ref={siblingsRef}`, wire `siblingsVisible`, add top highlight border (`h-1 bg-transparent group-hover:bg-[#92CC64]`), and elevate cards into luxury rounded-3xl bento items with directional `ArrowRight` hover transitions.

---

## 2. Invariants & Guardrails

| Invariant | Strict Specification |
| :--- | :--- |
| **Benchmark Fidelity** | All typography, gradient formulas, and SVG paths must strictly mirror [`SeoStrategyPage.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/SeoStrategyPage.tsx). |
| **No Prices in Hero Buttons** | Strictly zero numbers, currency symbols (`$`, `€`, `DH`), or price ranges inside the Hero secondary button. |
| **Motion Framework** | 100% native CSS GPU-composited transitions powered by `useScrollReveal` with zero external heavy animation libraries. Respects `prefers-reduced-motion`. |
| **0px Mobile Overflow** | Guaranteed 0px horizontal overflow across all 6 resolutions: 320px, 360px, 390px, 412px, 768px, 1280px. |
| **Icon Standards** | Strictly zero diagonal URL icons (`ArrowUpRight`) inside buttons. Only directional horizontal `ArrowRight` icons. |
| **Zero Emojis** | Strictly zero emojis sitewide. |

---

## 3. Detailed File Modification Matrix

### 3.1 [`src/pages/KeywordResearchPage.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/KeywordResearchPage.tsx)
1. **H1 Typography**:
   - FR: `Structurez vos contenus autour des <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">intentions réelles</span> de vos <span className="relative inline-block sm:whitespace-nowrap"><span className="relative z-10 text-[#171916]">futurs clients</span><svg .../></span>.`
   - EN: `Align your content strategy with the <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">real buying journeys</span> of your <span className="relative inline-block sm:whitespace-nowrap"><span className="relative z-10 text-[#171916]">target customers</span><svg .../></span>.`
2. **Hero Secondary CTA**:
   - Replace `{isEn ? 'Keyword Research Pricing (From 1 500 DH)' : 'Tarifs Recherche de Mots-Clés (dès 1 500 DH)'}` with `{isEn ? 'Explore Pricing & Packages' : 'Consulter les tarifs et forfaits'}`.
3. **Section 1 (Stats)**:
   - Destructure `isVisible: statsVisible`. Apply `statsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'` with `style={{ transitionDelay: `${i * 80}ms` }}`.
4. **Section 2 (Bottlenecks)**:
   - Destructure `isVisible: bottlenecksVisible`. Apply `bottlenecksVisible` on header and cards with `idx * 80ms`.
5. **Section 3 (Four Core Pillars)**:
   - Destructure `isVisible: deliverablesVisible`. Apply `deliverablesVisible` on cards with `i * 80ms` and `hover:-translate-y-1.5`.
6. **Section 4 (Obsidian 4-Phase Stepper)**:
   - Destructure `isVisible: methodologyVisible`. Apply `methodologyVisible` on the 4 obsidian phase cards with `idx * 90ms`.
7. **Internal Linking (Sibling Links Section)**:
   - Change `<section ref={faqRef} ...>` to `<section ref={siblingsRef} ...>`.
   - Destructure `isVisible: siblingsVisible`. Add `siblingsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'` with `style={{ transitionDelay: `${idx * 100}ms` }}`.
   - Add top highlight line `<div className="absolute top-0 left-0 right-0 h-1 bg-transparent group-hover:bg-[#92CC64] transition-colors duration-300" />`.

### 3.2 [`src/pages/EcommerceSeoPage.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/EcommerceSeoPage.tsx)
1. **H1 Typography**:
   - FR: `Multipliez les ventes de votre <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">boutique en ligne</span> avec une stratégie SEO <span className="relative inline-block sm:whitespace-nowrap"><span className="relative z-10 text-[#171916]">e-commerce éprouvée</span><svg .../></span>.`
   - EN: `Transform organic search traffic into <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">recurring revenue</span> for your <span className="relative inline-block sm:whitespace-nowrap"><span className="relative z-10 text-[#171916]">online store</span><svg .../></span>.`
2. **Hero Secondary CTA**:
   - Replace `{isEn ? 'Ecommerce SEO Pricing (From 1 500 DH)' : 'Tarifs SEO E-commerce (dès 1 500 DH)'}` with `{isEn ? 'Explore E-Commerce Pricing' : 'Consulter les tarifs e-commerce'}`.
3. **Sections 1–4 & Sibling Links**: Apply the identical choreographed `useScrollReveal` animations and top highlight bars.

### 3.3 [`src/pages/GeoAiSearchPage.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/GeoAiSearchPage.tsx)
1. **H1 Typography**:
   - FR: `Positionnez votre marque au cœur des <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">réponses générées</span> par les <span className="relative inline-block sm:whitespace-nowrap"><span className="relative z-10 text-[#171916]">intelligences artificielles</span><svg .../></span>.`
   - EN: `Position your enterprise at the center of <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">AI-generated answers</span> and <span className="relative inline-block sm:whitespace-nowrap"><span className="relative z-10 text-[#171916]">generative search</span><svg .../></span>.`
2. **Hero Secondary CTA**:
   - Replace `{isEn ? 'AI Search Pricing (From 1 500 DH)' : 'Tarifs Référencement IA (dès 1 500 DH)'}` with `{isEn ? 'Explore AI Search Pricing' : 'Consulter les tarifs référencement IA'}`.
3. **Sections 1–4 & Sibling Links**: Apply the identical choreographed `useScrollReveal` animations and top highlight bars.

### 3.4 [`src/pages/InternationalSeoPage.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/InternationalSeoPage.tsx)
1. **H1 Typography**:
   - FR: `Conquérez de nouveaux marchés à l’international avec une <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">architecture SEO</span> multilingue <span className="relative inline-block sm:whitespace-nowrap"><span className="relative z-10 text-[#171916]">sans faille</span><svg .../></span>.`
   - EN: `Expand your brand across borders with an <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">airtight multilingual</span> search <span className="relative inline-block sm:whitespace-nowrap"><span className="relative z-10 text-[#171916]">architecture</span><svg .../></span>.`
2. **Hero Secondary CTA**:
   - Replace `{isEn ? 'International SEO Pricing (From 1 500 DH)' : 'Tarifs SEO International (dès 1 500 DH)'}` with `{isEn ? 'Explore Global Pricing' : 'Consulter les tarifs internationaux'}`.
3. **Sections 1–4 & Sibling Links**: Apply the identical choreographed `useScrollReveal` animations and top highlight bars.

### 3.5 Sitewide Hero CTA Price Eradication Across Remaining Silo Pages
- [`SeoStrategyPage.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/SeoStrategyPage.tsx): `{isEn ? 'Explore Pricing & Packages' : 'Consulter les tarifs et forfaits'}` (eradicate `(from $150)` / `(dès 1 500 DH)`).
- [`SeoAuditPage.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/SeoAuditPage.tsx): `{isEn ? 'Explore Audit Pricing' : 'Consulter les tarifs d’audit'}`.
- [`TechnicalSeoPage.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/TechnicalSeoPage.tsx): `{isEn ? 'Explore Technical Pricing' : 'Consulter les tarifs techniques'}`.
- [`LocalSeoPage.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/LocalSeoPage.tsx): `{isEn ? 'Explore Local SEO Pricing' : 'Consulter les tarifs SEO local'}`.
- [`SeoMoroccoPage.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/SeoMoroccoPage.tsx): Update `heroSecondaryCta` to `{isEn ? 'Explore Morocco Pricing' : 'Consulter les tarifs au Maroc'}`.

---

## 4. Verification & Testing Matrix

1. **Compilation & Type Safety**:
   - Run `npx tsc --noEmit` -> Must exit 0 with 0 errors.
   - Run `npm run build` -> Must bundle cleanly and generate all static routes.
2. **Hot Deployment**:
   - Deploy `dist/` to Docker `portfolio_frontend` container:
     `docker cp dist/. portfolio_frontend:/usr/share/nginx/html/ ; docker exec portfolio_frontend nginx -s reload`
3. **Automated Playwright Multi-Device & Regression Testing**:
   - Execute test suite across all 6 viewports (320px, 360px, 390px, 412px, 768px, 1280px):
     - Verify H1 gradient and SVG underline exist on all target pages.
     - Verify zero prices inside hero buttons across all 10 silo pages.
     - Verify `statsVisible`, `bottlenecksVisible`, `deliverablesVisible`, `methodologyVisible`, and `siblingsVisible` classes trigger properly on scroll.
     - Verify 0px horizontal overflow on all resolutions.
   - Run `audit_all_resolutions.cjs` across all 42 routes to ensure 100% 0px overflow pass.
4. **WEE Governance & Documentation Sync**:
   - Update `docs/history/CHANGELOG.md` to Version 2.12.
   - Run `validate_docs.py` -> 19/19 checks must pass with 0 errors and 0 warnings.
