# FEATURE SPECIFICATION — Decoupled CRM Soft-Delete & SEO Content Management System

**Date:** 2026-11-18 (Revised v2.0 — Final Architecture Corrections)  
**Layer:** L02 — System Architecture / L04 — SEO Engineering / L05 — Design System  
**Status:** PROPOSED (Awaiting Approval)

---

## 1. Track A (Separate CRM Enhancement): Soft Delete, Trash Restoration & Bulk Purge for Prospects & Audits

Per Requirement #8, deletion of existing CRM records (**Prospects / Leads** and **Audits Express**) is treated as a dedicated, self-contained enhancement track (**Phase 0.5**) with **Soft Deletion (`deletedAt`) as the default safety mechanism**.

### 1.1 Two-Stage Deletion Safety Model (Default Soft Delete -> Explicit Permanent Purge)
1. **Default Action — Move to Trash (Soft Delete):**
   - Clicking the row delete button (`Trash2` icon) or selecting multiple rows via checkboxes and clicking **"Mettre à la corbeille (N)"** sets `deletedAt = now()` on the selected records.
   - Soft-deleted records are immediately hidden from the active **Prospects** and **Audits Express** views and excluded from active KPI counts.
   - An inline toast notification appears with an immediate **"Annuler (Undo)"** button.
2. **Trash View ("Corbeille") & 1-Click Restoration:**
   - Each table toolbar includes a **"Corbeille (N)"** filter pill.
   - Inside the Trash view, the administrator can select single or multiple records and click **"Restaurer"** (`PATCH /api/v1/admin/leads/restore` -> sets `deletedAt = null`).
3. **Permanent Deletion (Explicit Confirmation Required):**
   - Inside the Trash view (or via an explicit "Supprimer définitivement" checkbox in `<ConfirmDeleteModal />`), the administrator can permanently purge records from PostgreSQL inside an atomic transaction (`POST /api/v1/admin/leads/bulk-purge`).

---

## 2. Track B: ARTICLES & CONTENT (8 Sub-Modules)

### 2.1 Sub-Module 1: Content Overview (`ContentOverviewView`)
- **KPI Metrics (100% Real PostgreSQL Aggregations on Non-Deleted Articles `deletedAt IS NULL`):**
  1. Total Active Articles (`count()`)
  2. Published Articles (`status = 'PUBLISHED'`)
  3. Draft & Idea Articles (`status IN ('DRAFT', 'IDEA')`)
  4. Articles Awaiting Review (`status IN ('AI_REVIEW', 'EDITORIAL_REVIEW')`)
  5. Articles Needing SEO Optimization (`technicalSeoScore < 75`)
  6. Average Technical SEO Score (`avg(technicalSeoScore)`)
  7. Articles Updated Recently (last 7 days)
  8. Upcoming Publication Schedule (`status = 'SCHEDULED'` ordered by `scheduledAt ASC`)
- **Bilingual Coverage Indicator:** Shows how many `translation_groups` have both `FR` and `EN` versions published vs. missing a translation sibling.

### 2.2 Sub-Module 2: Articles Library & Bilingual Translation Manager (`ArticlesLibraryView`)
- **Bilingual Translation Pairing (`TranslationGroup`):**
  - Every article belongs to a `TranslationGroup`.
  - In the Articles Library table, each row displays its language badge (`FR` or `EN`) and its **Translation Sibling Status**:
    - If the sibling exists: shows a direct link pill `[↔ Version EN : /en/blog/technical-seo-guide/]` to open the sibling article.
    - If the sibling does not exist yet: shows a 1-click button **`[+ Créer la version EN]`** (or **`[+ Créer la version FR]`**) which creates a new linked `Article` sharing the same `translationGroupId`, copies the heading structure/media associations, and opens it in the editor.
- **8-State Lifecycle:** `IDEA`, `DRAFT`, `AI_REVIEW`, `EDITORIAL_REVIEW`, `APPROVED`, `SCHEDULED`, `PUBLISHED`, `ARCHIVED` (plus `deletedAt` Trash state).
- **Required Actions:** Create, Edit, Create Translation Sibling, Duplicate, Soft-Delete to Trash, Restore from Trash, Permanent Purge (with confirmation), Preview (Desktop & Mobile), Publish, Schedule, Archive, and Restore Revision.

