# Codebase Analysis — Yassine Chouraichi Portfolio

**Last verified:** 2026-11-14

## 1. Executive Narrative
The **Yassine Chouraichi Portfolio** (`https://www.yassinechouraichi.com/`) is a high-performance, bilingual (French & English) commercial website showcasing independent consulting and technical SEO engineering services. It is designed to capture organic search demand in Morocco, France, and international markets for high-intent search terms (e.g. *Consultant SEO Maroc*, *Audit SEO*, *Référencement technique*, *E-commerce SEO*).

The project blends modern client-side Single Page Application (SPA) interactivity with static build-time prerendering to ensure immediate indexing, zero cumulative layout shift (CLS), and sub-second Largest Contentful Paint (LCP) times.

## 2. Core Functional Pillars

### 2.1 Multilingual Routing & Navigation
- The site supports French (`fr` - default primary language) and English (`en`).
- Routes are dynamically detected from `window.location.pathname` inside `src/App.tsx`.
- Language switching is managed via the sticky navbar (`src/components/Navbar.tsx`) and persists in `localStorage` under `yc_lang_choice`.
- The site provides full URL parity between languages (e.g. `/seo/referencement-technique` in FR maps to `/en/seo/technical-seo` in EN).

### 2.2 Build-Time Prerendering Pipeline (`seoPlugin.ts`)
- During `npm run build`, a custom Vite plugin (`scripts/seoPlugin.ts`) intercepts the Vite bundle generation lifecycle (`closeBundle` hook).
- It iterates across all 40+ localized route paths and writes fully articulated `index.html` files into corresponding folders in `dist/`.
- Each generated HTML file contains:
  1. High-priority preloads for LCP visuals (`silver-laptop-showing-search-console-dashboard.webp`).
  2. Localized `<title>`, `<meta name="description">`, OpenGraph, and Twitter card tags.
  3. Canonical URLs and bidirectional `<link rel="alternate" hreflang="...">` tags (including `x-default`).
  4. Fully expanded Schema.org JSON-LD graphs (`Person`, `WebSite`, `WebPage`, `Service`, `FAQPage`).
  5. Static `<noscript>` hero content ensuring search engine discovery even if JavaScript execution is deferred.

### 2.3 Comprehensive International Legal & Privacy Governance
- Implements strict data privacy compliance covering EU GDPR, UK GDPR, California CCPA/CPRA, UAE Federal Decree-Law 45/2021, and Morocco Law 09-08 (CNDP).
- Managed via `src/services/consentManager.ts` and `src/components/compliance/CookieConsentBanner.tsx`.
- Default Google Consent Mode v2 denies tracking until explicit consent is granted.
- Respects browser-level Global Privacy Control (`navigator.globalPrivacyControl`).
- Features 7 dedicated bilingual legal page templates (Privacy Policy, Cookie Policy, Terms, Legal Notice, Accessibility, Privacy Requests, Disclaimer).

### 2.4 Editorial & Visual Design System
- Built on Tailwind CSS v4 with custom brand tokens: `--brand-green` (`#92CC64`), high-contrast dark surfaces (`#171916`), and warm editorial backgrounds (`#FAFAF8`).
- Polished tactile button component (`src/components/ui/Button.tsx`) featuring GPU-accelerated cursor glow, dynamic shimmer sweep, spring interactions, and WCAG AAA compliance.
- Responsive vector and dashboard visuals illustrating Google Search Console metrics, keyword clusters, and audit workflows.

## 3. Data Architecture
- The website is completely static on the data layer: no external database or CMS is queried at runtime.
- All copy, case studies, client testimonials, and pricing matrices are centralized in typed TypeScript files in `src/data/`:
  - `portfolioData.ts`: Bilingual text dictionary with 74KB+ of structured content.
  - `pricingConfig.ts`: Pricing tiers, scopes, and deliverable catalogs.
  - `bookingConfig.ts`: Consultation formats, call durations, and booking requirements.
