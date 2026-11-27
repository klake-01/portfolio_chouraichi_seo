# SEO Governance Rules

**Last verified:** 2026-11-15  
**Authority:** [ORCHESTRATOR.md](../../ORCHESTRATOR.md) · WEE Layer 04 (SEO Engineering)

---

## 1. Core Principles
1. **Search Purpose Precedes Creation:** No new page, route, or article may be deployed to production without a defined primary search intent, verified keyword cluster, and conversion objective.
2. **Deterministic Prerender Verification:** SEO validation must be performed against the **compiled static HTML** in `dist/` (via `scripts/check_html_seo.py`) to confirm that titles, canonicals, hreflangs, H1 headlines, and Schema.org JSON-LD are physically present in initial HTTP responses without depending on client-side JS execution.
3. **Single Source of Truth Inventory:** The authoritative status of all URLs, target keywords, and localized counterparts resides in `docs/04-seo-engineering/inventory/inventory.json` and its companion `website-inventory.xlsx`. Any page modification must be recorded in this inventory.
4. **Data Provenance Transparency:** Every keyword volume, difficulty score, or competitor benchmark must cite an explicit source (`Verified` via GSC/Ahrefs export, `Estimated`, `Proxy`, or `Hypothesis`). Fabricating metrics is strictly forbidden.
5. **Strict Metadata & SERP Rule Adherence:** All pages must adhere strictly to the 50–60 character title rule, 120–155 character description rule, and mandatory primary keyword containment in the single `<h1>`.
6. **Zero Rogue Routing Policy:** French routes must never expose `/fr/` (returns HTTP 301 to `/`). English routes strictly use `/en/`.

---

## 2. Decision Flow for New Pages & Articles (Scaling to 500+ Pages)
Before writing or generating a new page (Mother Page, Silo Page, or Programmatic Child Page):
1. **Cannibalization Check:** Check `inventory.json` to verify that no existing URL owns the target keyword.
2. **Silo & Parent Allocation:** Confirm that the page fits into an established topic silo and has an identified parent Mother Page (refer to [silo-and-pseo-scaling-rules.md](silo-and-pseo-scaling-rules.md)).
3. **Internal Linking Plan:**
   - Plan upward contextual/breadcrumb link to parent Mother Page.
   - Plan 3–5 horizontal links to sibling child pages in the same silo.
   - Ensure zero cross-silo links to child pages in unrelated silos.
4. **Metadata & H1 Authorship:**
   - Draft `<title>` between 50 and 60 characters ending with `· Y.CHOURAICHI`.
   - Draft `<meta name="description">` between 120 and 155 characters containing primary keyword + CTA.
   - Formulate single `<h1>` explicitly containing primary target keyword.
5. **Inventory Update:** Register the URL, metadata, keywords, and hreflang counterparts in `inventory.json` and regenerate `website-inventory.xlsx`.
6. **Static Build & Automated Validation:** Run `npm run build` and execute `python scratch/comprehensive_e2e_reanalysis.py` to ensure 100% compliance before merging.
