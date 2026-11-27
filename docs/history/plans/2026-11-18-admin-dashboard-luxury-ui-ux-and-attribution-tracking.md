# Plan: Admin Dashboard Luxury UI/UX Overhaul & Visitor Journey Attribution Tracking

Date: 2026-11-18 · Status: IMPLEMENTED & VERIFIED · Playbook: new · Mode: task
Scope: Admin Dashboard (`/my-admin-portfolio-dashboard`), Fastify Backend (`backend/src/`), Database Schema (`prisma/schema.prisma`), Client Tracking (`src/utils/visitorTracker.ts`)
Layers: L05 Design System, L03 Backend & Data Engineering, L06 Performance & Quality

---

## 1. Executive Summary & Problem Analysis

Based on the 4 user-provided screenshots and feedback:
1. **Visual & UX Polish**: The current dashboard is functional but basic (flat table rows, minimal data hierarchy, plain modal, no filtering, no search). It needs to match the luxury minimalist aesthetic of the main site (`#FAFAF8` canvas, brand green accents `#276A3C`/`#92CC64`, crisp micro-typography, tabular numbers, and fluid micro-animations).
2. **Visitor Action Tracking & Lead Attribution**: Currently, leads only capture form inputs (`fullName`, `email`, `phone`, `company`, `serviceInterest`, `message`). The admin has no visibility into:
   - Which exact page the prospect was on when they submitted the lead (`sourcePage`).
   - Where the user came from originally (`referrer`, Google Organic, LinkedIn, Direct).
   - The first landing page of their session (`landingPage`).
   - Campaign parameters (`utm_source`, `utm_medium`, `utm_campaign`).
   - Their journey history (the sequence of pages visited prior to converting).
3. **Information Organization & Actions**:
   - The modal needs to present complete prospect telemetry (contact info with 1-click copy, attribution tags, journey breadcrumb, message container, status changer, and email reply action).
   - Fast search & filtering (filter by status, service, search by prospect name/company/email).
   - Container health and server latency telemetry in the settings tab.

---

## 2. Invariants & Guardrails

- **Zero Emojis**: Strictly prohibited in dashboard UI and copy.
- **Strict 0px Horizontal Overflow**: Tested across mobile (320px–412px), tablet (768px), and desktop (1280px).
- **Privacy Compliance (CNDP & GDPR)**: Visitor journey tracking stored in session/database without third-party surveillance cookies; IP hashed via SHA-256 HMAC.
- **Backward Compatibility**: Existing database records without attribution data must display gracefully as "Accès direct" or "Page standard".
- **Performance Budget**: Client tracker must run asynchronously with zero main-thread blocking (< 2ms execution time).

---

## 3. Architecture & Section-by-Section Plan

### A. Visitor Journey & Attribution Engine (`src/utils/visitorTracker.ts`)
- Capture upon session initiation (stored in `sessionStorage`):
  - `landingPage`: initial entry URL.
  - `referrer`: `document.referrer` normalized (e.g. Google, LinkedIn, Direct).
  - UTM parameters: `utm_source`, `utm_medium`, `utm_campaign`.
- Capture upon route change:
  - Maintain an array of visited URLs in session (max 10 steps to prevent memory bloat).
  - Fire asynchronous telemetry ping to `POST /api/v1/analytics/track`.
- Helper function `getVisitorAttribution()`:
  - Returns `{ sourcePage: window.location.pathname, referrer, landingPage, utmSource, utmMedium, utmCampaign, journeyHistory }`.
- Connect into `BookCallPage.tsx`, `QuickAuditModal.tsx`, and `ContactSection.tsx`.

### B. Database Schema & Backend Expansion (`prisma/schema.prisma` & `backend/src/routes/`)
- Add attribution fields to `ClientLead`:
  - `sourcePage`: `String? @map("source_page") @db.VarChar(255)`
  - `referrer`: `String? @db.VarChar(255)`
  - `landingPage`: `String? @map("landing_page") @db.VarChar(255)`
  - `utmSource`: `String? @map("utm_source") @db.VarChar(100)`
  - `utmMedium`: `String? @map("utm_medium") @db.VarChar(100)`
  - `utmCampaign`: `String? @map("utm_campaign") @db.VarChar(100)`
  - `userJourney`: `Json? @map("user_journey")`
- Add attribution fields to `AuditInquiry`:
  - `sourcePage`: `String? @map("source_page") @db.VarChar(255)`
  - `referrer`: `String? @db.VarChar(255)`
- Update Fastify Zod schemas in `backend/src/routes/leads.ts` and `audits.ts` to accept and persist these fields.
- Run `npx prisma db push` inside Docker to migrate PostgreSQL schema without data loss.

