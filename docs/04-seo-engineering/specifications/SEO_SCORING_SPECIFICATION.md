# DETERMINISTIC SEO SCORING & EDITORIAL ASSESSMENT SPECIFICATION

**Date:** 2026-11-18 (Revised v2.0 — Final Architecture Corrections)  
**Layer:** L04 — SEO Engineering / L06 — Performance & Quality  
**Status:** PROPOSED (Awaiting Approval)

---

## 1. Architectural Refinements in v2.0

In accordance with Requirement #4 of the Final Architecture Corrections:
1. **Removed Fixed Keyword Density Requirements:** Mechanical keyword density formulas (such as requiring `0.4%–2.2%` keyword frequency) have been **completely removed**. Search engines evaluate semantic topical coverage and structural placement rather than arbitrary word-frequency ratios. We evaluate natural placement (presence in H1, title, opening context, and subheadings) and only flag extreme unnatural repetition if the exact phrase is spammed (`> 4` times inside a single short paragraph).
2. **Metadata Character Lengths Treated as SERP Display Recommendations (`isAdvisory: true`):** Character ranges for `<title>` (`50–60` chars) and `<meta name="description">` (`120–155` chars) are **SERP truncation & CTR display recommendations**, not universal Google ranking factors. As long as a non-empty, keyword-relevant title and description exist, the article earns core metadata points, while lengths outside the optimal display window surface as constructive `NOTICE` / `WARNING` advisories with a live pixel/character truncation preview.
3. **Strict Separation of Deterministic Checks vs. Qualitative Editorial Assessment:**
   - **Score A — Deterministic Technical & On-Page Readiness (`0–100`):** 100% deterministic TypeScript rule evaluator (`seoScoringEngine.ts`) checking verifiable DOM, URL, link graph, image alt-text, canonical, hreflang, and Schema.org facts.
   - **Score B — Qualitative Editorial Quality Score (`0–100`):** 12-dimension human usefulness, topical completeness, specificity, and anti-AI-slop assessment.
   - **Score C — Organic Search Performance:** Real Google Search Console Impressions, Clicks, CTR, and Average Position (modularly isolated until GSC is connected).

---

## 2. Ten Scoring Categories & Reconciled Rule Catalog (Score A = 100 Points)

All rules are stored in `seo_rules` (`backend/prisma/seed-cms.ts`) with `isAdvisory` flags distinguishing hard technical requirements from SERP display recommendations.

### Category 1: Content Structure & Readability Readiness (12 Points)
| Rule ID | Rule Name | Severity | Advisory? | Weight | Deterministic Validation Logic |
|---|---|---|---|---|---|
| `CNT_DEPTH` | Sufficient Topical Coverage | `WARNING` | Yes | 5 | Evaluates word count relative to content type (`>= 800` words recommended for comprehensive guides; `>= 450` for technical notes). |
| `CNT_SCANNABILITY` | Scannable Paragraph Rhythm | `NOTICE` | Yes | 4 | Checks that paragraphs exceeding 140 words are broken up with lists, tables, callouts, or subheadings for mobile readability. |
| `CNT_NO_CLICHE` | Zero Banned AI-Slop Opening Phrases | `WARNING` | No | 3 | Deterministic scan against the banned FR/EN cliché phrase list returns 0 matches. |

### Category 2: Natural Keyword & Entity Placement (16 Points — Zero Density Percentages!)
| Rule ID | Rule Name | Severity | Advisory? | Weight | Deterministic Validation Logic |
|---|---|---|---|---|---|
| `KW_PRIMARY_ASSIGNED` | Primary Keyword Defined | `CRITICAL` | No | 4 | Exactly 1 `ArticleKeyword` with `targetType = 'PRIMARY'` is linked to the article. |
| `KW_IN_H1` | Primary Topic in Article H1 | `CRITICAL` | No | 4 | Normalized H1 (`title`) includes the core tokens of the primary keyword. |
| `KW_IN_OPENING` | Topic Introduced in Opening Section | `WARNING` | Yes | 3 | Primary keyword or core tokens appear naturally within the first 150 words. |
| `KW_SUBHEADING_COV` | Secondary & Supporting Topics in H2/H3 | `WARNING` | Yes | 3 | At least 2 `<h2>`/`<h3>` subheadings incorporate primary, secondary, or supporting question tokens. |
| `KW_NO_PARA_SPAM` | Anti-Spam Paragraph Check | `WARNING` | No | 2 | Verifies no single paragraph repeats the exact primary keyword string `>= 4` times unnaturally. |

### Category 3: Metadata & SERP Presentation (14 Points)
| Rule ID | Rule Name | Severity | Advisory? | Weight | Deterministic Validation Logic |
|---|---|---|---|---|---|
| `META_TITLE_PRESENT` | Custom SEO Title Configured & Relevant | `CRITICAL` | No | 5 | Non-empty `seoTitle` containing core primary topic tokens. |
| `META_TITLE_DISPLAY` | SERP Title Display Window (50–60 chars recommended) | `NOTICE` | **Yes** | 2 | Advisory check: flags if `< 45` chars (under-utilized SERP real estate) or `> 62` chars (risk of pixel ellipsis truncation on Google SERPs). |
| `META_DESC_PRESENT` | Custom Meta Description Configured | `CRITICAL` | No | 5 | Non-empty, unique `metaDescription` summarizing the article value proposition. |
| `META_DESC_DISPLAY` | SERP Description Window (120–155 chars recommended) | `NOTICE` | **Yes** | 2 | Advisory check: flags if `< 100` chars or `> 160` chars (SERP snippet truncation advisory). |

