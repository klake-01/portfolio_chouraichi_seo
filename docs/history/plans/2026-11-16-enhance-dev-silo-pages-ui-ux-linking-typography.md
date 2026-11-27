# Plan: Enhance Dev Silo Pages (UI/UX, Animations, Sibling Linking, Typography & Pricing CTA)

**Status:** IMPLEMENTED  
**Authority:** [docs/ORCHESTRATOR.md](../../ORCHESTRATOR.md)  
**Layers Involved:** Layer 05 (Design System & UI/UX), Layer 04 (SEO Engineering), Layer 02 (System Architecture), Layer 06 (Performance & Quality)  
**Playbooks:** [`PB-DEV-001` (build-dev-landing-page.md)](../../playbooks/build-dev-landing-page.md)  
**Date:** 2026-11-16  

---

## 1. Task Overview & Objectives

Following the creation of the 10 Web Development Architecture Silos (FR & EN), this plan details the required enhancements to elevate the dev silo pages to the same standard of interactivity, design sophistication, and conversion potency as the senior SEO pages (`TechnicalSeoPage.tsx`, `SeoAuditPage.tsx`).

The key objectives are:
1. **Bring Pages to Life (Live Feel & Micro-Animations):** Inject ambient radial lighting, GPU-accelerated card micro-interactions (`hover:-translate-y-1.5`, `hover:shadow-[0_16px_40px_rgba(146,204,100,0.15)]`, top green border animation), pulsing live status indicators, and smooth FAQ disclosure.
2. **Strategic Cross-Silo Interlinking (Sibling Services):** Implement Section 7.5 in `DevMotherPageTemplate.tsx` providing 4 interconnected sibling service cards per page, with dedicated routing in both French and English, establishing a tight, crawlable thematic mesh.
3. **Typography Normalization (Strict 2–3 Fonts Max):**
   - **Headings & Display:** `font-display font-extrabold text-[#171916]` (`Plus Jakarta Sans`).
   - **Body Copy, Tables & Breadcrumbs:** `font-sans text-[#525650]` (`Inter`).
   - **Numbers, Metrics & Step Counters:** `font-display font-extrabold tabular-nums` or `font-mono-numbers` (`Plus Jakarta Sans` / `JetBrains Mono`).
   - Eradicate ad-hoc font families, mismatched font-weights, and inconsistent letter-spacing.
4. **URL Icon Elimination on Interactive Buttons:**
   - Eradicate URL-indicator icons (`ArrowUpRight`, `ExternalLink`, `Globe`, etc.) from **all** buttons across hero and body sections in `DevMotherPageTemplate.tsx`, `WebDevelopmentPage.tsx`, and child pages.
   - Restrict button icons strictly to action arrows (`ArrowRight`) or functional icons (`Calculator`, `ShieldCheck`), or omit icons for clean secondary buttons.
5. **Pricing CTA Alignment with SEO Governance Rules:**
   - Re-architect Section 8 in `DevMotherPageTemplate.tsx` to match the senior SEO Pricing Box:
     - Ambient green gradient container with crisp border (`border-[#92CC64]/40`).
     - 3 Executive Trust/Reassurance Micro-Pills (`ShieldCheck`: Grille tarifaire sans frais cachés, `Calculator`: Simulateur budgétaire immédiat, `Sparkles`: Consultation offerte 30 min).
     - Actionable Primary Button routing directly to `/pricing/?service=web` (FR) and `/en/pricing/?service=web` (EN).
     - Direct consultation link routing to `/book-a-call/`.
   - Update `WebDevelopmentPage.tsx` hero and pricing links to target `/pricing/?service=web`.

---

## 2. Current State & Deficiencies (Evidence-Based)

| Component / Page | Current State | Defect / Deficiency |
| :--- | :--- | :--- |
| `src/templates/DevMotherPageTemplate.tsx` (Hero Buttons) | Lines 262–269: `<Button variant="secondary" ... icon={<ExternalLink className="w-4 h-4" />}>` | **Defect:** Uses `ExternalLink` icon on secondary button (violates rule: no icons indicating URL on buttons). Also links to `/pricing/` instead of `/pricing/?service=web`. |
| `src/pages/WebDevelopmentPage.tsx` (Hero Buttons) | Lines 453–463: `<Button variant="secondary" ... icon={<ArrowUpRight className="w-4 h-4 text-[#171916]" ...>}` | **Defect:** Uses `ArrowUpRight` (URL indicator) on button. Links to `/pricing/` instead of `/pricing/?service=web`. |
| `src/templates/DevMotherPageTemplate.tsx` (Internal Linking) | No sibling services section exists. Jumps directly from Section 7 (Methodology) to Section 8 (Pricing Card). | **Defect:** Missing the 4-card sibling services cluster found on SEO pages, weakening PageRank flow and user cross-silo discovery. |
| `src/templates/DevMotherPageTemplate.tsx` (Pricing Section) | Lines 520–548: Minimal card with a single button, lacking reassurance trust pills and secondary booking action. | **Defect:** Fails to match the high-converting SEO pricing CTA pattern (`TechnicalSeoPage.tsx` lines 800–848). |
| All 8 Child Dev Pages (`CustomDevelopmentPage.tsx`, etc.) | Data contract does not supply `siblings` array. | **Defect:** Cannot render interconnected sibling cards until contract is extended and data is supplied. |
| Sitewide Typography | Mixed use of `font-sans`, default headings, and occasional unstyled numeric figures. | **Defect:** Lacks strict normalization across H1/H2 (Plus Jakarta Sans) and numbers (`tabular-nums`). |

