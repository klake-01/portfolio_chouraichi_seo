# ARTICLE LIFECYCLE, INDEXEDDB AUTOSAVE & HTTP 301 REDIRECT SPECIFICATION

**Date:** 2026-11-18 (Revised v2.0 — Final Architecture Corrections)  
**Layer:** L03 — Backend & Data Engineering / L02 — System Architecture  
**Status:** PROPOSED (Awaiting Approval)

---

## 1. Eight-Stage Article Lifecycle + Soft-Delete Trash State Machine

```mermaid
stateDiagram-v2
    [*] --> IDEA : Create Topic / Brief
    [*] --> DRAFT : Create New Article (Creates TranslationGroup)

    IDEA --> DRAFT : Begin Writing / Outline Approved
    DRAFT --> AI_REVIEW : Run 12-Point AI Editorial Review
    AI_REVIEW --> DRAFT : Apply / Reject AI Suggestions
    AI_REVIEW --> EDITORIAL_REVIEW : Submit for Human Final Check
    DRAFT --> EDITORIAL_REVIEW : Direct Human Review

    EDITORIAL_REVIEW --> DRAFT : Request Revisions
    EDITORIAL_REVIEW --> APPROVED : Approve for Publication

    APPROVED --> SCHEDULED : Set Future scheduledAt Date
    APPROVED --> PUBLISHED : Publish Immediately (Syncs site_pages + SSR + Sitemap)
    SCHEDULED --> PUBLISHED : Scheduled Time Reached / Manual Publish Now
    SCHEDULED --> APPROVED : Cancel Schedule

    PUBLISHED --> DRAFT : Unpublish to Draft
    PUBLISHED --> ARCHIVED : Archive Article
    DRAFT --> ARCHIVED : Archive Draft
    ARCHIVED --> DRAFT : Restore to Draft

    DRAFT --> SOFT_DELETED_TRASH : Soft Delete (deletedAt = now())
    ARCHIVED --> SOFT_DELETED_TRASH : Soft Delete (deletedAt = now())
    SOFT_DELETED_TRASH --> DRAFT : 1-Click Restore (deletedAt = null)
    SOFT_DELETED_TRASH --> [*] : Explicit Permanent Purge from Trash
```

---

## 2. Lifecycle Transition Integrity & HTTP 301 Redirect Chain Flattening

