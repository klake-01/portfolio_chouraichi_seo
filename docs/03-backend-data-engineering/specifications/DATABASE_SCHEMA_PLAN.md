# DATABASE SCHEMA PLAN — PostgreSQL 16 & Prisma 6 Reconciled Relational Model

**Date:** 2026-11-18 (Revised v2.0 — Final Architecture Corrections)  
**Layer:** L03 — Backend & Data Engineering  
**Database Engine:** PostgreSQL 16 (`portfolio_db`)  
**ORM:** Prisma 6 (`backend/prisma/schema.prisma`)  
**Status:** PROPOSED (Awaiting Approval — Zero Migrations Executed Yet)

---

## 1. Reconciliation Summary & Ten Architectural Refinements

The schema below reconciles the 5 existing production tables with **20 normalized core CMS entities** and **4 isolated future GSC entities**, specifically incorporating the 10 mandatory final corrections:

1. **Dedicated Website Inventory (`site_pages`) vs. Directed Link Edges (`internal_links`):**
   - `site_pages` (`SitePage`) stores every URL in the website inventory (the 62 static commercial pages from `inventory.json` + all published CMS articles via optional `articleId` FK).
   - `internal_links` (`InternalLink`) stores **only actual directed link relationships** (`sourcePageId -> targetPageId`, `anchorText`, `anchorType`, `isContextual`, `httpStatus`).
2. **Bilingual Translation Group (`translation_groups`):**
   - First-class `TranslationGroup` table linking separate French (`fr`) and English (`en`) `Article` records (`@@unique([translationGroupId, language])`). Each language has its own `id`, `slug`, `title`, `contentJson`, `contentHtml`, metadata, and `canonicalUrl`, enabling automatic bidirectional `hreflang` calculation.
3. **Dedicated HTTP 301 Redirect Table (`url_redirects`):**
   - Stores active redirect rules (`sourcePath` `@unique` -> `targetPath`, `statusCode: 301`, `articleId`, `hitCount`) with automatic chain-flattening logic so slug updates never rely solely on `publishing_logs`.
4. **Non-Nullable `country` on `keywords` for Bulletproof Uniqueness:**
   - Standard SQL `UNIQUE` indexes treat `NULL` values as distinct (`NULL != NULL`), which would permit duplicate keywords when country is omitted. Therefore, `keywords.country` is strictly **non-nullable** `String @default("GLOBAL") @db.VarChar(10)` (e.g. `'MA'`, `'FR'`, `'AE'`, or `'GLOBAL'`), guaranteeing 100% deterministic uniqueness on `@@unique([normalizedKeyword, language, country])`.
5. **Default Soft Deletion (`deletedAt`):**
   - `articles`, `client_leads`, and `audit_inquiries` include `deletedAt DateTime? @map("deleted_at") @db.Timestamptz(6)` with partial/filtered indexes (`@@index([deletedAt])`) so default deletion moves records to Trash with 1-click restoration.

---

