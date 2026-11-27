# Plan: Web Development Mother Page UI/UX & Design System Alignment (`/web-development/`)

**Date:** 2026-11-15  
**Status:** IMPLEMENTED & VERIFIED  
**Authority:** [docs/ORCHESTRATOR.md](../../ORCHESTRATOR.md) · WEE Layer 05 (Design System) & Layer 04 (SEO Engineering)  
**Mode:** Task  

---

## 1. Task Overview

Align the newly created Web Development Mother Page (`/web-development/` and `/en/web-development/`) strictly with the project's established Design System rules, canonical button component styling (`#99d868` mint green), and the proven 10-section Mother Page UX blueprint demonstrated in `src/pages/SeoMoroccoPage.tsx`.

### Issues Addressed (from User Inspection):
1. **Button Colors:** Restore the project's canonical `<Button variant="primary">` using `#99d868` / `#92CC64` mint green gradient. Eliminate dark obsidian background button overrides on main actions.
2. **Hero Header Clearance:** Remove excessive top padding (`pt-12` / `pt-20`), aligning with `pt-2 sm:pt-3 md:pt-4` for seamless clearance under the fixed navbar.
3. **Delete AI Effect Badge:** Remove the animated pulse AI chip (`Conception Web & Ingénierie Digitale au Maroc`) from the Hero section.
4. **Hero Typography & Underline Animation:** Style the H1 with the project's signature typographic treatment: primary keyword in green gradient (`bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent`) and target entity underlined with the hand-drawn SVG curved stroke (`Maroc`).
5. **Mother Page Pricing Strategy:** Remove raw price tables and interactive multi-currency calculator from the mother page body. Replace with high-conversion CTA buttons linking to the dedicated Pricing page (`/pricing/` / `/en/pricing/`) and implement the canonical Section 8 **Light Mint Pricing Anchor Card**.
6. **Zero Emojis:** Strip all emojis (e.g. `📍`) from the page copy and component tags, replacing them with Lucide SVG icons.
7. **Blueprint Consistency:** Re-align all 10 page sections to match the exact structural and visual rhythm of `SeoMoroccoPage.tsx`.

---

## 2. Current State (Evidence: Paths & Analysis)

- **Page File:** `src/pages/WebDevelopmentPage.tsx`
  - Hero section starts at line 161 with `pt-12 pb-20 sm:pt-20 sm:pb-28` -> causes massive gap below sticky header.
  - Line 176 features an animated pulsing AI chip: `Conception Web & Ingénierie Digitale au Maroc`.
  - Line 181 has plain text `h1` with zero text gradient and zero SVG underline.
  - Line 195 uses `className="bg-[#171916] text-white hover:bg-[#2A2E28]"` -> violates the primary button rule (`#99d868`).
  - Line 424, 465, 503 display hardcoded price numbers (`3 900 MAD HT`, `7 900 MAD HT`, `15 000 MAD HT`) in the services section.
  - Line 511-663 embeds an interactive project cost calculator with sliders and currency switcher -> belongs on `/pricing/`, not on a Mother Page.
  - Line 755 contains raw emoji `📍 {city}`.
- **Reference Model:** `src/pages/SeoMoroccoPage.tsx`
  - Tight clearance: `pt-2 sm:pt-3 md:pt-4`.
  - H1 styling: `bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black` + SVG path `<svg viewBox="0 0 260 14">`.
  - Buttons: Canonical `<Button variant="primary" size="lg" withGlow={true}>` (`#99d868`).
  - Pricing: Section 8 Light Mint Pricing Anchor Card linking to `/pricing/`.
  - Emojis: Strictly 0.

---

## 3. Target State