---

## 3. Target State & Architectural Design

### 3.1. Typography Normalization Token Map
* **H1 / H2 / H3 / H4 / Section Headers:** `font-display font-extrabold text-[#171916] tracking-tight` (renders `Plus Jakarta Sans`, 700/800 weight, -0.025em letter-spacing).
* **Body Text, Descriptions, Table Data, FAQs:** `font-sans text-[#525650] leading-relaxed` (renders `Inter`, 400/500 weight).
* **Metrics, KPI Percentages, Financial Values, Step Badges:** `font-display font-extrabold tabular-nums text-[#276A3C]` (renders `Plus Jakarta Sans` with monospace tabular digits, ensuring no layout jitter).

### 3.2. URL Icon Policy on Interactive Buttons
* **Hero Primary Action Button:** `<Button variant="primary" icon={<ArrowRight className="w-4 h-4 text-[#171916]" />} ...>` (horizontal action arrow indicating progression, NOT an external URL).
* **Hero Secondary Action Button:** `<Button variant="secondary" className="border-[#D5D8D0] hover:border-[#171916] text-[#171916]">` — **NO icon**, or horizontal `ArrowRight`. Under no circumstances will `ExternalLink` or `ArrowUpRight` be placed on a `<Button>`.
* **All Section Buttons:** Zero `ExternalLink` or `ArrowUpRight` icons.

### 3.3. Pricing CTA Pattern (SEO-Standard)
```tsx
<section className="bg-[#FAFAF8] py-14 sm:py-20 border-y border-[#E8EAE5] relative overflow-hidden">
  {/* Ambient Mint Glow */}
  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#92CC64]/10 rounded-full blur-[140px] pointer-events-none" />
  <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
    <div className="rounded-3xl border border-[#92CC64]/40 bg-gradient-to-br from-[#92CC64]/10 via-white to-white p-7 sm:p-10 lg:p-12 shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
      {/* Left Pitch & Trust Pillars */}
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-medium mb-3">
          <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
          <span>{data.pricingAnchor.tag}</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171916] tracking-tight mb-3">
          {data.pricingAnchor.h2}
        </h2>
        <p className="text-sm text-[#525650] leading-relaxed mb-6">
          {data.pricingAnchor.desc}
        </p>
        {/* 3 Executive Trust Pills */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E8EAE5] text-xs font-semibold text-[#171916]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#276A3C]" />
            <span>{isEn ? 'Fixed transparent scopes' : 'Grille tarifaire sans frais cachés'}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E8EAE5] text-xs font-semibold text-[#171916]">
            <Calculator className="w-3.5 h-3.5 text-[#276A3C]" />
            <span>{isEn ? 'Interactive cost estimator' : 'Simulateur budgétaire immédiat'}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E8EAE5] text-xs font-semibold text-[#171916]">
            <Sparkles className="w-3.5 h-3.5 text-[#276A3C]" />
            <span>{isEn ? 'Free 30-min scoping call' : 'Consultation offerte (30 min)'}</span>
          </span>
        </div>
      </div>
      {/* Right Action Stack */}
      <div className="w-full lg:w-auto shrink-0 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3.5 pt-4 lg:pt-0 border-t lg:border-t-0 border-[#E8EAE5]/80">
        <Button
          variant="primary"
          size="lg"
          withGlow={true}
          onClick={() => onNavigate(isEn ? '/en/pricing/?service=web' : '/pricing/?service=web')}
          icon={<ArrowRight className="w-4 h-4 text-[#171916]" />}
          iconPosition="right"
          iconAnimation="horizontal"
          className="w-full sm:w-auto shadow-md hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer justify-center"
        >
          {data.pricingAnchor.buttonText}
        </Button>
        <button
          type="button"
          onClick={() => onNavigate(isEn ? '/en/book-a-call/' : '/book-a-call/')}
          className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-[#276A3C] hover:text-[#171916] transition-colors py-1 px-2 cursor-pointer"
        >
          <span>{isEn ? 'Or schedule a 30-min scoping session' : 'Ou réserver un créneau de 30 min offert'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  </div>
</section>
```

