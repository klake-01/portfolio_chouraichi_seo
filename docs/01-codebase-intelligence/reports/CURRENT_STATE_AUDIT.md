# CURRENT STATE AUDIT — Y.CHOURAICHI Portfolio & Admin Ecosystem

**Date:** 2026-11-18 (Revised v2.0 — Final Architecture Corrections)  
**Layer:** L01 — Codebase Intelligence  
**Status:** VERIFIED (Code-Level Evidence Audit)  
**Target Scope:** Existing Repository, Admin Dashboard, Fastify API, PostgreSQL Schema, Routing, and SEO Infrastructure

---

## 1. Executive Summary

Before architecting the **Y.CHOURAICHI SEO Content Management System (CMS)** and the **Decoupled CRM Prospects/Audits Soft-Delete & Bulk-Delete Enhancement**, a complete read-only inspection of the repository (`c:\Users\HP\Documents\GitHub\portfolio_version_2`) was conducted.

The application is a hybrid **React 19 + Vite 8 + Tailwind CSS v4** frontend paired with a containerized **Fastify 5 + Prisma 6 + PostgreSQL 16 + Redis 7** backend orchestrated via Docker Compose and reverse-proxied through Nginx.

---

## 2. Twelve-Point Codebase Audit Findings

### 2.1 Existing Repository Structure
- **Root Frontend (`src/`):**
  - `src/App.tsx`: Root application router, layout shell, lazy-loaded page dispatcher, visitor session tracker, and dynamic JSON-LD injector.
  - `src/router/routeParser.ts` & `src/router/routeMeta.ts`: Deterministic bilingual (`fr` root, `/en/` English) URL parser and SERP metadata manager across 42 routes (62 inventory entries including child silos).
  - `src/pages/admin/AdminDashboardPage.tsx` (1,991 lines): Administration portal with authentication gate, collapsible full-height sidebar, overview SVG charts, prospect registry, quick audits table, attribution funnel, and security settings.
  - `src/components/BrandLogo.tsx`: Official brand mark using `/logo-96.webp` (`public/logo-96.webp`, `public/favicon.ico`, `public/apple-touch-icon.png`).
  - `src/components/ui/Button.tsx`: Canonical button primitive with mint green gradient (`#92CC64`), inset bevel, and spring press physics.
  - `src/utils/visitorTracker.ts`: Client-side session attribution engine recording `landingPage`, `sourcePage`, `referrer`, UTM tags, and `userJourney` breadcrumbs.
- **Backend API (`backend/`):**
  - `backend/src/server.ts`: Fastify 5 bootstrap with `@fastify/helmet`, `@fastify/cors`, `@fastify/cookie`, `@fastify/jwt`, and Redis-backed `@fastify/rate-limit`.
  - `backend/src/plugins/db.ts` & `redis.ts`: Singleton Prisma client and ioredis client.
  - `backend/src/routes/auth.ts`: Argon2id login, logout, session verification (`/api/v1/auth/me`), and password update (`/api/v1/auth/password`).
  - `backend/src/routes/leads.ts`: Public lead ingestion (`POST /api/v1/client-leads`), admin listing (`GET /api/v1/admin/leads`), and status updates (`PATCH /api/v1/admin/leads/:id/status`). **Gap identified:** No soft-delete (`deletedAt`), restore, or permanent delete/bulk-delete endpoints exist yet.
  - `backend/src/routes/audits.ts`: Public quick audit ingestion (`POST /api/v1/quick-audits`), admin listing (`GET /api/v1/admin/audits`), and status updates (`PATCH /api/v1/admin/audits/:id/status`). **Gap identified:** No soft-delete, restore, or bulk-delete endpoints exist yet.
  - `backend/src/routes/analytics.ts`: Anonymous pageview telemetry (`POST /api/v1/analytics/track`), cookie consent logging (`POST /api/v1/analytics/consent`), and admin summary (`GET /api/v1/admin/analytics`).