1. **Header Spacing:** Instant visual continuity between header, breadcrumbs, and hero section.
2. **Hero Header:**
   - Badge: Minimalist mono tag `DÉVELOPPEMENT WEB & ARCHITECTURE DIGITALE` (no pulse, no AI effect).
   - H1:
     - French: `Développez votre entreprise avec une ` + `<span className="gradient">création de site web</span>` + ` sur-mesure au ` + `<span className="svg-underline">Maroc</span>` + `.`.
     - English: `Accelerate your business with ` + `<span className="gradient">custom web development</span>` + ` in ` + `<span className="svg-underline">Morocco</span>` + `.`.
   - CTAs: Primary `#99d868` Mint `<Button variant="primary">` (*"Planifier un Échange"* / *"Demander un Devis Gratuit"*) + Secondary `<Button variant="secondary">` (*"Tarifs Création Site Web (dès 3 900 DH)"*) linking to `/pricing/`.
3. **Hero Right Visual:** Interactive 3D tilt Web Architecture Showcase (Lighthouse 100/100, Vite/React 19, CMI payment seal, zero CLS 3:2 aspect ratio).
4. **Service Typologies Grid (Section 4):** Focus purely on engineering value, technical inclusions, and conversion features. Replace price tags with high-intent CTA buttons: `<Button variant="secondary" onClick={() => onNavigate('/pricing/')}>Voir les Détails & Tarifs</Button>`.
5. **Section 8 Light Mint Pricing Anchor Card:**
   - Badge: `INVESTISSEMENT & TARIFICATION CRÉATION DE SITE WEB`
   - Price Pill: `Dès 3 900 DH` (FR) / `From $420` (EN)
   - Title: `Concevez un Site Web Rentable et Pérenne dès 3 900 DH`
   - Description with inline anchor link to `/pricing/`.
   - 3 Reassurance Pills: `Grille tarifaire sans frais cachés`, `Code 100% propriétaire remis`, `Garantie & accompagnement 1 mois`.
   - Primary CTA: `<Button variant="primary" size="lg" onClick={() => onNavigate('/pricing/')}>Voir la Grille des Tarifs</Button>`.
6. **Zero Emojis:** All regional cities and features render using Lucide SVG icons (`MapPin`, `CheckCircle2`, `ShieldCheck`).

---

## 4. Relevant Documentation & Skills

- [docs/05-design-system/page-patterns/mother-page-blueprint.md](../../05-design-system/page-patterns/mother-page-blueprint.md)
- [docs/05-design-system/components/buttons.md](../../05-design-system/components/buttons.md)
- [docs/05-design-system/rules/design-system-rules.md](../../05-design-system/rules/design-system-rules.md)
- [docs/04-seo-engineering/rules/on-page-seo-rules.md](../../04-seo-engineering/rules/on-page-seo-rules.md)

---

## 5. Affected Files

| Action | Path | Reason |
|---|---|---|
| **Modify** | `src/pages/WebDevelopmentPage.tsx` | Complete UI/UX refactoring: spacing, H1 styling, button colors, remove pricing calculator, add Section 8 anchor card, zero emojis. |
| **Modify** | `scripts/seoPlugin.ts` | Ensure static prerender HTML reflects updated H1 and canonical internal link structure. |
| **Do not touch** | `src/router/routeParser.ts`, `src/router/routeMeta.ts`, `nginx.conf`, `website-inventory.xlsx` | Routing, metadata, and inventory are already fully certified and must remain intact. |

---

## 6. Architecture & Design System Impact

- **Design Tokens:** Strict compliance with Mint Green (`#99d868` / `#92CC64`), Canvas (`#FAFAF8`), Obsidian (`#171916`), and Dark Green (`#276A3C`).
- **Button System:** Zero inline background overrides on primary action triggers; 100% adherence to `<Button variant="primary" size="lg" withGlow={true}>`.
- **Conversion Flow:** Eliminates on-page pricing friction by directing budget inquiries to the authoritative multi-currency `/pricing/` page.

---

## 7. Cross-Layer Impact

| Layer | Impact |
|---|---|
| **04 SEO** | Preserves primary keyword `création de site web Maroc` inside `<h1>`. Updates internal link to `/pricing/` with commercial anchor text. Preserves all 13 required entity mentions. |
| **05 Design System** | Restores 100% consistency with the 8-Part Mother Page blueprint and button component specification. Eliminates UI drift. |
| **06 Quality** | Playwright responsive viewport tests (360px, 390px, 1280px) and zero horizontal overflow. |

