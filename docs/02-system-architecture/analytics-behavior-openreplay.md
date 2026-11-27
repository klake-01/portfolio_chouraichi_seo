# Analytics & Behavior: OpenReplay integration (audit, plan, decisions)

Status: implemented in this repository (application side). OpenReplay itself must be installed on the
production server (see §5); it cannot be validated from the development machine.
Date: 2026-11-26. Decisions confirmed by the owner:

| Question | Decision |
|---|---|
| Where OpenReplay runs | Same server as the website, isolated stack, own subdomain |
| When tracking/recording starts | Only after the visitor accepts the "analytics" consent category |
| Source of admin numbers | First-party event store (extended `page_analytics_events`) + links to OpenReplay replays/heatmaps |

---

## 1. Codebase audit (actual architecture)

| Layer | Reality in the repo |
|---|---|
| Frontend | React 19 + TypeScript, Vite 8, Tailwind 4; custom router `src/router/routeParser.ts` (`parseRoute`, popstate + `history.pushState`), prerendered static HTML per route (`scripts/seoPlugin.ts`) |
| Backend | Fastify 5 (`backend/src/server.ts`), Zod validation, routes per domain in `backend/src/routes/*` |
| Auth | Admin JWT in `session_token` cookie; `requireAdminAuth` preHandler (`backend/src/middleware/authGuard.js`). `GET /api/v1/admin/analytics` re-implements the check inline |
| Database | PostgreSQL 16 + Prisma 6; schema applied with `prisma db push` at container start (`backend/docker-entrypoint.sh`), no migration files |
| Admin | Single SPA page `src/pages/admin/AdminDashboardPage.tsx` with `activeTab` state, sidebar groups (primary items, "Articles & Contenu" group, settings); deep links via `?cmsTab=` |
| Design system | Tokens in `src/index.css` + `DESIGN.md` (mint #92CC64, forest #276A3C, obscure #171B19), lucide icons, Radix Dialog/Accordion, shared `BTN_*` classes |
| Docker | `docker-compose.yml`: frontend (nginx, :3000), backend (:4000), postgres (:5432), redis (:6379), one bridge network. No TLS, no reverse proxy beyond nginx, no Cloudflare Tunnel config in the repo |
| Config/secrets | Secrets inline in `docker-compose.yml`; `server.ts` falls back to hardcoded JWT/cookie secrets |

## 2. Existing tracking system report

| Area | Existing implementation | Files | Problems | Required changes |
|---|---|---|---|---|
| Page tracking | `recordPageView()` POSTs `{path, referrer}` to `/api/v1/analytics/track`; stored with hashed IP + UA | `src/utils/visitorTracker.ts`, `src/App.tsx`, `backend/src/routes/analytics.ts` | Sent **without consent** (consent manager not consulted); effect keyed on `[lang, route]` so navigating between two blog articles records nothing; no session/visitor id, so no sessions, uniques, duration or journeys; bots counted | Route through the consent-gated tracking service; dedupe per path; session + visitor ids; bot filter |
| Custom events | None, except article CTA clicks (`sendBeacon('/api/v1/public/cta-click')` increments `cta_templates.click_count`) | `BlogArticlePage.tsx`, `cmsCta.ts` | Only a counter, no page/session context | Central taxonomy; CTA clicks become `cta_click` events (template counter kept) |
| Admin analytics | "Analytique & Attribution" tab: total pageviews, leads, audits, consents | `AdminDashboardPage.tsx` | "Trafic Organique" shows *all* pageviews; "Taux d'activation élevé" is hardcoded text; no date range | Replaced by the **Analytics & Behavior** section |
| Conversion tracking | Leads/audits store `sourcePage`, `referrer`, `landingPage`, UTM, journey from sessionStorage | `BookCallPage.tsx`, `QuickAuditModal.tsx`, `leads.ts`, `audits.ts` | No link to a session/replay; Quick Audit fires and forgets (no success check) | Success-only conversion events; `analyticsSessionId` on leads and audits |
| SEO analytics | `site_pages` (type, cluster, primary keyword), `gsc_performance` table | `schema.prisma`, `cmsSeo.ts`, `keywordInsights.ts` | `gsc_performance` has **0 rows**: no Search Console ingestion exists | Page analytics joined with `site_pages`/articles; GSC columns shown when data exists, never invented |
| GA / GTM / pixels | Google Consent Mode v2 *defaults* only (`gtag` stub) | `consentManager.ts` | No GA/GTM script is ever loaded: the stub is dead code (harmless) | None (not a second tracker) |
| Database | `page_analytics_events(path, referrer, user_agent, ip_hash)`, `consent_logs` | `schema.prisma` | Too thin for sessions/events | **Extend** the same table (no second store) |
| Docker | 4 services | `docker-compose.yml` | No place for an 8 GB analytics stack | OpenReplay as a separate stack (its own installer), not merged into this compose file |

## 3. OpenReplay feature and compatibility report (verified on docs.openreplay.com)

| Topic | Fact | Consequence here |
|---|---|---|
| Deployment | Docker Compose install via `scripts/docker-compose/docker-install.sh` with `DOMAIN_NAME`; labelled **experimental**; "cannot run in local"; Ubuntu 20.04 LTS, public IP, domain, HTTPS required | Installed on the production server, not in this compose file |
| Resources | Minimum 2 vCPU, 8 GB RAM, 50 GB disk (t3.large class) | Server must have 8 GB free on top of the site |
| SDK | `@openreplay/tracker` (19.2.0, pairs with backend 1.28). `new Tracker({ projectKey, ingestPoint })`, `start(opts?) → Promise<{success, sessionID, …}>`, `stop()`, `event(key, payload?, issue?)`, `setUserID(id)`, `setMetadata(key, value)` (keys must be declared in the project), `getSessionURL({withCurrentTime?})`, `isActive()` | Wrapped in one service; lazy-loaded only after consent |
| Privacy defaults | `defaultInputMode` 2 (inputs ignored), `obscureTextEmails`/`obscureInputEmails`/`obscureInputNumbers` true, `respectDoNotTrack` false | We keep inputs ignored, add `obscureTextNumbers`, `respectDoNotTrack: true`, `network.capturePayload: false`, URL sanitizer drops query strings except UTM |
| Heatmaps | Click maps per URL (contains / starts with / ends with), date range, filters; **scroll heatmaps not documented** | Click heatmaps viewed in OpenReplay; scroll depth computed from our `scroll_depth` events |
| Funnels / Journeys | Available in OpenReplay Product Analytics (Journeys = former Path Analysis) | Our admin computes funnels/journeys from first-party events; OpenReplay remains the replay/heatmap tool |
| Public API | v2: `POST /v2/api/public/:projectKey/users/:userId/sessions`, `POST …/sessions/:sessionId/events`, Bearer **organization API key** | No aggregate API: admin numbers cannot come from OpenReplay |
| Reverse proxy | Pass `X-Forwarded-For`/`X-Forwarded-Proto`, SSL required; public paths `/ingest`, `/api`, `/v2/api`, `/static`, `/script`, … | Subdomain `replay.<domain>` proxied to the stack |
| Retention | Session metadata kept in its Postgres; recordings expired after **180 days** (minio lifecycle); `openreplay --cleanup N` documented for the Kubernetes install | Our events retention configurable (default 395 days), recordings follow OpenReplay's policy |
| Upgrades | `git clone --depth 1 …/openreplay; cd scripts/docker-compose; bash upgrade.sh /path/to/common.env` | Documented in §5 |
| Backups | Not documented officially | Our own procedure (§5) |

## 4. Architecture

```
Browser ── consent "analytics" granted? ── no → nothing sent, nothing recorded
                │ yes
                ├─ src/analytics/analytics.ts (single service)
                │    ├─ first-party events → POST /api/v1/analytics/collect (batched, sendBeacon on pagehide)
                │    └─ OpenReplay tracker (lazy import) → https://replay.<domain>/ingest
                ▼
Fastify  /api/v1/analytics/collect → page_analytics_events (extended)  ← leads/audits carry analyticsSessionId
         /api/v1/admin/behavior/*  (requireAdminAuth) → overview, pages, sessions, journeys, events,
                                                       conversions, funnels CRUD + evaluation, heatmap data, settings
Admin    "Analytics & Behavior" group → 8 views; "Voir le replay" / "Ouvrir les heatmaps" open OpenReplay
```

Pure computation (sessions, funnels, journeys, metrics) lives in `backend/src/utils/behaviorMetrics.ts`, unit-tested.

## 5. Docker deployment architecture (same server, isolated stack)

- OpenReplay is installed with its **own** installer/compose project (`docker-install.sh`), never merged into
  this repo's `docker-compose.yml`. Its containers, volumes and network stay separate.
- The website nginx/Cloudflare keeps ports 80/443; OpenReplay's own reverse proxy is moved to internal ports and
  `replay.<domain>` is routed to it (see `deploy/openreplay/README.md` for the exact steps, the Cloudflare
  Tunnel ingress example and what to verify after install, since the Docker install's ports are not documented).
- Website ↔ OpenReplay: only the browser talks to `replay.<domain>/ingest`; the backend stores the replay URL
  given by the tracker and optionally calls the v2 API with `OPENREPLAY_API_KEY`.
- Env: frontend build `VITE_OPENREPLAY_PROJECT_KEY`, `VITE_OPENREPLAY_INGEST_POINT`; backend
  `OPENREPLAY_DASHBOARD_URL`, `OPENREPLAY_PROJECT_KEY`, `OPENREPLAY_API_KEY` (secret, never sent to browsers).
- Backups: `deploy/openreplay/backup.sh` (pg_dump of OpenReplay's Postgres + mirror of its object storage),
  plus the existing app database dump.

## 6. Admin navigation

Sidebar group **ANALYTICS & BEHAVIOR** (replaces the "Analytique & Attribution" tab):
Vue d'ensemble · Pages · Sessions · Heatmaps · Funnels · Parcours · Événements · Conversions · Réglages.
Deep link: `?cmsTab=behavior-<view>`.

## 7. Event taxonomy (single source: `src/analytics/events.ts`)

| Category | Events | Conversion? |
|---|---|---|
| navigation | `page_view`, `navigation_click`, `internal_link_click`, `outbound_link_click` | no |
| landing | `hero_cta_click`, `cta_click`, `section_view`, `scroll_depth` (25/50/75/90), `service_view` | no |
| conversion | `contact_form_start`, `contact_form_submit`, `contact_form_success`, `audit_request_success`, `whatsapp_click`, `email_click`, `phone_click`, `consultation_request` | success events + contact clicks (clicks flagged *intent*, successes flagged *conversion*) |
| content | `blog_article_view`, `blog_article_read` (75 % scrolled or 60 s), `download_click`, `resource_view` | no |
| portfolio | `portfolio_project_view`, `portfolio_project_click`, `case_study_view`, `case_study_open` | no (reserved: no portfolio/case-study pages exist yet) |

Every event carries: path, page type, language, canonical, title, session id, visitor id, source (organic,
direct, referral, social, campaign), UTM, device, browser. SEO cluster and keyword are joined server-side
from `site_pages`/articles (never sent from the browser).

## 8. Database changes (Prisma, `db push`)

- `page_analytics_events` **extended**: `event_name` (default `page_view`, existing rows become page views),
  `category`, `session_id`, `visitor_id`, `page_type`, `language`, `title`, `source`, `utm_*`, `device`,
  `browser`, `properties` JSON, `is_conversion`, `replay_url`; indexes on (created_at), (session_id), (event_name, created_at), (path).
- `analytics_funnels` (name, steps JSON, filters JSON, created/updated).
- `analytics_settings` (singleton: retention days, OpenReplay dashboard URL, engagement threshold).
- `client_leads.analytics_session_id`, `audit_inquiries.analytics_session_id`.
- No copy of OpenReplay sessions or recordings.

## 9. API design

Public: `POST /api/v1/analytics/collect` `{ consent: true, events: AnalyticsEventInput[] (≤ 25) }` → 204; rate limited, bots dropped, IP hashed. `/api/v1/analytics/track` kept as a thin alias for old clients.

Admin (all `requireAdminAuth`, query `from`, `to` ISO dates, optional `source`, `pageType`, `device`):
`GET /api/v1/admin/behavior/overview`, `/pages`, `/pages/detail?path=`, `/sessions`, `/sessions/:id`,
`/journeys`, `/events`, `/conversions`, `/heatmaps?path=`, `GET|POST /funnels`, `PUT|DELETE /funnels/:id`,
`GET /funnels/:id/evaluate`, `GET|PUT /settings`. Responses `{ success, data }` like every other route.

## 10. UI/UX plan

Light, minimal, the CMS's own patterns: one date-range + comparison bar shared by every view, KPI row with
definitions in tooltips (`title`), one trend chart (SVG, no chart library), dense tables with filters, empty
states that say what is missing (no consent yet, OpenReplay not configured, Search Console not connected).

## 11. Security and privacy

Admin endpoints behind `requireAdminAuth`; OpenReplay org API key server-side only; project key is public by
design. Tracking off until consent; consent withdrawal stops OpenReplay and the event queue; inputs ignored,
emails/numbers obscured, `respectDoNotTrack`, no network payloads, query strings stripped from recorded URLs
(UTM kept in our events only); IPs never stored (HMAC); visitor id is random and only set after consent;
retention purge job. Privacy policy must name OpenReplay (self-hosted, processor = site owner) and the 180-day
recording retention; Loi 09-08 requires the CNDP declaration of this processing.

## 12. Testing strategy

Unit (Vitest): consent gating, dedupe, auto-capture classification, taxonomy integrity, source/device parsing.
Unit (node:test in the backend image): session building, engagement, funnels, journeys, collect validation.
Integration (live stack): consent → events → admin endpoints; no data without consent; 401 without auth.
OpenReplay replay/heatmap checks: on the production server after install (checklist in `deploy/openreplay/README.md`).

## 13. Roadmap

1. Tracking service + taxonomy + consent gating (frontend). 2. Schema + collect endpoint + retention job.
3. Metrics engine + admin API + tests. 4. Admin section (8 views). 5. Lead/audit linkage.
6. Deployment kit for OpenReplay. 7. GSC ingestion (separate project: needs a Google Cloud service account).

## 14. Files

New: `src/analytics/{events,analytics,autoCapture}.ts`, `src/pages/admin/behavior/*`,
`backend/src/routes/behavior.ts`, `backend/src/utils/behaviorMetrics.ts`, `backend/src/tests/behaviorMetrics.test.ts`,
`tests/unit/analytics.test.ts`, `deploy/openreplay/*`. Changed: `src/App.tsx`, `src/utils/visitorTracker.ts`,
`src/pages/BookCallPage.tsx`, `src/components/QuickAuditModal.tsx`, `src/pages/BlogArticlePage.tsx`,
`src/pages/admin/AdminDashboardPage.tsx`, `backend/prisma/schema.prisma`, `backend/src/routes/{analytics,leads,audits}.ts`,
`backend/src/server.ts`, `package.json`, `.env.example`.
