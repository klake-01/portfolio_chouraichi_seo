# Plan: Admin Sidebar Full-Height Fit, Desktop Toggle Button & Booking Ingestion Fix

Date: 2026-11-18 · Status: IMPLEMENTED & VERIFIED · Playbook: new · Mode: task
Scope: Admin Dashboard (`src/pages/admin/AdminDashboardPage.tsx`), Booking Page (`src/pages/BookCallPage.tsx`), Fastify Backend (`backend/src/routes/analytics.ts`)
Layers: L05 Design System, L06 Performance & Quality, L03 Backend & Data Engineering

---

## 1. Executive Summary & Root Cause Analysis

Based on the user's feedback and screenshot (`media_1795000205011_8f09e563.png`):

### Issue 1: Sidebar Not Spanning Full Page & Cut Off Mid-Air
- **Root Cause**: The layout used `min-h-screen` on the outer container and `lg:sticky top-0 h-screen` on the sidebar. When the main dashboard content stretched to 1500px+, scrolling caused the 100vh sidebar to scroll away and cut off in mid-air, leaving empty canvas below `Quitter`.
- **Fix**: Re-architect the root dashboard container into an industry-standard application layout:
  - Outer: `h-screen w-full flex overflow-hidden bg-[#FAFAF8]`.
  - Sidebar: `h-full flex flex-col shrink-0 bg-white border-r border-[#E8EAE5]` (100% pinned to viewport height, never cut off).
  - Main workspace: `flex-1 h-full overflow-y-auto flex flex-col min-w-0` (scrolls independently with sticky header).
- **Desktop Sidebar Toggle ("hidden button to hide sidebar")**:
  - Add an expand/collapse toggle button in the header (`PanelLeftClose` / `PanelLeft`) allowing the administrator to hide the sidebar completely on desktop for full-screen data analysis and restore it with one click.

### Issue 2: Booking Process Not Showing Up in Dashboard
- **Root Cause 1 (`websiteUrl` validation blocking)**: In `BookCallPage.tsx`, `validateClientData()` strictly enforced `if (!clientData.websiteUrl.trim()) errors.websiteUrl = ...`. A client booking a call for a new website from scratch or omitting the URL was blocked from submission.
- **Root Cause 2 (Missing URL normalization)**: If a user typed `mysite.ma` without `https://`, HTML5 `<input type="url">` could fail browser validation.
- **Root Cause 3 (Silent failure in fetch)**: `fetch('/api/v1/client-leads')` was not awaited and caught errors silently into `setIsBooked(true)` without displaying server error states.
- **Root Cause 4 (No Dashboard Focus Sync)**: When a user opened `/book-a-call/` in one tab and had `/my-admin-portfolio-dashboard` open in another, switching back to the dashboard tab did not trigger a refresh. The dashboard only loaded once on mount.
- **Fixes**:
  1. Make `websiteUrl` optional in `BookCallPage.tsx` and auto-prepend `https://` if entered as a bare domain.
  2. Make `fetch` properly awaited with clear error reporting.
  3. Add `window.addEventListener('focus', loadDashboardData)` in `AdminDashboardPage.tsx` so the dashboard automatically refreshes and displays new leads the second the admin switches back to the tab.
  4. Fix `backend/src/routes/analytics.ts` to accept `nullable()` referrer so telemetry pings never return HTTP 400.

---

## 2. Invariants & Guardrails

- **Strict Zero Emojis**: Prohibited across UI, labels, charts, and buttons.
- **Strict Zero AI Slop Icons**: Only clean, standard, purposeful Lucide SVG icons.
- **Strict 0px Horizontal Overflow**: Tested across mobile (320px–412px), tablet, and desktop.
- **Seamless Multi-Tab Sync**: Dashboard must update immediately upon window focus or refresh.

---

## 3. Architecture & Section Plan

```mermaid
flowchart TD
    A["1. Re-architect Admin Layout (h-screen overflow-hidden + independent scroll)"] --> B["2. Add Desktop Sidebar Collapse Toggle Button (PanelLeft)"]
    B --> C["3. Add Window Focus Auto-Refresh to Dashboard (focus listener + 30s poll)"]
    C --> D["4. Fix BookCallPage.tsx (optional websiteUrl, auto-prepend https, awaited fetch)"]
    D --> E["5. Fix analytics.ts (nullable referrer) in Fastify backend"]
    E --> F["6. Build & Hot Deploy to Docker"]
    F --> G["7. Playwright E2E Test (booking submission -> instant dashboard appearance)"]
```

---

## 4. Verification Plan

- **Playwright Test Suite (`scratch/test_booking_and_sidebar_toggle.cjs`)**:
  - Test Booking Submission from `/book-a-call/` without `websiteUrl` (e.g. "Projet Création Site Web"). Verify HTTP 201 response.
  - Open Dashboard: Verify the new lead appears in both Overview and Prospects tabs.
  - Test Sidebar Height: Verify sidebar bounding box height equals 100% of viewport height at all scroll offsets.
  - Test Sidebar Toggle: Click desktop hide button &rarr; verify sidebar collapses & workspace expands to 100% width. Click again &rarr; verify sidebar restores.
  - Test Mobile (390px): Verify hamburger drawer opens/closes and 0px overflow.
