# Data Flow Architecture

**Last verified:** 2026-11-14

## 1. End-to-End Data Flow Diagram

```mermaid
sequenceDiagram
    autonumber
    actor User as Client Browser
    participant HTML as Prerendered Static HTML
    participant App as src/App.tsx
    participant Store as src/data/portfolioData.ts
    participant Serv as src/services/consentManager.ts
    participant Page as src/pages/*Page.tsx

    User->>HTML: 1. Request URL (e.g. /seo/audit-seo)
    HTML-->>User: 2. Return pre-rendered DOM, CSS & WebP
    Note over User: Sub-second FCP & LCP achieved

    User->>App: 3. Hydrate React root
    App->>Serv: 4. Check & initialize consent defaults
    App->>Store: 5. Query localized content records
    App->>Page: 6. Mount page view passing props (lang, content)
    Page-->>User: 7. Interactive UI ready with spring animations
```

## 2. Data Sources & Storage

### 2.1 Static In-Memory Stores
1. `src/data/portfolioData.ts` (74KB+):
   - Master dictionary with bilingual strings, project case studies, client testimonials, and FAQ records.
   - Read directly by `src/App.tsx` and child sections.
2. `src/data/pricingConfig.ts`:
   - Structured pricing packages, deliverable checklists, and optional add-on scopes.
   - Read by `PricingPage.tsx` and `ConsultingPricingPage.tsx`.
3. `src/data/bookingConfig.ts`:
   - Call formats, durations, preparatory checklists, and calendar constraints.
   - Read by `BookCallPage.tsx`.

### 2.2 Client-Side Persistent Storage (`localStorage`)
- `yc_cookie_consent_v1`: JSON string storing user consent preferences, categories, version, and timestamp.
- `yc_lang_choice`: User's explicit language preference (`fr` or `en`).

## 3. Absence of Dynamic Database
- The application currently performs zero runtime database reads or writes.
- Benefits: Zero cold starts, 0% database connection drop risk, lightning-fast TTFB, infinite CDN scalability, and zero SQL injection attack surface.
- Trade-off: Content updates require a Git commit and Vite build.

## 4. Future API & Database Integration Points
When dynamic capabilities are needed:
1. Form submission endpoints (e.g. `/api/quick-audit`, `/api/contact`) can post to an isolated serverless function or containerized API service without changing the static frontend architecture.
2. An external headless CMS or admin dashboard can push updates via webhooks triggering an automated build pipeline.