### Category 4: URL, Slug & Redirect Integrity (8 Points)
| Rule ID | Rule Name | Severity | Advisory? | Weight | Deterministic Validation Logic |
|---|---|---|---|---|---|
| `URL_CLEAN_SLUG` | Clean Lowercase Hyphenated Slug | `CRITICAL` | No | 4 | Matches `/^[a-z0-9]+(?:-[a-z0-9]+)*$/`, 0 underscores, 0 uppercase, 0 unencoded diacritics. |
| `URL_NO_CANNIBAL` | Zero Primary Keyword Conflict with `site_pages` or Articles | `CRITICAL` | No | 4 | Verifies no other active article or commercial silo in `site_pages` (same language) owns the same primary keyword. |

### Category 5: Heading Hierarchy (10 Points)
| Rule ID | Rule Name | Severity | Advisory? | Weight | Deterministic Validation Logic |
|---|---|---|---|---|---|
| `HDG_SINGLE_H1` | Single H1 Tag Enforcement | `CRITICAL` | No | 5 | Article body AST contains `0` extra `<h1>` nodes (title is the sole `<h1>`). |
| `HDG_SEQUENTIAL` | Valid H2 -> H3 -> H4 Hierarchy | `WARNING` | No | 5 | No skipped heading levels (e.g. `<h2>` jumping directly to `<h4>`). |

### Category 6: Internal Linking Graph (`site_pages` & `internal_links`) (12 Points)
| Rule ID | Rule Name | Severity | Advisory? | Weight | Deterministic Validation Logic |
|---|---|---|---|---|---|
| `LNK_CONTEXTUAL_OUT` | Outgoing Contextual Internal Links | `CRITICAL` | No | 5 | Article contains `>= 2` contextual links in `internal_links` pointing to valid `site_pages` (`httpStatus = 200`). |
| `LNK_SILO_HUB` | Link to Parent Commercial Silo | `WARNING` | Yes | 4 | At least 1 outgoing link points to the relevant commercial mother/child silo in `site_pages`. |
| `LNK_DESCRIPTIVE_ANCHOR` | Descriptive Non-Generic Anchor Text | `WARNING` | No | 3 | Zero internal links use generic anchors (`"cliquez ici"`, `"ici"`, `"click here"`, `"lien"`). |

### Category 7: External Citations (4 Points)
| Rule ID | Rule Name | Severity | Advisory? | Weight | Deterministic Validation Logic |
|---|---|---|---|---|---|
| `EXT_VALID_LINKS` | Well-Formed External Reference Links | `NOTICE` | Yes | 4 | External links (`https://...`) have descriptive anchors and valid URL syntax. |

### Category 8: Image & Media Optimization (8 Points)
| Rule ID | Rule Name | Severity | Advisory? | Weight | Deterministic Validation Logic |
|---|---|---|---|---|---|
| `IMG_FEATURED` | Featured Image & Social OG Image Present | `WARNING` | No | 3 | `featuredImageId` is set and resolves to a valid `MediaAsset`. |
| `IMG_ALT_100` | 100% Image Alt-Text Accessibility | `CRITICAL` | No | 3 | Every inline and featured image has non-empty descriptive `altText`. |
| `IMG_WEBP_DERIVATIVE` | Next-Gen WebP/AVIF & Clean Filename | `NOTICE` | Yes | 2 | Attached media assets have generated `.webp` derivatives and hyphenated filenames. |

### Category 9: Technical SEO, Canonical & Bilingual Hreflang (8 Points)
| Rule ID | Rule Name | Severity | Advisory? | Weight | Deterministic Validation Logic |
|---|---|---|---|---|---|
| `TECH_CANONICAL_VALID` | Self-Referential HTTPS Canonical URL | `CRITICAL` | No | 4 | `canonicalUrl` matches `https://www.yassinechouraichi.com/(en/)?blog/<slug>/`. |
| `TECH_HREFLANG_READY` | Bilingual Translation Group & Robots Integrity | `NOTICE` | Yes | 4 | Verifies valid `robotsDirective` (`index,follow`) and checks if the `TranslationGroup` has a linked `fr`/`en` sibling for `hreflang` pairing. |

### Category 10: Schema.org Structured Data (8 Points)
| Rule ID | Rule Name | Severity | Advisory? | Weight | Deterministic Validation Logic |
|---|---|---|---|---|---|
| `SCH_BLOGPOSTING` | Valid `BlogPosting` & `BreadcrumbList` JSON-LD | `CRITICAL` | No | 5 | Generated JSON-LD passes schema validation with real author, dates, headline, and breadcrumbs. |
| `SCH_FAQ_CONDITIONAL` | Conditional `FAQPage` Schema Sync | `NOTICE` | Yes | 3 | When an FAQ block exists in the article, `FAQPage` JSON-LD is automatically generated and validated. |
