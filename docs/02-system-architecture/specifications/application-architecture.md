# Application Architecture

**Last verified:** 2026-11-14

## 1. Application Entry & Bootstrap Lifecycle

The application follows a straightforward, deterministic initialization chain:

```
index.html (Preload LCP WebP, Fonts, noscript markup, script module tag)
    │
    ▼
src/main.tsx (createRoot -> document.getElementById('root') -> <App />)
    │
    ▼
src/App.tsx (Global Consent Init -> Route Path Parsing -> Language State)
    │
    ▼
React.lazy Suspense Boundaries (Section & Page chunk streaming)
```

## 2. Global State & Context Strategy

### Current Architecture
- No global React Context providers or external state stores are used.
- State is partitioned into two distinct scopes:
  1. **Route & Language State (`src/App.tsx`):**
     - `currentRoute`: Derived from `window.location.pathname` during mount and update.
     - `currentLang`: Derived from URL prefix (`/en` vs default `fr`), synchronized with `localStorage.getItem('yc_lang_choice')`.
  2. **Consent State (`src/services/consentManager.ts`):**
     - Handled as a singleton browser service backed by `localStorage` (`yc_cookie_consent_v1`).
     - Emits window `gtag('consent', 'update', ...)` calls directly to Google Consent Mode v2.
  3. **Modal & Navigation States (`src/components/Navbar.tsx`, `QuickAuditModal.tsx`):**
     - Handled via component-level `useState`.

### Recommended Architecture (Refactoring Target)
- Extract route management and `<head>` metadata out of `src/App.tsx` into a lightweight hook (`useRouter.ts`) and a dedicated `<MetaHead />` component to reduce `src/App.tsx` from 1,590 lines to ~150 lines.

## 3. Error Boundaries & Fallback Behavior
- **404 Handling:** Unmatched paths trigger the fallback view `src/pages/NotFoundPage.tsx` via `parseRoute()`. In addition, `404.html` is generated at build time by `scripts/seoPlugin.ts:2250` for CDN server fallbacks.
- **Noscript Fallback:** `index.html:133-145` embeds semantic HTML containing the consultant name, H1 title, and introductory value proposition for crawlers or environments with disabled JavaScript.