### 2.2 Current Admin Dashboard Architecture
- Located at `/my-admin-portfolio-dashboard` (`src/pages/admin/AdminDashboardPage.tsx`).
- Uses an application-shell layout (`h-screen w-full flex overflow-hidden bg-[#FAFAF8] text-[#171916] font-sans`).
- Left sidebar (`<aside>`) supports desktop collapse/expand (`isSidebarCollapsed`, `PanelLeftClose` / `PanelLeft`) and mobile off-canvas drawer (`isMobileSidebarOpen`).
- Current 5 navigation tabs:
  1. `overview` ("Vue d'ensemble")
  2. `leads` ("Prospects")
  3. `audits` ("Audits Express")
  4. `analytics` ("Analytique & Attribution")
  5. `settings` ("Paramètres & Sécurité")
- **Architectural Modularity Finding:** `AdminDashboardPage.tsx` is 1,991 lines. All new CMS views must be modularized under `src/pages/admin/cms/` and shared table/modal controls under `src/pages/admin/components/`.Furthermore, **Prospects & Audits Deletion (Track A)** must be treated as a separate, self-contained enhancement track decoupled from **CMS Rollout (Track B)**.

### 2.3 Existing Navigation, Routing & Static Prerendering
- Public navigation (`src/components/Navbar.tsx` and `src/components/Footer.tsx`) links to `/blog/` and `/en/blog/`.
- Build-time static prerendering is handled by `scripts/seoPlugin.ts`, which writes static HTML files into `dist/` during `vite build`.
- In `src/App.tsx` (lines 510–517), `currentRoute === 'blog'` currently renders `<NotFoundPage isBlogComingSoon={true} />`, and sub-routes like `/blog/:slug/` fall through to `route: '404'`.
- **SEO Requirement Identified:** Because CMS articles are published at runtime (not at Vite build time), public `/blog/` and `/blog/:slug/` (plus `/en/blog/` and `/en/blog/:slug/`) require a dedicated **Server-Side HTML Prerender / Dynamic SSR + Sitemap Generator** so crawlers receive full semantic HTML, canonicals, JSON-LD, and bidirectional `hreflang` tags immediately upon publication.

### 2.4 Current Authentication System
- Stateful HTTP-only signed cookie (`session_token`) containing a JWT signed with `JWT_SECRET` (7-day expiration).
- Passwords hashed using **Argon2id** (`memoryCost: 65536`, `timeCost: 3`).
- Role enum in Prisma (`Role`: `ADMIN`, `EDITOR`).
- **Decision:** Keep 100% of this authentication system unchanged. Extract a reusable Fastify preHandler hook (`requireAdminAuth`) for all admin routes.

### 2.5 Current PostgreSQL Database & Schema
- Engine: `postgres:16-alpine` container (`portfolio_postgres` on port `5432`, database `portfolio_db`).
- Current `backend/prisma/schema.prisma` defines 5 models:
  1. `AdminUser` (`admin_users`)
  2. `ClientLead` (`client_leads`)
  3. `AuditInquiry` (`audit_inquiries`)
  4. `PageAnalyticsEvent` (`page_analytics_events`)
  5. `ConsentLog` (`consent_logs`)

### 2.6 Existing Design System & Styling
- Governed by `DESIGN.md`, `PRODUCT.md`, and `src/index.css` (Tailwind CSS v4).
- Core tokens: Canvas `#FAFAF8` (`#F8F9F6`), Surface `#FFFFFF`, Primary Ink `#171916` (`#191B19`), Secondary Ink `#525650`, Primary Green `#92CC64` (`#91CC63`), Deep Forest `#276A3C`, Soft Mint `#EBF6E4`, Border `#E8EAE5` (`#E7EBE3`).
- Strict rules: Light mode only in admin, zero emojis anywhere, standard Lucide icons only, 0px horizontal overflow across all viewports.

---

