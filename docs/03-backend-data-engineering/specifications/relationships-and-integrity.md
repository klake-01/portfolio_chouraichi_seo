# Relationships and Data Integrity Specification

**Last verified:** 2026-11-14

## 1. Relational Integrity & Cascade Rules

| Parent Table | Child Table | Foreign Key Column | On Delete Action | Integrity Justification |
|---|---|---|---|---|
| `categories` | `articles` | `category_id` | `RESTRICT` | Categories cannot be deleted if published articles depend on them. |
| `admin_users` | `articles` | `author_id` | `SET NULL` | Preserves published editorial articles if an author account is removed. |
| `articles` | `article_translations` | `article_id` | `CASCADE` | Article translations have no meaning without the parent article entity. |
| `client_leads` | `audit_requests` | `client_id` | `CASCADE` | Deleting or anonymizing a lead purges associated transient audit requests. |
| `client_leads` | `bookings` | `client_id` | `CASCADE` | Purges booking records if lead is deleted under Right to Erasure. |
| `client_leads` | `privacy_requests` | `client_id` | `CASCADE` | Linked directly to client identity. |

## 2. Indexing Strategy for High-Speed Read Performance

To guarantee sub-10ms response times for article retrieval and prevent table scans:

```sql
-- 1. Fast Article Lookup by Localized Slug
CREATE UNIQUE INDEX idx_article_slug_lang ON article_translations (slug, lang);

-- 2. Fast Published Articles Query (Ordering by date)
CREATE INDEX idx_articles_published ON articles (is_published, published_at DESC);

-- 3. Fast Client Search & De-duplication by Email
CREATE UNIQUE INDEX idx_client_leads_email ON client_leads (email);

-- 4. Fast Privacy Request Tracking by Ticket Code
CREATE UNIQUE INDEX idx_privacy_tracking_code ON privacy_requests (tracking_code);

-- 5. GIN Index for JSONB Search on Schema.org Structured Data
CREATE INDEX idx_article_jsonld ON article_translations USING GIN (json_ld);
```

## 3. Data Retention & Right to Erasure (GDPR / CNDP) Policy
- **Lead Inquiries:** Retained for a maximum of 36 months following the last client interaction, after which records are automatically archived or anonymized.
- **Right to Erasure (Digital Oblivion):** When an erasure request is confirmed:
  1. `client_leads.email` is replaced with `anonymized_<uuid>@deleted.local`.
  2. `client_leads.full_name` is replaced with `Anonymized User`.
  3. `client_leads.phone` and `client_leads.website_url` are set to `NULL`.
  4. Status is marked `ANONYMIZED`.
  5. Associated audit raw records are purged.