### 2.3 Sub-Module 3: 3-Pane Article Editor (`ArticleEditorWorkspace`)
- **Left Panel (Structure & Outline):**
  - Live H1 → H2 → H3 document outline tree with click-to-scroll and heading hierarchy validation.
  - Quick block insertion palette (H2 Section, Table, Callout Quote, Custom FAQ Block, Custom Conversion CTA Block, Image Figure).
- **Center Panel (Tiptap Rich Text Canvas):**
  - Document header: Language badge (`FR` | `EN`), Translation Sibling switcher (`↔ Basculer vers EN`), Category selector, auto-slugified URL bar (with automatic 301 redirect notice when editing a previously published slug), and editable H1 Article Title.
  - Top status bar: Live word count, reading time, **IndexedDB + PostgreSQL Autosave status badge**, Desktop/Mobile preview toggle, and Publish/Schedule button.
- **Right Panel (Tabbed Intelligence Dock):**
  1. **SEO Readiness (Score A):** Deterministic on-page & technical checklist (`0–100`).
  2. **Editorial Quality (Score B):** Qualitative 12-dimension human usefulness & anti-slop review (`0–100`).
  3. **Keywords:** Primary, secondary, semantic, and question keywords + natural placement checklist (zero rigid density formulas).
  4. **AI Co-Pilot:** 18 contextual tasks using verified zero-cost OpenRouter & Gemini models with mandatory **[Appliquer]** / **[Rejeter]** diff preview.
  5. **Metadata & Hreflang:** SEO Title (with 50–60 char SERP truncation indicator & live Google preview), Meta Description (120–155 char indicator), Canonical URL, bidirectional `hreflang` preview (`fr`, `en`, `x-default`), OpenGraph, Robots directives.
  6. **Internal Links:** Suggests relevant target pages from `site_pages` and tracks actual inserted link edges in `internal_links`.
  7. **Schema.org:** Live JSON-LD generator & validator (`BlogPosting`, `BreadcrumbList`, `Person`, `Organization`, `WebPage`, `FAQPage`, `HowTo`).
  8. **CTAs & Revisions:** Manage embedded CTAs and restore any previous `ArticleVersion`.

### 2.4 Sub-Module 4: Keyword Research & Cannibalization (`KeywordResearchView`)
- Normalized relational vault (`keywords`) with non-nullable `country` (`default: 'GLOBAL'`, or `'MA'`, `'FR'`, `'AE'`) enforcing `@@unique([normalizedKeyword, language, country])`.
- Preserves historical metrics in `keyword_metrics`.
- Detects primary keyword cannibalization across both CMS articles (`article_keywords`) and commercial silo pages (`site_pages`).

### 2.5 Sub-Module 5: AI Content Studio (`AiContentStudioView`)
- Supports **OpenRouter** and **Google Gemini** restricted strictly to **server-verified zero-cost models (`cost = 0`)**.
- Logs every run to `ai_tasks` and stores candidate outputs in `ai_suggestions` (`PENDING` until human approval).

### 2.6 Sub-Module 6: SEO Audits (`SeoAuditsView`)
- Displays Score A (Deterministic Technical Readiness), Score B (Editorial Quality), and Score C (Future GSC Organic Performance) side-by-side.
- Manages configurable rules in `seo_rules` and stores historical audit snapshots in `seo_audits` and `seo_audit_results`.

### 2.7 Sub-Module 7: Internal Linking Intelligence (`InternalLinkingView`)
- **Dedicated Page Inventory (`site_pages`):** Stores all 62 static commercial routes + all published CMS articles (`url`, `title`, `h1`, `headingsJson`, `summary`, `pageType`, `topicCluster`, `siloPath`, `language`, `primaryKeyword`, `httpStatus`).
- **Actual Link Graph Edges (`internal_links`):** Stores every internal hyperlink (`sourcePageId`, `targetPageId`, `anchorText`, `anchorType`, `isContextual`, `httpStatus`).
- Provides Orphan Page detection (`0` incoming contextual links in `internal_links`), Broken Link detection, Anchor Diversity warnings, and Cross-Silo link recommendations (`link_suggestions`).

### 2.8 Sub-Module 8: Media Library (`MediaLibraryView`) & Content/CTA Templates (`ContentTemplatesView`)
- **Media Library:** Drag-and-drop image upload, Sharp WebP/AVIF generation, SEO filename normalizer, required Alt Text editor, and `article_media` usage lock (prevents deleting images currently used by any article or revision).
- **Content & CTA Templates + 301 Redirect Manager:** Manage reusable conversion CTA templates (`cta_templates`) and inspect/manage active HTTP 301 rules in `url_redirects`.