| Lifecycle Event | Transactional Database Operations (`prisma.$transaction`) |
|---|---|
| **1. Created (`IDEA` / `DRAFT`)** | Generates UUID `id`; creates or links `TranslationGroup` (`translationGroupId`); enforces `@@unique([translationGroupId, language])`; normalizes `slug`; creates initial `ArticleVersion` (`versionNumber = 1`); logs `CREATED` in `publishing_logs`. |
| **2. Create Translation Sibling (`FR <-> EN`)** | Creates a new `Article` with the opposite language (`'en'` or `'fr'`) linked to the same `translationGroupId`, pre-filling category equivalent, media associations (`article_media`), and heading outline structure while keeping independent `id`, `slug`, `contentJson`, `seoTitle`, and `canonicalUrl`. |
| **3. Edited (IndexedDB + Debounced PG Autosave)** | Verifies `baseVersion === article.versionNumber` (optimistic concurrency lock); increments `versionNumber`; updates `contentJson`, `contentHtml`, `wordCount`, `readingTimeMinutes`; recalculates deterministic `technicalSeoScore`; writes checkpoint `ArticleVersion` when content diff exceeds threshold or 5-minute window. |
| **4. Slug Changed on Published Article (`url_redirects` + Chain Flattening)** | 1) Validates `(newSlug, language)` uniqueness and ensures `newPath` is not an active page.<br>2) **Redirect Loop & Chain Prevention:** If `newPath` existed as a `sourcePath` in `url_redirects`, deletes that outdated redirect rule (preventing `A -> B -> A` loops). Updates any existing rows in `url_redirects` where `targetPath === oldPath` to point directly to `newPath` (flattening `A -> B -> C` into `A -> C`).<br>3) Upserts `{ sourcePath: oldPath, targetPath: newPath, statusCode: 301, articleId: article.id }` into `url_redirects`.<br>4) Updates `site_pages.urlPath` and `site_pages.canonicalUrl`, invalidates Redis redirect & SSR caches, and logs `SLUG_REDIRECT_CREATED` in `publishing_logs`. |
| **5. Published (`PUBLISHED`)** | Sets `publishedAt = now()`; upserts the article's URL in `site_pages`; extracts all internal `<a href="/...">` links from `contentHtml` and synchronizes the directed edges in `internal_links` (updating `incomingLinksCount` and `outgoingLinksCount` on affected `site_pages`); validates `article_schemas` JSON-LD; warms the SSR HTML cache and regenerates `/sitemap-articles.xml`. |
| **6. Soft-Deleted to Trash (Default Delete)** | Sets `deletedAt = now()` and `status = 'ARCHIVED'`; removes from active public blog listing and sitemap; checks `internal_links` for any incoming links pointing to this article's `SitePage` and warns the administrator if active pages link to it. |
| **7. Restored from Trash** | Sets `deletedAt = null` and `status = 'DRAFT'` (or previous status); restores `site_pages` visibility if re-published. |
| **8. Permanently Purged from Trash** | Requires explicit confirmation inside the Trash view. Cascades only to owned child rows (`article_versions`, `article_keywords`, `article_media`, `seo_audits`, `ai_suggestions`, `article_ctas`, `article_schemas`, `publishing_logs`). **Preserves** shared `keywords`, `media_assets`, `categories`, `tags`, `cta_templates`, and preserves any `url_redirects` (`onDelete: SetNull`). |
| **9. Restored from Revision** | Loads target `ArticleVersion (vN)`; saves current article state as backup `versionNumber = current + 1`; applies `vN` content and metadata as `versionNumber = current + 2`. |

---

## 3. Asynchronous IndexedDB Recovery + Debounced PostgreSQL Autosave

To avoid main-thread UI freezes caused by synchronous per-keystroke `localStorage.setItem(JSON.stringify(...))` calls on long articles, the editor uses a **Two-Tier Asynchronous Persistence Pipeline**:

```mermaid
sequenceDiagram
    participant Editor as Tiptap Editor (Main Thread)
    participant IDB as Browser IndexedDB (yc_cms_recovery_db)
    participant Mutex as Debounced Save Queue (2000ms + Mutex)
    participant API as Fastify PUT /api/v1/admin/articles/:id/autosave
    participant PG as PostgreSQL (articles + article_versions)

    Editor->>IDB: 400ms idle debounce -> Async IndexedDB put({ articleId, baseVersion, contentJson, updatedAt })
    Note over Editor,IDB: Non-blocking async transaction (<2ms, zero main-thread freeze)
    Editor->>Mutex: Schedule server autosave (2000ms idle debounce)
    Mutex->>API: PUT { contentJson, contentHtml, title, excerpt, baseVersion: 14 }
    alt baseVersion === PG versionNumber (14)
        API->>PG: Update article (versionNumber = 15) + Conditional checkpoint in article_versions
        PG-->>API: 200 OK { versionNumber: 15, updatedAt, technicalSeoScore }
        API-->>Editor: Update status badge -> "Enregistré (v15)"
        Editor->>IDB: Update local IndexedDB syncedVersion = 15
    else Concurrent Modification (PG versionNumber > 14)
        PG-->>API: 409 VERSION_CONFLICT { serverVersion: 16, serverArticle }
        API-->>Editor: Display Conflict Resolution Banner (Compare Diff / Keep Local / Load Server)
    else Network Offline / Server Unreachable
        API-->>Editor: Status badge -> "Mode hors-ligne (Protégé dans IndexedDB)"
        Note over Editor,IDB: If browser closes or crashes while offline, opening the article detects IDB.updatedAt > PG.updatedAt and prompts 1-click recovery!
    end
```
