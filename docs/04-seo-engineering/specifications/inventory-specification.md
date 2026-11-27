# Website Inventory Specification

**Last verified:** 2026-11-14

## 1. Inventory Purpose & Governance
The **Website Inventory** is the single authoritative registry governing all published and planned URLs on `www.yassinechouraichi.com`. It ensures that every page exists for a documented search intent, owns an exclusive keyword cluster, and maintains full technical SEO integrity.

- **Primary Machine Source:** `docs/04-seo-engineering/inventory/inventory.json`
- **Primary Human/Spreadsheet Source:** `docs/04-seo-engineering/inventory/website-inventory.xlsx`
- **Schema Validator:** `docs/04-seo-engineering/inventory/inventory-schema.json`

## 2. Inventory Columns & Schema Definitions

| Column Name | JSON Property | Type | Description | Mandatory |
|---|---|---|---|---|
| **ID** | `id` | String (`P001`...) | Permanent unique page identifier | Yes |
| **URL** | `url` | String | Canonical URL path | Yes |
| **Page Type** | `page_type` | Enum | `home`, `mother`, `child`, `service`, `article`, `utility`, `legal` | Yes |
| **Silo** | `silo` | String | Topical silo (`SEO`, `WebDev`, `Conversion`, `Legal`) | Yes |
| **Parent URL** | `parent_url` | String / null | Parent mother page URL | No |
| **Status** | `status` | Enum | `live`, `planned`, `draft`, `redirect`, `noindex`, `removed` | Yes |
| **Indexable** | `indexable` | Boolean | `true` if search engine indexable; `false` if `noindex` | Yes |
| **Primary Keyword** | `primary_keyword` | String / null | Exclusive primary target search query | No |
| **Secondary Keywords** | `secondary_keywords` | Array | Supporting semantic variations | No |
| **Cluster ID** | `cluster_id` | String / null | Associated keyword cluster (`CL-001`...) | No |
| **Search Intent** | `search_intent` | Enum | `informational`, `commercial`, `transactional`, `navigational`, `local`, `none` | Yes |
| **Conversion Goal** | `conversion_goal` | String / null | Core business action expected on this page | No |
| **Title** | `title` | String / null | Exact `<title>` tag content | No |
| **Meta Description** | `meta_description` | String / null | Exact `<meta name="description">` content | No |
| **H1** | `h1` | String / null | Exact visible `<h1>` heading text | No |
| **Canonical** | `canonical` | String / null | Full HTTPS self-canonical URL | No |
| **Hreflang Group** | `hreflang_group` | String / null | Identifier linking multilingual pairs | No |
| **Schema Types** | `schema_types` | Array | Schema.org types injected in JSON-LD | No |
| **Template** | `template` | String / null | React component implementing this view | No |
| **Inlinks Planned** | `inlinks_planned` | Array | URLs required to link to this page | No |
| **Keyword Provenance** | `keyword_data_provenance`| Enum | `verified`, `estimated`, `proxy`, `hypothesis`, `not_measured` | No |
| **Priority** | `priority` | Enum | `P0`, `P1`, `P2`, `P3` | No |

## 3. Inventory Build & Update Procedure
Whenever a route is created, retargeted, or retired:
1. Update `inventory/inventory.json` with the new or modified page object.
2. Run `python "<skill-dir>/scripts/build_inventory.py" --json "docs/04-seo-engineering/inventory/inventory.json" --out "docs/04-seo-engineering/inventory/website-inventory.xlsx"`.
3. If duplicate primary keywords or duplicate URLs exist, the script fails immediately, alerting the engineer to resolve the cannibalization collision.