## 2. Complete Reconciled Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    AdminUser ||--o{ Article : "authors"
    AdminUser ||--o{ ArticleVersion : "saves"
    AdminUser ||--o{ AiTask : "executes"
    AdminUser ||--o{ PublishingLog : "triggers"

    TranslationGroup ||--o{ Article : "pairs_fr_en"
    Category ||--o{ Article : "classifies"
    Article ||--o{ ArticleTag : "has"
    Tag ||--o{ ArticleTag : "tagged_in"

    Article ||--o{ ArticleVersion : "versions"
    Article ||--o{ ArticleKeyword : "targets"
    Keyword ||--o{ ArticleKeyword : "assigned_to"
    Keyword ||--o{ KeywordMetric : "historical_snapshots"

    Article ||--o{ ArticleMedia : "embeds"
    MediaAsset ||--o{ ArticleMedia : "used_in"
    MediaAsset ||--o{ Article : "featured_or_social"

    Article ||--o{ SeoAudit : "audited_by"
    SeoAudit ||--o{ SeoAuditResult : "contains"
    SeoRule ||--o{ SeoAuditResult : "evaluates"

    AiProvider ||--o{ AiTask : "runs"
    Article ||--o{ AiTask : "context_for"
    AiTask ||--o{ AiSuggestion : "produces"

    Article ||--o| SitePage : "syncs_to_inventory"
    SitePage ||--o{ InternalLink : "source_page_edges"
    SitePage ||--o{ InternalLink : "target_page_edges"
    Article ||--o{ LinkSuggestion : "source_article"
    SitePage ||--o{ LinkSuggestion : "recommended_target_page"

    Article ||--o{ UrlRedirect : "generates_301"
    Article ||--o{ ArticleCta : "renders"
    CtaTemplate ||--o{ ArticleCta : "instantiates"

    Article ||--o| ArticleSchema : "generates"
    Article ||--o{ PublishingLog : "records"

    GscConnection ||--o{ GscProperty : "authorizes"
    GscProperty ||--o{ GscPerformance : "tracks"
    GscProperty ||--o{ GscSyncLog : "logs"
    SitePage ||--o{ GscPerformance : "canonical_match"
```

---

## 3. Complete Reconciled Prisma Schema Specification

### 3.1 Existing Models (Preserved + Soft-Delete & Session Enhancements)
- **`AdminUser` (`admin_users`)**: Existing columns preserved + `tokenVersion Int @default(1) @map("token_version")` for global session revocation.
- **`ClientLead` (`client_leads`)**: Existing columns preserved + `deletedAt DateTime? @map("deleted_at") @db.Timestamptz(6)` for Track A soft-delete/restore.
- **`AuditInquiry` (`audit_inquiries`)**: Existing columns preserved + `deletedAt DateTime? @map("deleted_at") @db.Timestamptz(6)` for Track A soft-delete/restore.
- **`PageAnalyticsEvent` (`page_analytics_events`)**: Unchanged.
- **`ConsentLog` (`consent_logs`)**: Unchanged.

### 3.2 Bilingual Translation Group, Taxonomy & Article Tables
1. **`translation_groups` (`TranslationGroup`)**:
   - `id` (UUID PK `@default(dbgenerated("gen_random_uuid()"))`)
   - `groupKey` (VarChar 150? — optional human-readable slug/label for the bilingual topic)
   - `createdAt` (Timestamptz)
   - `articles` (`Article[]`)
2. **`categories` (`Category`)**:
   - `id` (UUID PK), `name` (VarChar 100), `slug` (VarChar 120), `language` (VarChar 5, default `'fr'`), `description` (Text?), `siloPath` (VarChar 255?, e.g. `'/seo/'` or `'/web-development/'`), `createdAt`, `updatedAt`.
   - `@@unique([slug, language])`
3. **`tags` (`Tag`)**:
   - `id` (UUID PK), `name` (VarChar 80), `slug` (VarChar 100), `language` (VarChar 5, default `'fr'`), `createdAt`.
   - `@@unique([slug, language])`
4. **`articles` (`Article`)**:
   - `id` (UUID PK — permanent identity; slug changes never alter `id`)
   - `translationGroupId` (UUID FK -> `translation_groups.id`, `onDelete: Restrict`)
   - `language` (VarChar 5 — `'fr'` | `'en'`)
   - `title` (VarChar 255), `slug` (VarChar 255), `excerpt` (Text?)
   - `contentJson` (Json — Tiptap ProseMirror AST), `contentHtml` (Text — sanitized semantic HTML)
   - `wordCount` (Int, default 0), `readingTimeMinutes` (Int, default 1)
   - `featuredImageId` (UUID? FK -> `media_assets.id`, `onDelete: SetNull`)
   - `socialImageId` (UUID? FK -> `media_assets.id`, `onDelete: SetNull`)
   - `categoryId` (UUID? FK -> `categories.id`, `onDelete: SetNull`)
   - `authorId` (UUID FK -> `admin_users.id`, `onDelete: Restrict`)
   - `searchIntent` (`SearchIntent`, default `INFORMATIONAL`)
   - `seoTitle` (VarChar 150?), `metaDescription` (VarChar 350?), `canonicalUrl` (VarChar 255?), `ogTitle` (VarChar 150?), `ogDescription` (VarChar 350?), `robotsDirective` (VarChar 60, default `'index,follow'`)
   - `technicalSeoScore` (Int, default 0), `editorialQualityScore` (Int, default 0)
   - `status` (`ArticleStatus`, default `DRAFT`)
   - `versionNumber` (Int, default 1 — optimistic concurrency lock)
   - `scheduledAt` (Timestamptz?), `publishedAt` (Timestamptz?), `deletedAt` (Timestamptz? — soft delete timestamp)
   - `createdAt`, `updatedAt`
   - **Unique Constraints:**
     - `@@unique([slug, language])` (No two articles in the same language can share a slug)
     - `@@unique([translationGroupId, language])` (At most one `fr` and one `en` article per translation group)
   - **Indexes:** `@@index([status, language, deletedAt])`, `@@index([categoryId])`, `@@index([publishedAt])`
5. **`article_tags` (`ArticleTag`)**:
   - `articleId` (UUID FK `onDelete: Cascade`), `tagId` (UUID FK `onDelete: Cascade`). `@@id([articleId, tagId])`.
6. **`article_versions` (`ArticleVersion`)**:
   - `id` (UUID PK), `articleId` (UUID FK `onDelete: Cascade`), `versionNumber` (Int), `title` (VarChar 255), `slug` (VarChar 255), `excerpt` (Text?), `contentJson` (Json), `contentHtml` (Text), `seoTitle` (VarChar 150?), `metaDescription` (VarChar 350?), `changeSummary` (VarChar 255?), `createdById` (UUID FK -> `admin_users.id`, `onDelete: Restrict`), `createdAt`.
   - `@@unique([articleId, versionNumber])`, `@@index([articleId, createdAt])`.

### 3.3 Keyword Management & Dated Snapshot Tables
7. **`keywords` (`Keyword`)**:
   - `id` (UUID PK)
   - `keywordText` (VarChar 200)
   - `normalizedKeyword` (VarChar 200 — lowercase, trimmed, whitespace-collapsed)
   - `language` (VarChar 5, default `'fr'`)
   - `country` (VarChar 10, **NON-NULLABLE**, `@default("GLOBAL")` — e.g. `'MA'`, `'FR'`, `'AE'`, `'GLOBAL'`)
   - `searchIntent` (`SearchIntent`, default `INFORMATIONAL`)
   - `searchVolume` (Int, default 0), `keywordDifficulty` (Int, default 0), `cpcUsd` (Decimal(8,2)?)
   - `source` (VarChar 80, default `'Manual'`), `notes` (Text?), `researchedAt` (Timestamptz, default `now()`)
   - `createdAt`, `updatedAt`
   - **Strict Uniqueness Constraint (Safe against NULL ambiguity):** `@@unique([normalizedKeyword, language, country])`
8. **`article_keywords` (`ArticleKeyword`)**:
   - `id` (UUID PK)
   - `articleId` (UUID FK -> `articles.id`, `onDelete: Cascade`)
   - `keywordId` (UUID FK -> `keywords.id`, `onDelete: Restrict` — deleting an article never deletes a shared keyword)
   - `targetType` (`KeywordTargetType`: `PRIMARY`, `SECONDARY`, `SEMANTIC`, `SUPPORTING_QUESTION`)
   - `priority` (Int, default 1), `usageStatus` (VarChar 40, default `'ASSIGNED'`), `notes` (VarChar 255?), `createdAt`
   - `@@unique([articleId, keywordId])`, `@@index([keywordId, targetType])`
9. **`keyword_metrics` (`KeywordMetric`)**:
   - `id` (UUID PK), `keywordId` (UUID FK -> `keywords.id`, `onDelete: Cascade`), `searchVolume` (Int), `keywordDifficulty` (Int), `cpcUsd` (Decimal(8,2)?), `source` (VarChar 80), `recordedAt` (Timestamptz, default `now()`).
   - `@@index([keywordId, recordedAt])`

### 3.4 Dedicated Website Inventory (`site_pages`), Link Graph (`internal_links`) & 301 Redirects (`url_redirects`)
10. **`site_pages` (`SitePage`) — Dedicated Website URL Inventory**:
    - `id` (UUID PK)
    - `urlPath` (VarChar 255 `@unique` — normalized relative path with trailing slash, e.g. `'/seo/audit-seo/'` or `'/blog/guide-audit-seo-maroc/'`)
    - `canonicalUrl` (VarChar 255 `@unique` — e.g. `'https://www.yassinechouraichi.com/seo/audit-seo/'`)
    - `language` (VarChar 5 — `'fr'` | `'en'`)
    - `pageType` (VarChar 40 — `'MOTHER_HUB'`, `'CHILD_SILO'`, `'BLOG_ARTICLE'`, `'CONVERSION'`, `'LEGAL'`)
    - `title` (VarChar 255), `h1` (VarChar 255?), `headingsJson` (Json?), `contentSummary` (Text?)
    - `topicCluster` (VarChar 100?), `siloPath` (VarChar 120?), `primaryKeyword` (VarChar 200?)
    - `articleId` (UUID? `@unique` FK -> `articles.id`, `onDelete: Cascade` — null for static commercial pages, populated for CMS articles)
    - `incomingLinksCount` (Int, default 0), `outgoingLinksCount` (Int, default 0)
    - `httpStatus` (Int, default 200), `isIndexable` (Boolean, default `true`), `lastCrawledAt` (Timestamptz?), `updatedAt`
    - `@@index([pageType, language])`, `@@index([siloPath])`, `@@index([primaryKeyword])`
11. **`internal_links` (`InternalLink`) — Actual Directed Hyperlink Edges Between Pages**:
    - `id` (UUID PK)
    - `sourcePageId` (UUID FK -> `site_pages.id`, `onDelete: Cascade`)
    - `targetPageId` (UUID FK -> `site_pages.id`, `onDelete: Cascade`)
    - `sourceArticleId` (UUID? FK -> `articles.id`, `onDelete: Cascade`)
    - `anchorText` (VarChar 255)
    - `anchorType` (VarChar 40 — `'EXACT_KEYWORD'`, `'PARTIAL_MATCH'`, `'BRANDED'`, `'NATURAL'`, `'GENERIC'`)
    - `contextSnippet` (Text? — surrounding sentence where the link resides)
    - `isContextual` (Boolean, default `true` — `true` for body content links, `false` for global nav/footer links)
    - `httpStatus` (Int, default 200), `createdAt`, `updatedAt`
    - `@@index([sourcePageId])`, `@@index([targetPageId])`, `@@index([sourceArticleId])`
12. **`link_suggestions` (`LinkSuggestion`)**:
    - `id` (UUID PK)
    - `sourceArticleId` (UUID FK -> `articles.id`, `onDelete: Cascade`)
    - `targetPageId` (UUID FK -> `site_pages.id`, `onDelete: Cascade`)
    - `suggestedAnchor` (VarChar 200), `placementContext` (Text?), `relevanceScore` (Int, 0–100)
    - `status` (`SuggestionStatus`, default `PENDING`), `createdAt`
    - `@@unique([sourceArticleId, targetPageId])`
13. **`url_redirects` (`UrlRedirect`) — Live HTTP 301 Redirect Table**:
    - `id` (UUID PK)
    - `sourcePath` (VarChar 255 `@unique` — e.g. `'/blog/ancien-slug/'`)
    - `targetPath` (VarChar 255 — e.g. `'/blog/nouveau-slug/'`)
    - `statusCode` (Int, default `301`)
    - `articleId` (UUID? FK -> `articles.id`, `onDelete: SetNull`)
    - `isActive` (Boolean, default `true`)
    - `hitCount` (Int, default `0`), `lastHitAt` (Timestamptz?)
    - `createdAt`, `updatedAt`
    - `@@index([sourcePath, isActive])`

### 3.5 Media Library, Deterministic SEO Rules, AI Studio, CTAs & Publishing Logs
14. **`media_assets` (`MediaAsset`)**: `id` (UUID PK), `filename`, `seoFilename`, `storageKey` (`@unique`), `publicUrl`, `webpUrl`, `avifUrl`, `mimeType`, `fileSizeBytes`, `width`, `height`, `altText`, `caption`, `title`, `description`, `uploadedById` (FK -> `admin_users.id`, `onDelete: SetNull`), `createdAt`, `updatedAt`.
15. **`article_media` (`ArticleMedia`)**: `id` (UUID PK), `articleId` (FK -> `articles.id`, `onDelete: Cascade`), `mediaId` (FK -> `media_assets.id`, `onDelete: Restrict`), `usageRole` (`'INLINE'`, `'FEATURED'`, `'SOCIAL_OG'`), `altTextOverride`, `createdAt`. `@@unique([articleId, mediaId, usageRole])`.
16. **`seo_rules` (`SeoRule`)**: `id` (VarChar 60 PK), `name`, `category`, `description`, `severity` (`RuleSeverity`), `weight` (Int), `isAdvisory` (Boolean, default `false` — `true` for SERP length recommendations), `recommendationTemplate`, `applicableTypes`, `enabled` (Boolean), `updatedAt`.
17. **`seo_audits` (`SeoAudit`)**: `id` (UUID PK), `articleId` (FK -> `articles.id`, `onDelete: Cascade`), `technicalScore` (Int), `editorialScore` (Int?), `passedRulesCount` (Int), `failedRulesCount` (Int), `advisoryCount` (Int), `categoryScoresJson` (Json), `createdAt`.
18. **`seo_audit_results` (`SeoAuditResult`)**: `id` (UUID PK), `auditId` (FK -> `seo_audits.id`, `onDelete: Cascade`), `ruleId` (FK -> `seo_rules.id`, `onDelete: Restrict`), `passed` (Boolean), `isAdvisory` (Boolean), `scoreEarned` (Int), `maxScore` (Int), `findingDetails` (Text), `recommendation` (Text).
19. **`ai_providers` (`AiProvider`)**: `id` (UUID PK), `provider` (`AiProviderType` `@unique`), `encryptedApiKey` (Text?), `keyMask` (VarChar 40?), `isConnected` (Boolean), `defaultModelId` (VarChar 150?), `fallbackFreeModelId` (VarChar 150?), `cachedFreeModelsJson` (Json?), `catalogFetchedAt` (Timestamptz?), `isDefaultProvider` (Boolean), `lastTestedAt` (Timestamptz?), `updatedAt`.
20. **`ai_tasks` (`AiTask`)**: `id` (UUID PK), `articleId` (UUID? FK -> `articles.id`, `onDelete: SetNull`), `provider` (`AiProviderType`), `modelId` (VarChar 150), `verifiedZeroCost` (Boolean, default `true`), `operationType` (VarChar 60), `inputContextJson` (Json), `outputText` (Text?), `outputJson` (Json?), `promptTokens` (Int?), `completionTokens` (Int?), `latencyMs` (Int?), `status` (`AiTaskStatus`), `errorMessage` (Text?), `createdById` (UUID? FK -> `admin_users.id`, `onDelete: SetNull`), `createdAt`.
21. **`ai_suggestions` (`AiSuggestion`)**: `id` (UUID PK), `taskId` (FK -> `ai_tasks.id`, `onDelete: Cascade`), `articleId` (FK -> `articles.id`, `onDelete: Cascade`), `targetField` (VarChar 60), `proposedValue` (Text), `rationale` (Text?), `status` (`SuggestionStatus`), `reviewedById` (UUID? FK -> `admin_users.id`, `onDelete: SetNull`), `reviewedAt` (Timestamptz?), `createdAt`.
22. **`cta_templates` (`CtaTemplate`)**: `id` (UUID PK), `name`, `ctaType`, `title`, `description`, `buttonText`, `destinationUrl`, `language`, `visualStyle`, `trackingId` (`@unique`), `isActive`, `createdAt`, `updatedAt`.
23. **`article_ctas` (`ArticleCta`)**: `id` (UUID PK), `articleId` (FK -> `articles.id`, `onDelete: Cascade`), `ctaTemplateId` (FK -> `cta_templates.id`, `onDelete: Restrict`), `position`, `customTitleOverride`, `customUrlOverride`, `sortOrder`.
24. **`article_schemas` (`ArticleSchema`)**: `id` (UUID PK), `articleId` (UUID `@unique` FK -> `articles.id`, `onDelete: Cascade`), `schemaTypes` (Json), `generatedJsonLd` (Json), `customOverrideJsonLd` (Json?), `isValid` (Boolean), `validationErrorsJson` (Json?), `updatedAt`.
25. **`publishing_logs` (`PublishingLog`)**: `id` (UUID PK), `articleId` (FK -> `articles.id`, `onDelete: Cascade`), `action` (VarChar 50), `previousSlug` (VarChar 255?), `newSlug` (VarChar 255?), `versionNumber` (Int?), `performedById` (FK -> `admin_users.id`, `onDelete: Restrict`), `notes` (Text?), `createdAt`.

### 3.6 Isolated Future Google Search Console Tables (Dormant in Initial Phases)
26. **`gsc_connections` (`GscConnection`)**: `id` (UUID PK), `googleAccountEmail`, `encryptedRefreshToken`, `scopes`, `status`, `connectedAt`, `updatedAt`.
27. **`gsc_properties` (`GscProperty`)**: `id` (UUID PK), `connectionId` (FK -> `gsc_connections.id`, `onDelete: Cascade`), `propertyUri` (`@unique`), `isVerified`, `isDefault`, `lastSyncedAt`.
28. **`gsc_performance` (`GscPerformance`)**: `id` (UUID PK), `propertyId` (FK -> `gsc_properties.id`, `onDelete: Cascade`), `sitePageId` (UUID? FK -> `site_pages.id`, `onDelete: SetNull`), `canonicalUrl` (VarChar 255), `queryText` (VarChar 255?), `country` (VarChar 10?), `device` (VarChar 20?), `impressions` (Int), `clicks` (Int), `ctr` (Decimal(6,4)), `averagePosition` (Decimal(6,2)), `dateStart` (Date), `dateEnd` (Date), `recordedAt` (Timestamptz). `@@index([canonicalUrl, dateStart])`, `@@index([sitePageId])`.
29. **`gsc_sync_logs` (`GscSyncLog`)**: `id` (UUID PK), `propertyId` (FK -> `gsc_properties.id`, `onDelete: Cascade`), `rowsImported`, `status`, `errorMessage`, `startedAt`, `completedAt`.
