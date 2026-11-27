# Layer 04 — SEO Engineering

## A. Layer Identity

| Field | Value |
|---|---|
| **Layer Number** | 04 |
| **Layer Name** | SEO Engineering |
| **Domain** | Technical SEO, keyword clusters, topical siloing, prerender metadata, structured data & page inventory |
| **Purpose** | Treat SEO as an engineering discipline: govern keyword ownership, URL architecture, metadata, schema, and maintain the authoritative 42-page inventory |
| **Version** | 1.0 |
| **Status** | NEEDS_REVIEW |

## B. Primary Goal
Establish an evidence-based SEO engineering system for the portfolio: audit technical on-page SEO, enforce strict keyword ownership (zero cannibalization), govern the bilingual silo architecture (FR/EN), validate pre-rendered HTML metadata and Schema.org graphs, and maintain the single source of truth inventory in JSON and Excel.

## C. Scope
- **Controls:** `docs/04-seo-engineering/` deliverables, specifications, rules, inventories, and reports.
- **Inspects:** `scripts/seoPlugin.ts`, `public/sitemap.xml`, `public/robots.txt`, compiled HTML files in `dist/`, page metadata, and JSON-LD schemas.
- **May Generate:** Authoritative inventory (`inventory.json`, `website-inventory.xlsx`), keyword mappings, silo trees, on-page rules, structured data specs.
- **May Modify:** WEE orchestrator status and dependency links via `sync_orchestrator.py`.
- **Must Not Modify:** Source code in `src/`, production HTML files directly without running the build.
- **Depends On:** Layer 01 (`docs/01-codebase-intelligence/`), Layer 02 (`docs/02-system-architecture/`), Layer 03 (`docs/03-backend-data-engineering/`).

## D. Mandatory Rules
1. **Search Purpose Precedes Creation:** Every indexable page must have an explicit search intent, target keyword, and conversion goal.
2. **Strict Keyword Ownership:** One primary keyword cluster maps to exactly one URL. Zero duplicate ownership allowed.
3. **Validate Compiled HTML:** SEO audits must be run on physical pre-rendered HTML in `dist/`, not just React JSX source code.
4. **No Fabricated Metrics:** Keyword volumes and difficulty scores must cite verified exports or be labeled as proxy/unmeasured.
5. **Single Authoritative Inventory:** Maintain `inventory/inventory.json` and sync `website-inventory.xlsx` on every page modification.

## E. Skill Execution
- **When to Run:** Step 4 of WEE initialization, or when creating new landing pages, modifying URLs, adjusting metadata, or updating sitemaps.
- **Inputs:** `scripts/seoPlugin.ts`, `dist/*.html`, `public/sitemap.xml`, `public/robots.txt`, route registry.
- **Steps:** Audit technical SEO & crawler directives → Scan generated HTML with `check_html_seo.py` → Establish keyword ownership & siloing → Map Knowledge Graph entities → Build authoritative `inventory.json` and `website-inventory.xlsx` → Validate via `validate_docs.py`.
- **Outputs:** 17 specifications, rules, inventories, and reports in `docs/04-seo-engineering/`.
- **Completion Check:** Passes `validate_docs.py` with 0 errors.

## F. Deliverables

| Path | Purpose |
|---|---|
| `README.md` | Contract A–J for Layer 04 |
| `SKILL.md` | Project copy of `wee-seo-engineering` skill |
| `rules/seo-governance.md` | Core SEO principles, decision flow for new pages |
| `rules/keyword-ownership.md` | Single ownership rule & authoritative 22-keyword cluster registry |
| `rules/cannibalization-prevention.md` | Intent stratification & cannibalization remediation matrix |
| `rules/internal-linking-rules.md` | Siloing rules, mother-child links & anchor text ratios |
| `rules/content-production-rules.md` | 4-stage pipeline, content depth & E-E-A-T criteria |
| `rules/on-page-seo-rules.md` | Title tag formulas, meta descriptions, image alts & schema alignment |
| `rules/technical-seo-rules.md` | Absolute canonicals, bidirectional hreflang, robots directives |
| `specifications/keyword-research.md` | Bilingual search landscape (Morocco FR/AR vs Global EN) & provenance |
| `specifications/search-intent-and-entities.md` | Intent mapping & Knowledge Graph entities (`#person`, `#website`) |
| `specifications/website-architecture.md` | Topical silo tree, mother pages & orphan prevention standards |
| `specifications/url-and-localization.md` | Bilingual URL mapping matrix & localization standards |
| `specifications/inventory-specification.md` | Inventory schema definitions, columns & update procedure |
| `specifications/metadata-and-schema.md` | Authoritative Schema.org graphs (Person, Service, FAQPage) |
| `specifications/seo-validation.md` | Automated HTML checking scripts & Playwright assertions |
| `inventory/inventory-schema.json` | JSON Schema for website inventory validation |
| `inventory/inventory.json` | Authoritative machine-readable 42-page inventory |
| `inventory/website-inventory.xlsx` | Authoritative Excel spreadsheet inventory (42 rows) |
| `validation/seo-quality-checklist.md` | SEO quality assurance verification checklist |
| `reports/seo-inspection-report.md` | Formal 11-section SEO engineering report |

## G. Validation
Checklist maintained at [validation/seo-quality-checklist.md](validation/seo-quality-checklist.md). Verified via `validate_docs.py`.

## H. Reports
Authoritative report located at [reports/seo-inspection-report.md](reports/seo-inspection-report.md).

## I. Maintenance
Trigger Layer 04 re-inspection whenever:
- A new page, route, or article is published.
- URL structure, canonical tags, or hreflang configurations are modified.
- XML sitemaps or robots.txt directives change.
- New keyword clusters are targeted.

## J. Dependencies
- Depends On: `docs/01-codebase-intelligence/`, `docs/02-system-architecture/`, `docs/03-backend-data-engineering/`.
- Feeds Into: `docs/05-design-system/` (Layer 05), `docs/06-performance-quality/` (Layer 06).
- Orchestrator: [docs/ORCHESTRATOR.md](../ORCHESTRATOR.md).