### 3.4. Sibling Interlinking Semantic Mesh (4 Interconnected Services per Silo)

| Silo ID & Page | Primary Target | 4 Interconnected Sibling Cards |
| :--- | :--- | :--- |
| **WEB-001** (Mother Hub) | `/web-development/` | Links to: Custom Dev, Ecommerce, Web Apps, Redesign |
| **WEB-002** (Custom Dev) | `/web-development/custom-development/` | Links to: Web Apps (004), Maintenance (008), Ecommerce (003), UX/UI Design (007) |
| **WEB-003** (Ecommerce) | `/web-development/ecommerce/` | Links to: Custom Dev (002), Maintenance (008), UX/UI Design (007), Web Apps (004) |
| **WEB-004** (Web Apps) | `/web-development/web-applications/` | Links to: Custom Dev (002), Mobile Apps (005), UX/UI Design (007), Maintenance (008) |
| **WEB-005** (Mobile Apps) | `/web-development/mobile-apps/` | Links to: Web Apps (004), UX/UI Design (007), Custom Dev (002), Maintenance (008) |
| **WEB-006** (WordPress) | `/web-development/wordpress/` | Links to: Website Redesign (009), Maintenance (008), Custom Dev (002), Ecommerce (003) |
| **WEB-007** (UX/UI Design) | `/web-development/ux-ui-design/` | Links to: Web Apps (004), Ecommerce (003), Website Redesign (009), Custom Dev (002) |
| **WEB-008** (Maintenance) | `/web-development/maintenance-performance/` | Links to: Website Redesign (009), Custom Dev (002), WordPress (006), Web Apps (004) |
| **WEB-009** (Redesign) | `/web-development/website-redesign/` | Links to: Maintenance (008), WordPress (006), Custom Dev (002), UX/UI Design (007) |

*(Identical mirror structure for all `-EN` equivalents)*

---

## 4. Relevant Documentation & References
* `docs/ORCHESTRATOR.md` (§1, §3, §4, §5, §6)
* `docs/05-design-system/patterns/dev-mother-page-template.md` (Template specifications)
* `docs/05-design-system/specifications/typography.md` (Type scale & font family tokens)
* `docs/04-seo-engineering/specifications/internal-linking.md` (Silo internal linking rules)
* `docs/playbooks/build-dev-landing-page.md` (`PB-DEV-001`)

---

## 5. Affected Files

### Files to Modify:
1. `src/templates/DevMotherPageTemplate.tsx`:
   - Extend `DevPageDataContract` with `siblings` interface (`title`, `desc`, `url`, `iconType`).
   - Add Section 7.5: "Strategic Sibling Services: High-Engagement Previews".
   - Normalize typography (Plus Jakarta Sans for headings, Inter for copy, tabular numbers).
   - Clean Hero buttons: eradicate `ExternalLink` icon; link secondary button to `/pricing/?service=web`.
   - Upgrade Section 8 (Pricing CTA) with ambient glow, 3 trust pills, and consultation link.
   - Inject ambient glows and card hover micro-animations (`hover:-translate-y-1.5`, hover shadow).
2. `src/pages/WebDevelopmentPage.tsx`:
   - Replace `ArrowUpRight` on hero secondary button with `ArrowRight` or clean button text.
   - Update pricing path references to `/pricing/?service=web` and `/en/pricing/?service=web`.
   - Normalize heading typography and numbers.
3. `src/pages/CustomDevelopmentPage.tsx` (WEB-002 & EN): Populate `siblings` data.
4. `src/pages/EcommerceDevPage.tsx` (WEB-003 & EN): Populate `siblings` data.
5. `src/pages/WebApplicationsPage.tsx` (WEB-004 & EN): Populate `siblings` data.
6. `src/pages/MobileAppsPage.tsx` (WEB-005 & EN): Populate `siblings` data.
7. `src/pages/WordpressDevPage.tsx` (WEB-006 & EN): Populate `siblings` data.
8. `src/pages/UxUiDesignPage.tsx` (WEB-007 & EN): Populate `siblings` data.
9. `src/pages/MaintenancePerformancePage.tsx` (WEB-008 & EN): Populate `siblings` data.
10. `src/pages/WebsiteRedesignPage.tsx` (WEB-009 & EN): Populate `siblings` data.

### Files to Create:
1. `scratch/test_dev_silo_enhancements.cjs`: Playwright automated verification suite validating 0 URL icons on buttons, sibling cards rendering, pricing CTA link structure, typography, and 0px mobile overflow.

