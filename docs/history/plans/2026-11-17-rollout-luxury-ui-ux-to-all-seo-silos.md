# Plan: Rollout Luxury UI/UX Overhaul & Hero Badge Eradication Across All SEO Silos
Date: 2026-11-17 · Status: IMPLEMENTED & VERIFIED · Playbook: new · Mode: task

---

## 1. Task Overview

| Field | Content |
| :--- | :--- |
| **Objective** | Roll out the proven luxury UI/UX enhancements and architectural fixes established on the SEO Mother Hub ([`/seo/`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/SeoStrategyPage.tsx)) across **all 9 pages of the SEO Silo**:<br>1. **Hero Badge Eradication**: Permanently delete generic "AI slop" pulse badges from every single silo page.<br>2. **Responsive Trust Indicators**: Refactor rigid 3-column trust strips into mobile-first responsive grids (`grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4`) with emerald status indicators and left-accent borders.<br>3. **Motion Framework (`useScrollReveal`) Integration**: Connect GPU-composited scroll reveals across all sections in all 9 pages with staggered card entrances (`idx * 60ms`–`80ms`).<br>4. **Luxury Bento Overhaul**: Upgrade Proof Stats to tabular-numeral bento cards, refine Client Bottlenecks with commercial risk impact tags, polish the 6-part Deliverables bento grid, elevate the 4-phase obsidian methodology pipeline, and polish Sibling Service cards with top highlight bars and directional `ArrowRight` icons.<br>5. **Multi-Device Resolution Resilience**: Guarantee **0px horizontal overflow** across all 6 resolutions (320px, 360px, 390px, 412px, 768px, 1280px) on every silo page. |
| **Task Type** | Full Silo UI/UX Architecture, Visual Continuity, Motion Framework Rollout & Multi-Device Governance |
| **Expected Result** | Complete visual and tactile parity across the entire SEO cluster (10 pages / 20 routes in FR & EN); zero AI-slop badges; fluid scroll entrances; luxury bento micro-interactions; zero mobile overflow. |
| **Authority** | [docs/ORCHESTRATOR.md](../../ORCHESTRATOR.md) |
| **Frameworks** | [Impeccable.style](https://impeccable.style) + Universal Website Engineering Ecosystem (WEE) |
| **Layers Involved** | Layer 05 (Design System & UI/UX), Layer 06 (Performance & Quality), Layer 04 (SEO Engineering), Layer 02 (System Architecture) |

---

## 2. Inventory of Target SEO Silo Pages

| # | Component | Route (FR) | Route (EN) | Primary Keyword Focus |
| :--- | :--- | :--- | :--- | :--- |
| 1 | [`SeoStrategyPage.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/SeoStrategyPage.tsx) | `/seo/` | `/en/seo/` | Consultant SEO Maroc / SEO Strategy *(Already enhanced in v2.10)* |
| 2 | [`SeoAuditPage.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/SeoAuditPage.tsx) | `/seo/audit-seo/` | `/en/seo/seo-audit/` | Audit SEO Maroc / SEO Audit Services |
| 3 | [`TechnicalSeoPage.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/TechnicalSeoPage.tsx) | `/seo/referencement-technique/` | `/en/seo/technical-seo/` | SEO Technique / Technical SEO Consultant |
| 4 | [`LocalSeoPage.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/LocalSeoPage.tsx) | `/seo/referencement-local/` | `/en/seo/local-seo/` | Référencement Local / Local SEO & Google Maps |
| 5 | [`KeywordResearchPage.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/KeywordResearchPage.tsx) | `/seo/recherche-mots-cles-contenu/` | `/en/seo/keyword-research-content/` | Recherche de Mots-Clés / Keyword Strategy |
| 6 | [`EcommerceSeoPage.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/EcommerceSeoPage.tsx) | `/seo/seo-ecommerce/` | `/en/seo/ecommerce-seo/` | SEO E-Commerce / E-Commerce SEO Specialist |
| 7 | [`GeoAiSearchPage.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/GeoAiSearchPage.tsx) | `/seo/geo-recherche-ia/` | `/en/seo/geo-ai-search/` | GEO & Recherche IA / Generative Engine Optimization |
| 8 | [`SeoMoroccoPage.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/SeoMoroccoPage.tsx) | `/seo/seo-maroc/` | `/en/seo/seo-morocco/` | Expert SEO Maroc / Search Marketing Morocco |
| 9 | [`InternationalSeoPage.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/InternationalSeoPage.tsx) | `/seo/seo-international/` | `/en/seo/international-seo/` | SEO International / Multilingual Hreflang SEO |
| 10 | [`ConsultingPricingPage.tsx`](file:///c:/Users/HP/Documents/GitHub/portfolio_version_2/src/pages/ConsultingPricingPage.tsx) | `/seo/tarifs-consultant-seo/` | `/en/seo/consulting-pricing/` | Tarifs Consultant SEO / Consulting Retainers *(Redirected/Anchor)* |

---

## 3. Standardized Enhancement Blueprint for Each Silo Page

### 3.1 Hero Section: Executive Commanding Authority
- **Permanent Badge Eradication**:
  - Remove `badge:` property and the pulse badge markup:
    `<div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full ...">...</div>`
  - H1 headline directly follows the clean breadcrumb bar with tight top clearance.
- **Responsive Trust Indicators**:
  - Replace rigid `grid-cols-3` with responsive fluid grid:
    `grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 border-t border-[#E8EAE5] w-full text-left`
  - Add green status indicators (`bg-[#276A3C]`) and left accent borders on mobile (`border-l-2 sm:border-l-0 border-[#92CC64]` / `border-[#276A3C]`), completely eliminating horizontal text crushing on 320px–390px screens.
- **Conversion Button Actions**:
  - Primary button: Mint glow with horizontal directional `ArrowRight` hover animation.
  - Secondary button: Luxury obsidian hover border with micro-spring lift (`hover:-translate-y-0.5`).

### 3.2 Motion Framework Integration (`useScrollReveal`)
- Import `useScrollReveal` from `../hooks/useScrollReveal`.
- Declare dedicated observer refs for all major page sections:
  `statsRef`, `bottlenecksRef`, `deliverablesRef`, `methodologyRef`, `pricingAnchorRef`, `siblingsRef`, `faqRef`, `ctaRef`.
- Apply GPU-composited CSS transition classes:
  `transition-all duration-700 ease-out`
  `className={... isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`
  with staggered card delays (`idx * 75ms`).
- Strict `prefers-reduced-motion` automatic bypass.

### 3.3 Proof Stats Grid (Section 3)
- Refactor stat cards into luxury bento surfaces:
  - `tabular-nums` formatting on all display figures.
  - Neutral status pills (`bg-[#F1F2EE] border border-[#E8EAE5] text-[#525650]`) with vibrant green dot.
  - Tactile hover elevation: `-translate-y-1.5`, border illumination (`hover:border-[#92CC64]`), and soft diffuse shadow (`shadow-[0_16px_36px_rgba(23,25,22,0.06)]`).

### 3.4 Diagnostic des Blocages / Client Bottlenecks (Section 4)
- High-contrast Problem Matrix:
  - Clean white bento cards on subtle dot grid background.
  - Mono numbering badges `01` to `04` in brand green (`bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C]`).
  - Distinctive commercial risk impact tag on card bottom (`bg-[#FFF5F5] border-t border-[#FEE2E2] text-[#991B1B]` or dark obsidian tag).

### 3.5 Périmètre d’Intervention et Livrables Concrets (Section 5)
- 6-part Engineering Scope Bento:
  - 3-column bento on desktop, clean single-column stack on mobile.
  - Interactive icon container shifting to brand green on hover (`group-hover:bg-[#EBF6E4] group-hover:text-[#276A3C]`).
  - Verified checkmark bullets (`CheckCircle2` in `#7DB950`).

### 3.6 Four-Phase Methodology (Section 6)
- Obsidian Pipeline Architecture (`#171B19`):
  - Ambient emerald nebula flare and subtle dotted matrix overlay (`opacity-[0.08]`).
  - Step badges: `Phase 01` with `#92CC64` styling and fraction step indicator `01/04`.
  - Tactile card lifts on hover.

### 3.7 Pricing Transparency Contextual Anchor (Section 6b)
- Luxury anchor card linking to `/pricing/`:
  - Entry price pill: `Dès 1 500 DH` / `From $150 · 150 €`.
  - 3 reassurance pills with compact mobile wrapping.
  - Primary button linking directly to `/pricing/` (or `/en/pricing/`).

### 3.8 Strategic Sibling Services (Section 7)
- 4 interconnected cards linking to relevant sister services:
  - Top highlight bar (`group-hover:bg-[#92CC64]`), micro-spring lifts (`-translate-y-1.5`), and directional `ArrowRight` icons.

### 3.9 FAQ Accordion & Final CTA Island (Sections 8 & 9)
- Accessible FAQ accordion with smooth chevron rotation.
- Obsidian centerpiece CTA with animated pulsing aura, responsive button wrapping, and 3 reassurance guarantees.

---

## 4. Relevant Documentation & Standards

- **Design Tokens**: [`docs/05-design-system/DESIGN.md`](../../05-design-system/DESIGN.md) & [`docs/05-design-system/specifications/design-tokens.md`](../../05-design-system/specifications/design-tokens.md).
- **Motion Guidelines**: [`docs/05-design-system/specifications/motion-system.md`](../../05-design-system/specifications/motion-system.md) (60 FPS, GPU-composited, `prefers-reduced-motion` compliance).
- **Quality & Performance**: [`docs/06-performance-quality/specifications/performance-budgets.md`](../../06-performance-quality/specifications/performance-budgets.md) (Lighthouse $\ge 95$, zero layout shift).
- **Authority**: [`docs/DOCUMENTATION_AUTHORITY.md`](../../DOCUMENTATION_AUTHORITY.md) & [`docs/ORCHESTRATOR.md`](../../ORCHESTRATOR.md).

---

## 5. Affected Files

| Action | Path | Reason |
| :--- | :--- | :--- |
| **Modify** | `src/pages/SeoAuditPage.tsx` | Strip AI hero badge, integrate `useScrollReveal`, responsive trust strip, luxury bento cards. |
| **Modify** | `src/pages/TechnicalSeoPage.tsx` | Strip AI hero badge, integrate `useScrollReveal`, responsive trust strip, luxury bento cards. |
| **Modify** | `src/pages/LocalSeoPage.tsx` | Strip AI hero badge, integrate `useScrollReveal`, responsive trust strip, luxury bento cards. |
| **Modify** | `src/pages/KeywordResearchPage.tsx` | Strip AI hero badge, integrate `useScrollReveal`, responsive trust strip, luxury bento cards. |
| **Modify** | `src/pages/EcommerceSeoPage.tsx` | Strip AI hero badge, integrate `useScrollReveal`, responsive trust strip, luxury bento cards. |
| **Modify** | `src/pages/GeoAiSearchPage.tsx` | Strip AI hero badge, integrate `useScrollReveal`, responsive trust strip, luxury bento cards. |
| **Modify** | `src/pages/SeoMoroccoPage.tsx` | Strip AI hero badge, integrate `useScrollReveal`, responsive trust strip, luxury bento cards. |
| **Modify** | `src/pages/InternationalSeoPage.tsx` | Strip AI hero badge, integrate `useScrollReveal`, responsive trust strip, luxury bento cards. |
| **Modify** | `src/pages/ConsultingPricingPage.tsx` | Strip AI hero badge, integrate `useScrollReveal`, responsive trust strip, luxury bento cards. |
| **Modify** | `docs/history/CHANGELOG.md` | Record Version 2.11 updates. |
| **Create** | `scratch/test_all_seo_silos.cjs` | Automated Playwright regression test verifying all 10 SEO silo routes (FR & EN) across 6 resolutions. |

---

## 6. Implementation Sequence

1. **Phase 1 — Batch 1: Core SEO Silos (Audit, Technical, Local)**:
   - Update `SeoAuditPage.tsx`, `TechnicalSeoPage.tsx`, and `LocalSeoPage.tsx`.
   - Strip AI badges, wire `useScrollReveal`, update trust strips, and elevate bento sections.
2. **Phase 2 — Batch 2: Commercial & Semantic Silos (Keyword, Ecommerce, GEO/AI)**:
   - Update `KeywordResearchPage.tsx`, `EcommerceSeoPage.tsx`, and `GeoAiSearchPage.tsx`.
   - Apply matching hero, trust strip, bento, and motion upgrades.
3. **Phase 3 — Batch 3: Regional, International & Pricing Silos (Morocco, International, Pricing)**:
   - Update `SeoMoroccoPage.tsx`, `InternationalSeoPage.tsx`, and `ConsultingPricingPage.tsx`.
   - Apply matching hero, trust strip, bento, and motion upgrades.
4. **Phase 4 — Type Check, Build & Docker Deployment**:
   - Verify zero TypeScript errors with `npx tsc --noEmit`.
   - Build static production assets with `npm run build`.
   - Deploy to Docker container `portfolio_frontend` with `nginx -s reload`.
5. **Phase 5 — Full Automated Multi-Device Verification**:
   - Run `scratch/test_all_seo_silos.cjs` across all 6 resolutions (320px, 360px, 390px, 412px, 768px, 1280px) on all 20 SEO routes.
   - Run regression test `audit_all_resolutions.cjs` (all 42 routes).
6. **Phase 6 — Documentation Synchronization**:
   - Update `docs/history/CHANGELOG.md` with Version 2.11.
   - Run `validate_docs.py` to confirm 19/19 checks pass with 0 errors and 0 warnings.

---

## 7. Verification Commands & Acceptance Criteria

```bash
# 1. Type Check & Production Build
npx tsc --noEmit
npm run build

# 2. Automated Multi-Device Verification (320px to 1280px on all SEO silo routes)
node scratch/test_all_seo_silos.cjs
node scratch/audit_all_resolutions.cjs

# 3. WEE Documentation Ecosystem Validation
python "C:\Users\HP\.gemini\config\skills\wee-bootstrap\scripts\validate_docs.py" --docs docs
```

**Acceptance Criteria**:
- Generic AI hero badges are completely eliminated across all 10 SEO silo pages in both French and English.
- All 10 pages feature the responsive executive trust strip with zero horizontal crowding on mobile (320px–390px).
- `useScrollReveal` is active across every section with fluid GPU-composited entrances and full `prefers-reduced-motion` compliance.
- All cards (Stats, Bottlenecks, Deliverables, Methodology, Siblings) share the luxury bento styling and tactile hover physics.
- **0px horizontal overflow** across all 6 resolutions (320px, 360px, 390px, 412px, 768px, 1280px).
- Zero TypeScript errors, zero emojis, and zero diagonal URL icons inside buttons.

---

## 8. Risks, Open Decisions & Rollback

- **Silo Uniformity Risk**: Each silo has specialized icons and metrics; changes must preserve distinct page content while harmonizing layout and motion.
  - *Mitigation*: The upgrade blueprint specifically preserves all domain-specific data, icons, keywords, and copy while unifying the structural container, typography, and motion layer.
- **Rollback**: Clean revert via git checkout if needed.

---

Reply **approve**, **approve with changes: …**, or **plan only**.
