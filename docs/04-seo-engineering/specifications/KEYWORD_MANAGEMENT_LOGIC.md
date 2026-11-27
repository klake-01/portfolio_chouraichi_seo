# KEYWORD MANAGEMENT & CANNIBALIZATION INTELLIGENCE LOGIC

**Date:** 2026-11-18 (Revised v2.0 — Final Architecture Corrections)  
**Layer:** L04 — SEO Engineering / L03 — Backend & Data Engineering  
**Status:** PROPOSED (Awaiting Approval)

---

## 1. Non-Nullable Country Default & Deterministic Uniqueness

A critical PostgreSQL relational nuance is that standard `UNIQUE (normalized_keyword, language, country)` constraints treat `NULL` values as distinct (`NULL != NULL`), which would allow duplicate keyword records whenever `country` is left null.

### The Reconciled Uniqueness Guarantee
1. **`country` is Strictly Non-Nullable (`String @default("GLOBAL") @db.VarChar(10)`):**
   - Country-specific keywords use uppercase ISO-3166 alpha-2 codes: `'MA'` (Morocco), `'FR'` (France), `'AE'` (UAE), `'US'`, `'GB'`.
   - Country-agnostic keywords default automatically to `'GLOBAL'`.
2. **Normalization Pipeline (`normalizeKeyword(rawText)`):**
   - Trims leading/trailing spaces, collapses internal whitespace to single spaces, converts to lowercase, and standardizes typographic apostrophes (`’` -> `'`).
3. **Database Unique Constraint:**
   - `@@unique([normalizedKeyword, language, country])` on `keywords`.
   - Upserting or importing an existing `(normalizedKeyword, language, country)` tuple **reuses the existing `Keyword.id`** and appends a new dated row to `keyword_metrics` (`searchVolume`, `keywordDifficulty`, `cpcUsd`, `source`, `recordedAt`), preserving 100% of historical metric trends.

---

## 2. Many-to-Many Relationship & Target Types

```mermaid
flowchart LR
    subgraph KeywordVault["PostgreSQL: keywords + keyword_metrics"]
        K1["Keyword: audit seo technique\n(lang: 'fr' | country: 'MA' | Vol: 720 | KD: 28)"]
        K2["Keyword: comment faire un audit seo\n(lang: 'fr' | country: 'MA' | Vol: 880 | KD: 19)"]
        K3["Keyword: core web vitals lcp inp cls\n(lang: 'fr' | country: 'GLOBAL' | Vol: 540 | KD: 21)"]
    end

    subgraph SiteInventory["Dedicated Website Inventory (site_pages)"]
        SP1["SitePage: /seo/audit-seo/\n(pageType: CHILD_SILO | primaryKeyword: audit seo technique)"]
    end

    subgraph CMSArticles["CMS Articles (articles)"]
        A1["Article #1 (FR): Guide Audit SEO au Maroc\n(translationGroupId: TG-101)"]
        A2["Article #2 (FR): Checklist Audit SEO 2026\n(translationGroupId: TG-102)"]
    end

    K2 -->|PRIMARY| A1
    K1 -->|SECONDARY| A1
    K3 -->|SEMANTIC| A1

    K2 -.->|TIER 1: PRIMARY ARTICLE CONFLICT!| A2
    K1 -.->|TIER 2: COMMERCIAL SILO CONFLICT IF SET AS PRIMARY!| SP1
```

### Target Types (`KeywordTargetType`)
- **`PRIMARY`:** One primary keyword per article (`language`-scoped). Drives H1, SEO title, slug, and primary topic identity.
- **`SECONDARY`:** Closely related sub-topics and synonyms targeted in H2/H3 headings and sections.
- **`SEMANTIC`:** Technical entities and domain vocabulary expected for topical completeness.
- **`SUPPORTING_QUESTION`:** User questions (`Comment...`, `Pourquoi...`, `Combien...`) mapped to H2/H3 headings and FAQ blocks.

---

## 3. Two-Tier Cannibalization Detection Engine (`keywordCannibalization.ts`)

### Tier 1: Intra-CMS Article Cannibalization
- **Primary Keyword Collision (`CRITICAL`):**
  - Query checks `article_keywords` joined with `articles` where `keywordId = :kid AND targetType = 'PRIMARY' AND articles.language = :lang AND articles.status != 'ARCHIVED' AND articles.deletedAt IS NULL AND articles.id != :currentArticleId`.
  - Note: A French article and its English translation sibling in the same `TranslationGroup` never conflict because their `language` (`'fr'` vs `'en'`) and localized keywords are distinct.
- **Search Intent & Secondary Overlap (`WARNING`):**
  - Flags two active articles in the same language sharing `>= 60%` overlapping `PRIMARY`/`SECONDARY` keywords with the exact same `searchIntent`.

### Tier 2: Commercial Silo Inventory Protection (`site_pages` Cross-Check)
- Cross-checks the article's `PRIMARY` keyword against `site_pages` where `pageType IN ('MOTHER_HUB', 'CHILD_SILO') AND language = :lang`.
- If an article attempts to claim a commercial silo's primary keyword (e.g. `"création site e-commerce maroc"` owned by `/web-development/ecommerce/`), the system raises a `CRITICAL` Silo Cannibalization alert and recommends targeting an informational query while linking to `/web-development/ecommerce/` via `internal_links`.