### Files Never to Touch:
* Database schema, migrations, server auth, `.env`, Redis rate-limiters.

---

## 6. Implementation Steps (Ordered by Dependency)

### Step 1: Template Upgrade (`DevMotherPageTemplate.tsx`)
1. Extend `DevPageDataContract`:
   ```ts
   export interface DevPageSibling {
     title: string;
     desc: string;
     url: string;
     iconType?: 'custom' | 'ecommerce' | 'webapps' | 'mobile' | 'wordpress' | 'ux' | 'maintenance' | 'redesign' | 'hub';
   }
   ```
2. Remove `ExternalLink` import and eliminate from Hero secondary button. Route to `/pricing/?service=web`.
3. Normalize Hero H1 (`font-display font-extrabold text-[#171916]`) and metrics (`font-display font-extrabold tabular-nums text-[#276A3C]`).
4. Implement Section 7.5: Sibling Services Grid with responsive 2-column layout, top-line hover highlight, icon badges, and direct navigation.
5. Redesign Section 8: Pricing CTA with 3 trust pills (`ShieldCheck`, `Calculator`, `Sparkles`), `/pricing/?service=web` routing, and direct booking secondary action.

### Step 2: Mother Hub Upgrade (`WebDevelopmentPage.tsx`)
1. Remove `ArrowUpRight` from Hero secondary button.
2. Ensure all pricing CTAs link to `isEn ? '/en/pricing/?service=web' : '/pricing/?service=web'`.
3. Normalize H1, H2, and stat strip numbers to `tabular-nums`.

### Step 3: Populate Sibling Interlinking in All 8 Child Pages
Supply the typed `siblings` array (in both French and English) for:
- `CustomDevelopmentPage.tsx`
- `EcommerceDevPage.tsx`
- `WebApplicationsPage.tsx`
- `MobileAppsPage.tsx`
- `WordpressDevPage.tsx`
- `UxUiDesignPage.tsx`
- `MaintenancePerformancePage.tsx`
- `WebsiteRedesignPage.tsx`

### Step 4: Verification & Automated Testing
1. Compile check: `npx tsc --noEmit` -> 0 errors.
2. Static build: `npm run build` -> 0 errors.
3. Deploy to Docker container `portfolio_frontend` and test live HTTP responses.
4. Run `scratch/test_dev_silo_enhancements.cjs`:
   - Assert zero `ArrowUpRight` or `ExternalLink` icons on `<Button>` or hero buttons.
   - Assert Section 7.5 sibling cards exist on all child pages with valid links.
   - Assert Section 8 pricing CTA links to `/pricing/?service=web` and contains the 3 trust pills.
   - Assert 0px horizontal overflow across all pages on 360px & 390px viewports.
5. Re-run `node scratch/test_master_20_pages.cjs` -> 20/20 PASS.

### Step 5: Knowledge Base & Documentation Sync
1. Update `docs/history/CHANGELOG.md` with Version 2.3.
2. Run `python "C:\Users\HP\.gemini\config\skills\wee-bootstrap\scripts\validate_docs.py" --docs docs` to verify 19/19 checks passed.

---

## 7. Verification Test Matrix

| Test ID | Scope | Verification Command / Tool | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **TEST-TYPO-01** | Typography | Playwright DOM check | Max 2-3 fonts (Plus Jakarta Sans headings, Inter body, tabular-nums numbers) |
| **TEST-BTN-01** | Button Icons | Playwright selector check | 0 `ArrowUpRight` or `ExternalLink` icons on any `<Button>` or hero CTA |
| **TEST-SIBLING-01** | Internal Linking | Playwright DOM & click check | 4 sibling cards rendered on each of the 8 child pages, routing smoothly via `onNavigate` |
| **TEST-PRICING-01** | Pricing CTA | Playwright DOM check | Primary CTA links to `/pricing/?service=web` and 3 trust pills are present |
| **TEST-RESP-01** | Mobile UX | Playwright viewport check (360px & 390px) | 0px horizontal scroll overflow |
| **TEST-BUILD-01** | TypeScript & Build | `npx tsc --noEmit && npm run build` | 0 type errors, clean SSG bundle |
| **TEST-DOCS-01** | WEE Governance | `validate_docs.py` | 19/19 checks passed, 0 errors, 0 warnings |

---

## 8. Propagation & Synchronization Checklist
- [ ] `docs/ORCHESTRATOR.md`: Update task status.
- [ ] `docs/05-design-system/patterns/dev-mother-page-template.md`: Document updated contract with `siblings` and refined Pricing CTA.
- [ ] `docs/history/CHANGELOG.md`: Log Version 2.3 enhancements.
- [ ] `docs/playbooks/build-dev-landing-page.md`: Update playbook rules.
- [ ] Ecosystem validation via `validate_docs.py`.
