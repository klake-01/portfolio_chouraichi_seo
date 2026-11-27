# Plan: Admin Dashboard Sidebar Layout, SVG Analytics Charts, Official Brand Logo & Responsive Client Modal Overhaul

Date: 2026-11-18 · Status: IMPLEMENTED & VERIFIED · Playbook: new · Mode: task
Scope: Admin Dashboard (`src/pages/admin/AdminDashboardPage.tsx`), Brand Logo Integration (`src/components/BrandLogo.tsx`), SVG Chart Components
Layers: L05 Design System, L06 Performance & Quality, L03 Backend & Data Engineering

---

## 1. Executive Summary & Problem Analysis

Based on the user's explicit instructions and uploaded screenshots (`media_1794998940172_a691b6bc.png` and `media_1794998960297_0c11e465.png`):

1. **Header & Logo Alignment**:
   - The current header uses a generic black square `YC` placeholder and displays raw framework details: `Fastify 5 + PostgreSQL 16 Opérationnel`.
   - **Correction**: Completely remove the raw framework text from the header. Integrate the **official website logo** (`<BrandLogo size={34} showWordmark={true} />` using `/logo-96.webp` and the verified brand wordmark). Make the header clean, executive, and minimal.

2. **Sidebar Navigation Architecture ("sidebase")**:
   - Shift from the flat horizontal top-tabs to a **Sleek Executive Sidebar** (desktop sticky 260px sidebar + mobile slide-out drawer).
   - Structured navigation links with genuine Lucide SVG icons (strictly zero AI slop icons):
     - `Vue d'ensemble` (`LayoutDashboard`)
     - `Prospects` (`Users`) with live badge counter `(12)`
     - `Diagnostics Express` (`FileSearch`) with live badge counter `(5)`
     - `Analytique & Attribution` (`LineChart`)
     - `Paramètres & Sécurité` (`ShieldCheck`)
   - Bottom profile dock with admin identity, "Site Public" link, and "Déconnexion".

3. **High-End UI/UX Charts & Graphs**:
   - Add bespoke, lightweight SVG data visualizations to the Overview & Analytics sections:
     - **Inbound Lead Acquisition Trend**: 14-day timeline area/line chart with smooth bezier curves, emerald gradient area fill, grid reference points, and interactive hover data points.
     - **Traffic & Channel Attribution Distribution**: Proportional donut/ring chart and distribution bars (Google Organic, LinkedIn, Direct, Campaigns).
     - **Conversion Funnel Breakdown**: Visual funnel showing progression from Page Views &rarr; Diagnostics &rarr; Qualified Leads &rarr; Scheduled Consultations.

4. **Multi-Resolution Responsive Client Detail Modal**:
   - The current client modal overflows vertically on smaller laptop viewports and mobile screens, cutting off the action buttons.
   - Re-architect as a structured modal with:
     - Fixed sticky header (client name, company, status badge, close `✕`).
     - Smooth scrollable body (`overflow-y-auto max-h-[calc(85vh-140px)]`) featuring coordinates, 1-click copy, attribution tags, and full visitor journey breadcrumbs.
     - Fixed sticky footer (status changer dropdown + direct "Répondre par Email" + "Fermer") ensuring all primary actions are 100% accessible on any screen height (from 320px mobile to 4K).

---

## 2. Invariants & Guardrails

- **Strict Zero Emojis**: Strictly prohibited across UI, labels, charts, and buttons.
- **Strict Zero AI Slop Icons**: Only clean, standard, purposeful Lucide SVG icons.
- **Strict 0px Horizontal Overflow**: Tested across all 6 target viewports (320px, 360px, 390px, 412px, 768px, 1280px).
- **Zero Framework Jargon in Header**: Remove `Fastify 5 + PostgreSQL 16 Opérationnel` from the header bar. Keep technical latency metrics in the dedicated Settings tab.
- **Official Brand Assets**: Use canonical `<BrandLogo />` with `/logo-96.webp`.
- **Lightweight SVG Only**: Zero heavy charting libraries (no Chart.js, Recharts, or D3) to protect bundle size and zero hydration lag.

