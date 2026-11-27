# ADR-001: Hybrid SSG Build-Time Prerendering with Client-Side Hydration

- **Status:** Accepted (retro-documented)
- **Date:** 2026-11-14
- **Deciders:** Senior Architect & SEO Specialist

## Context
The project serves as a high-authority commercial portfolio requiring exceptional organic search visibility across competitive multilingual terms (*Consultant SEO Maroc*, *Audit SEO*). Standard Single Page Applications (SPAs) suffer from delayed search crawler indexing, blank first-paint screens for crawlers without full headless rendering, and poorer Core Web Vitals (especially Largest Contentful Paint). Conversely, a full Next.js or Node SSR server introduces server maintenance, potential runtime crashes, and unnecessary infrastructure overhead for what is fundamentally static content.

## Decision
Implement a custom Vite build-time static prerendering plugin (`scripts/seoPlugin.ts`) that runs during `npm run build` (`closeBundle` hook). The plugin outputs 40+ localized static `index.html` files with hardcoded semantic HTML, preloaded LCP images, full OpenGraph/Twitter meta tags, and complete Schema.org JSON-LD structured data graphs. When a user navigates to the site, the browser immediately displays the static HTML and then hydrates into a responsive React 19 SPA.

## Consequences
- **Positive:**
  - Perfect Core Web Vitals (instant FCP, zero CLS, sub-second LCP).
  - 100% crawlable by all search bots, AI engines, and social media scrapers without server-side rendering overhead.
  - Can be hosted on any static file server, CDN, or lightweight Nginx container.
- **Negative:**
  - Route configurations, titles, and JSON-LD schemas are defined in two places (`src/App.tsx` and `scripts/seoPlugin.ts`), requiring careful synchronization when new routes are added.
