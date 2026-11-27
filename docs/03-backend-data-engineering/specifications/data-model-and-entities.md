# Data Model and Entities Specification

**Last verified:** 2026-11-14

## 1. Entity Model Overview

The database model is designed around six primary domain entities:

```mermaid
erDiagram
    ADMIN_USER ||--o{ ARTICLE : authors
    CATEGORY ||--o{ ARTICLE : classifies
    ARTICLE ||--o{ ARTICLE_TRANSLATION : contains
    CLIENT_LEAD ||--o{ AUDIT_REQUEST : requests
    CLIENT_LEAD ||--o{ BOOKING : schedules
    CLIENT_LEAD ||--o{ PRIVACY_REQUEST : submits

    ADMIN_USER {
        uuid id PK
        string email UK
        string password_hash
        string role
        timestamptz created_at
    }

    CATEGORY {
        uuid id PK
        string slug UK
        string name_fr
        string name_en
    }

    ARTICLE {
        uuid id PK
        uuid category_id FK
        uuid author_id FK
        boolean is_published
        timestamptz published_at
        timestamptz created_at
        timestamptz updated_at
    }

    ARTICLE_TRANSLATION {
        uuid id PK
        uuid article_id FK
        string lang
        string slug
        string title
        string meta_description
        string h1
        text content_markdown
        jsonb json_ld
        timestamptz created_at
    }

    CLIENT_LEAD {
        uuid id PK
        string full_name
        string email UK
        string phone
        string website_url
        string company
        string country
        string status
        boolean consent_granted
        timestamptz consent_timestamp
        string consent_version
        timestamptz created_at
    }

    AUDIT_REQUEST {
        uuid id PK
        uuid client_id FK
        string target_url
        string target_market
        jsonb audit_scores
        string status
        timestamptz created_at
    }

    BOOKING {
        uuid id PK
        uuid client_id FK
        string service_code
        string selected_date
        string selected_time
        string timezone
        string status
        text project_notes
        timestamptz created_at
    }

    PRIVACY_REQUEST {
        uuid id PK
        uuid client_id FK
        string request_type
        string tracking_code UK
        string legal_framework
        text details
        string status
        timestamptz due_date
        timestamptz created_at
    }
```

## 2. Detailed Entity Attributes & Specifications

### 2.1 Entity: `articles` & `article_translations`
- **Purpose:** Manages bilingual SEO thought leadership articles and guides.
- **Attributes:**
  - `id`: UUID (Primary Key).
  - `category_id`: UUID (Foreign Key to `categories.id`, `ON DELETE RESTRICT`).
  - `author_id`: UUID (Foreign Key to `admin_users.id`, `ON DELETE SET NULL`).
  - `is_published`: Boolean (Default: `false`).
  - `published_at`: Timestamp with time zone (nullable).
  - `lang`: String (`fr` or `en`).
  - `slug`: String (Unique per language: `UNIQUE(slug, lang)`).
  - `title`: String (Max 120 chars, for `<title>`).
  - `meta_description`: String (Max 160 chars).
  - `h1`: String (Editorial main heading).
  - `content_markdown`: Text (Sanitized markdown body).
  - `json_ld`: JSONB (Custom Schema.org `Article` / `FAQPage` metadata).

### 2.2 Entity: `client_leads`
- **Purpose:** Stores inquiries from `ContactSection.tsx` and general prospect interactions.
- **Attributes:**
  - `id`: UUID (Primary Key).
  - `full_name`: String (2–100 chars).
  - `email`: String (RFC 5322 format, indexed).
  - `phone`: String (Optional, e.g. international format `+212...`).
  - `website_url`: String (Domain name or full URL).
  - `service_interest`: String (e.g. `seo-technical`, `seo-ecommerce`, `seo-audit`).
  - `status`: Enum (`NEW`, `QUALIFIED`, `CONTACTED`, `PROPOSAL_SENT`, `CLOSED_WON`, `CLOSED_LOST`, `ANONYMIZED`).
  - `consent_granted`: Boolean (Strictly `true` for valid submission).
  - `consent_timestamp`: Timestamp with time zone.
  - `consent_version`: String (`1.0.0`).

### 2.3 Entity: `audit_requests`
- **Purpose:** Stores submissions from `QuickAuditModal.tsx`.
- **Attributes:**
  - `id`: UUID (Primary Key).
  - `client_id`: UUID (Foreign Key to `client_leads.id`).
  - `target_url`: String (Sanitized domain URL).
  - `audit_scores`: JSONB (Parsed Lighthouse / Core Web Vitals diagnostics).
  - `status`: Enum (`PENDING`, `ANALYZED`, `DELIVERED`).

### 2.4 Entity: `bookings`
- **Purpose:** Stores scheduled consultations from `BookCallPage.tsx`.
- **Attributes:**
  - `id`: UUID (Primary Key).
  - `client_id`: UUID (Foreign Key to `client_leads.id`).
  - `service_code`: String (`starter`, `growth`, `enterprise`, `web`).
  - `selected_date`: Date string (`YYYY-MM-DD`).
  - `selected_time`: Time string (`HH:mm`).
  - `timezone`: String (Default: `Africa/Casablanca`).
  - `project_notes`: Text (Brief description of project requirements).
  - `status`: Enum (`SCHEDULED`, `COMPLETED`, `CANCELLED`, `RESCHEDULED`).

### 2.5 Entity: `privacy_requests`
- **Purpose:** Regulatory data subject requests submitted via `PrivacyRequestsPage.tsx`.
- **Attributes:**
  - `id`: UUID (Primary Key).
  - `tracking_code`: String (Unique format `PR-YYYY-NNNN`).
  - `client_id`: UUID (Foreign Key to `client_leads.id`).
  - `request_type`: Enum (`ACCESS`, `RECTIFICATION`, `ERASURE`, `OPPOSITION`).
  - `legal_framework`: Enum (`MAROC_09_08`, `RGPD_EU`, `UK_GDPR`, `CCPA`, `UAE_45_2021`).
  - `due_date`: Timestamp with time zone (Calculated as `created_at + 30 days`).
  - `status`: Enum (`PENDING`, `IN_REVIEW`, `FULFILLED`, `REJECTED`).