### C. Admin Dashboard UI/UX Overhaul (`src/pages/admin/AdminDashboardPage.tsx`)
1. **Top Header & Status Bar**:
   - Sleek glass surface (`bg-white/90 backdrop-blur-md border-b border-[#E8EAE5]`).
   - Active system status pill: `🟢 Fastify 5 + PostgreSQL 16 Opérationnel`.
   - Elevated tab buttons with brand green active indicator (`#276A3C`/`#92CC64`).
   - Quick action pills: "Site Public", "Actualiser", "Déconnexion".

2. **Section 1: Vue d'ensemble (Overview)**:
   - 4 Luxury Bento KPI Cards with tabular numerals, icons, and micro-context:
     - *Demandes de Contact* (Count, new badge, readiness).
     - *Diagnostics SEO 5-Points* (Count, pending vs analyzed).
     - *Pages Vues & Portée* (Total telemetry events, privacy compliant).
     - *Taux de Consentement RGPD/CNDP* (Percentage acceptance).
   - **Top Conversion Pages Breakdown**: Table or visual list showing which pages produced the most leads (e.g. `/web-development/creation-site-ecommerce/`, `/seo/audit-seo/`).
   - **Recent Activity Stream**: Unified feed of the latest leads and audits with relative timestamps.

3. **Section 2: Prospects (Leads Management)**:
   - Search & Filter Toolbar:
     - Search input (live text filtering by prospect name, email, company).
     - Status Filter Tabs (`Tous`, `NOUVEAU`, `QUALIFIÉ`, `CONTACTÉ`, `CONVERTI`, `ARCHIVÉ`).
     - Service Filter dropdown.
   - Luxury Data Table:
     - Columns: Date, Prospect & Entreprise, Page Source & Provenance, Service Demandé, Statut (interactive color chip), Actions.
     - Hover row physics (`hover:bg-[#FAFAF8]`).
   - **Elite Prospect Details Drawer / Modal**:
     - Header: Prospect name, company, date, status chip.
     - Section A (Coordonnées): Email (with 1-click copy), Phone (with copy & call button), Company website.
     - Section B (Parcours & Attribution):
       - Exact Page Source with direct link.
       - Referrer origin badge (Google, Direct, etc.).
       - Visual Step-by-Step User Journey (`/` → `/web-development/` → `/creation-site-ecommerce/`).
     - Section C (Message): Formatted quote block with clear typography.
     - Section D (Actions): Status changer, direct "Répondre par Email" with mailto generator.

4. **Section 3: Audits Express**:
   - Filter toolbar (status: `Tous`, `PENDING`, `ANALYZED`, `DELIVERED`).
   - Table with clickable target URLs, prospect email, source page, and status.
   - Quick Audit Details Modal with simulated Core Web Vitals telemetry scores (LCP, CLS, Mobile Ready, Schema detected).

5. **Section 4: Paramètres & Sécurité**:
   - Password update with strength meter (Argon2id).
   - Live Infrastructure & Container Diagnostic widget (Fastify ping, PostgreSQL query latency, Redis memory status).

---

## 4. Execution Workflow

```mermaid
flowchart TD
    A["1. Create Client Visitor Attribution Tracker (visitorTracker.ts)"] --> B["2. Update Prisma Schema (ClientLead & AuditInquiry attribution fields)"]
    B --> C["3. Update Fastify Routes (leads.ts & audits.ts Zod contracts)"]
    C --> D["4. Push DB Schema in Docker (npx prisma db push) & rebuild backend"]
    D --> E["5. Overhaul AdminDashboardPage.tsx (Luxury Bento, Filters, Details Modal, Attribution)"]
    E --> F["6. Connect BookCallPage.tsx & QuickAuditModal.tsx to send attribution"]
    F --> G["7. Type check (tsc), build (vite), and hot deploy to Docker"]
    G --> H["8. Run automated Playwright E2E suite verifying attribution & UI"]
    H --> I["9. Update docs & validate_docs.py (19/19 checks)"]
```

---

## 5. Verification Plan

- **Playwright Test Suite (`scratch/test_admin_attribution_and_ui.cjs`)**:
  - Simulate visitor session: visit `/`, navigate to `/web-development/creation-site-ecommerce/`, submit contact inquiry.
  - Login to Admin Dashboard.
  - Verify that the new lead displays the exact source page (`/web-development/creation-site-ecommerce/`) and navigation path.
  - Verify search filtering by lead name and status filter switching.
  - Verify modal opening with full attribution details and 1-click copy.
  - Verify mobile responsiveness (0px overflow on 320px–1280px).
  - Capture desktop and mobile screenshots of the enhanced dashboard.