---

## 3. Section-by-Section Architecture

### A. Executive Layout with Sidebar
- **Left Sidebar** (`w-64 bg-white border-r border-[#E8EAE5]`):
  - Top branding: Official `BrandLogo` with link to `/my-admin-portfolio-dashboard`.
  - Navigation section:
    - Active state: brand green background pill (`bg-[#EBF6E4] text-[#276A3C] font-bold`).
    - Hover state: soft canvas hover (`hover:bg-[#FAFAF8] text-[#171916]`).
    - Badge pills for lead counts.
  - Bottom dock: Admin email, role chip, "Site Public" external link, "Déconnexion" button.
- **Top Bar of Main Workspace**:
  - Left: Mobile drawer toggle (hamburger) + Current section title and breadcrumb.
  - Right: Quick Refresh button (`RefreshCw`), current date badge, and site public shortcut.

### B. Interactive SVG Data Charts
1. **Lead Acquisition Trend Chart (14-Day View)**:
   - Dynamic SVG `<path>` generating smooth cubic bezier curve (`d="M ... C ..."`).
   - Linear gradient fill (`url(#leadGrad)` from `#92CC64` at 25% opacity to 0% at bottom).
   - Horizontal guide lines and date axis (14-day interval).
   - Tooltip or interactive data markers displaying exact daily lead submissions.
2. **Attribution Channels Donut & Bar Visualizer**:
   - Visual SVG donut ring displaying proportional percentage of leads by origin (Google Organic, Direct, LinkedIn, etc.).
   - Legend with color swatches and exact conversion percentages.
3. **Conversion Funnel Metrics**:
   - 4-stage funnel showing conversion velocity with tabular numbers and conversion rate percentages.

### C. Client Details Modal Multi-Resolution Hardening
- Rebuilt container:
  - `fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs`
  - Modal card: `bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden`
  - Header: `p-5 sm:p-6 border-b border-[#E8EAE5] bg-[#FAFAF8]/50 shrink-0 flex items-center justify-between`
  - Body: `p-5 sm:p-6 overflow-y-auto space-y-6 flex-1`
  - Footer: `p-4 sm:p-6 border-t border-[#E8EAE5] bg-[#FAFAF8]/50 shrink-0 flex items-center justify-between`
- Tested across iPhone SE (320px), iPhone 14/15/16 (390px), Android (412px), Tablet (768px), and Desktop (1280px).

---

## 4. Execution Workflow

```mermaid
flowchart TD
    A["1. Design Sidebar Shell & Header (BrandLogo, remove framework badge)"] --> B["2. Build Lightweight Bespoke SVG Line/Area & Donut Charts"]
    B --> C["3. Overhaul AdminDashboardPage.tsx (Sidebar layout + Charts + Overview)"]
    C --> D["4. Refactor Client Details Modal (Sticky header/footer, max-h 90vh, scrollable body)"]
    D --> E["5. Compile (npx tsc) & Build (npm run build)"]
    E --> F["6. Hot deploy dist to Nginx container"]
    F --> G["7. Author Playwright test testing Sidebar, Charts, and Mobile Modal fit"]
    G --> H["8. Capture Screenshots for QA & update documentation"]
```

---

## 5. Verification Plan

- **Playwright Suite (`scratch/test_admin_sidebar_and_charts.cjs`)**:
  - Test Desktop layout: verify sidebar presence, brand logo rendering, and tab switching via sidebar.
  - Verify SVG chart presence: area chart path, gradient definitions, and channel donut.
  - Open Prospect Details Modal: verify modal does not overflow screen (`clientHeight <= 90vh`), verify sticky header and footer are visible simultaneously.
  - Test Mobile layout (390px): verify mobile sidebar toggle, responsive chart scaling, and mobile modal layout.
  - Capture desktop and mobile screenshots.