## 3. Current-State Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["Browser Client (Public & Admin)"]
        PublicUI["Public Portfolio (42 Static Routes)\nReact 19 + Tailwind v4"]
        AdminUI["Admin Dashboard (/my-admin-portfolio-dashboard)\nAdminDashboardPage.tsx (1,991 lines)"]
        Tracker["Visitor Attribution Engine\nvisitorTracker.ts (sessionStorage)"]
    end

    subgraph Edge["Docker Container: portfolio_frontend (Port 3000)"]
        Nginx["Nginx 1.27 Alpine\nStatic HTML/Assets + Reverse Proxy (/api/*)"]
    end

    subgraph Backend["Docker Container: portfolio_backend (Port 4000)"]
        Fastify["Fastify 5 API Server\nHelmet + CORS + Cookie + JWT + RateLimit"]
        AuthRoute["/api/v1/auth/*\n(Argon2id + HTTP-only JWT)"]
        LeadRoute["/api/v1/client-leads\n/api/v1/admin/leads"]
        AuditRoute["/api/v1/quick-audits\n/api/v1/admin/audits"]
        AnalyticsRoute["/api/v1/analytics/*\n/api/v1/admin/analytics"]
    end

    subgraph DataLayer["Persistence Containers"]
        Postgres[("PostgreSQL 16 (portfolio_postgres:5432)\nadmin_users | client_leads\naudit_inquiries | page_analytics_events\nconsent_logs")]
        Redis[("Redis 7 (portfolio_redis:6379)\nRate Limit Counters & Ephemeral Cache")]
    end

    PublicUI --> Tracker
    PublicUI --> Nginx
    AdminUI --> Nginx
    Nginx -->|Static SSG Files| PublicUI
    Nginx -->|Proxy /api/v1/*| Fastify
    Fastify --> AuthRoute
    Fastify --> LeadRoute
    Fastify --> AuditRoute
    Fastify --> AnalyticsRoute
    AuthRoute --> Postgres
    LeadRoute --> Postgres
    AuditRoute --> Postgres
    AnalyticsRoute --> Postgres
    Fastify --> Redis
```

---

## 4. Reuse vs. Enhancement vs. Creation Matrix

| Component / Layer | Status | Action Plan |
|---|---|---|
| **Authentication (`auth.ts`, `AdminUser`)** | Exists & Verified | **Reuse 100%**. Extract `requireAdminAuth` preHandler middleware for all protected routes. |
| **Brand Logo & Favicon (`BrandLogo.tsx`, `index.html`)** | Exists | **Reuse & Polish**. Ensure `<BrandLogo />` and favicon metadata remain consistent across admin and public article views. |
| **CRM Leads & Audits Deletion (Track A)** | Exists (Read + Status Change only) | **Separate Enhancement Track**. Add nullable `deletedAt` soft-delete column, Trash ("Corbeille") filter view, 1-click Restore, and explicit Permanent Purge (single & bulk). |
| **Admin Sidebar Navigation** | Exists (5 flat items) | **Enhance**. Preserve existing 5 items and add expandable `ARTICLES & CONTENU` principal navigation group with 8 sub-sections. |
| **Authoritative SEO Inventory (`inventory.json`)** | Exists (62 pages) | **Reuse & Seed into `site_pages`**. Seed the dedicated `site_pages` table directly from `docs/04-seo-engineering/inventory/inventory.json` (kept strictly separate from `internal_links` graph edges!). |
| **Bilingual Translation Groups** | Does Not Exist | **Create `translation_groups`**. Link French (`fr`) and English (`en`) `Article` records cleanly for bidirectional `hreflang` and localized slugs. |
| **Dedicated 301 Redirect Engine** | Only Static Nginx Rules Exist | **Create `url_redirects` Table & Middleware**. Serve real HTTP 301 redirects whenever a published article's slug changes, with automatic redirect chain flattening. |
| **Rich Text Editorial Workspace** | Does Not Exist | **Create**. Build 3-panel Tiptap-based editor with asynchronous **IndexedDB** local recovery + debounced PostgreSQL autosave and revision history. |
| **AI Content Studio (OpenRouter & Gemini)** | Does Not Exist | **Create**. Build backend provider adapter with live server-side zero-cost validation (`cost = 0`), zero paid fallbacks, and quota recovery. |
| **Public Blog SSR/Prerender & Dynamic Sitemap** | Currently Placeholder (`NotFoundPage`) | **Create**. Fastify SSR/HTML Prerender engine delivering full crawlable HTML, canonicals, JSON-LD, `hreflang`, and dynamic `/sitemap-articles.xml`. |