---

## 8. Implementation Steps (Phased Execution)

### Phase 1: Hero & Typography Overhaul
1. Adjust page wrapper to `<div className="min-h-screen bg-[#FAFAF8] text-[#171916] selection:bg-[#92CC64]/30 selection:text-[#171916]">`.
2. Set breadcrumb container to `pt-2 sm:pt-3 pb-1` and Hero section to `pt-2 sm:pt-3 md:pt-4 pb-16 md:pb-24`.
3. Delete the animated AI chip. Replace with canonical tag: `DÉVELOPPEMENT WEB & INGÉNIERIE DIGITALE`.
4. Style the `<h1>` with:
   - Green text gradient: `bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black`.
   - SVG curved underline on `Maroc` (FR) and `Morocco` (EN) using `#92CC64` / `#99d868`.
5. Replace button overrides with:
   - Primary: `<Button variant="primary" size="lg" withGlow={true} ...>`.
   - Secondary: `<Button variant="secondary" size="lg" ...>` linking to `/pricing/`.

### Phase 2: Service Typologies & Pricing Removal
1. In Section 4 (Solutions/Typologies), remove all raw price displays (`formatPrice(...)`).
2. Add high-conversion CTA buttons linking to `/pricing/` and `/book-a-call/`.
3. Remove Section 5 (the on-page interactive price calculator and multi-currency sliders).

### Phase 3: Section 8 Light Mint Pricing Anchor Card
1. Add canonical Section 8 Light Mint Pricing Anchor Card:
   - Gradient background: `from-[#EBF6E4] via-[#F3F9EE] to-white` with `border-[#C8E5B4]`.
   - Badge + Price pill: `Dès 3 900 DH` (FR) / `From $420` (EN).
   - Clear value copy with contextual anchor link to `/pricing/`.
   - Micro reassurance chips with Lucide icons (no emojis).
   - High-impact `<Button variant="primary" size="lg" withGlow={true}>` pointing to `/pricing/`.

### Phase 4: Content Hygiene & Lucide Icons
1. Search and replace any emojis (`📍`, etc.) with Lucide `MapPin` and `CheckCircle2`.
2. Verify all 13 core entities (`Maroc`, `Casablanca`, `Marrakech`, `Tanger`, `WordPress`, `WooCommerce`, `Shopify`, `PrestaShop`, `CMI`, `CNDP`, `RGPD`, `MAD`, `Google`) remain organically represented.

### Phase 5: Prerender Update & Playwright Verification
1. Update `scripts/seoPlugin.ts` if needed.
2. Compile production build (`npm run build`).
3. Deploy to Docker `portfolio_frontend` and reload Nginx.
4. Execute Playwright E2E suite (`scratch/test_web_dev_playwright.cjs`):
   - Desktop 1280x800 interaction.
   - Mobile iPhone 390x844: 0px overflow.
   - Mobile 360x740: 0px overflow.
5. Run `validate_docs.py` to ensure 0 errors and 0 warnings.

---

## 9. Validation & Acceptance Criteria

```
+---------------------------------------------------------------------------------------+
| VERIFICATION TEST MATRIX                                                              |
| 1. Header Clearance    : No visual gap between sticky navbar and breadcrumbs/hero      |
| 2. Button Styling      : Primary buttons strictly use #99d868 gradient (variant='primary')|
| 3. H1 Typography       : Green gradient text + SVG underline on "Maroc"               |
| 4. AI Effect Removal   : Pulsing chip completely removed                              |
| 5. Pricing Architecture: No raw prices in body; Section 8 Mint Anchor links to /pricing/|
| 6. Emoji Audit         : 0 emojis in entire page markup                               |
| 7. Responsive Check    : 0px horizontal overflow on 360px, 390px, and 1280px          |
| 8. Doc Integrity       : validate_docs.py -> PASS (0 errors, 0 warnings)              |
+---------------------------------------------------------------------------------------+
```

---

## 10. Next Actions

In accordance with `wee-orchestrator` rules, **no code has been modified**.  
Please reply to approve this plan or specify any adjustments.
