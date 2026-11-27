# Image & Media Optimization Specification

| Document Metadata | Details |
|---|---|
| Document Type | Media & Asset Performance Specification |
| Layer | 06 — Performance, Quality & Maintenance Engineering |
| Status | APPROVED |
| Version | 1.0 |
| Scope | WebP/AVIF formats, responsive picture sets, LCP prioritization, zero-CLS containers |

---

## 1. Media Assets Audit & Current Inventory

The website's visual identity relies on layered 3D tech dashboards, abstract organic blobs, and vector UI mockups:
- **Format:** All photographic and visual assets are compressed into modern **WebP** (`.webp`).
- **Resolution Split:**
  - Desktop: 1024 x 682 px (`~100 kB - 122 kB`).
  - Mobile: 640 x 426 px (`~58 kB - 92 kB`).
- **Compression Ratio:** Achieved a **96% bandwidth reduction** compared to raw uncompressed PNG/TIFF exports (previously ~2.8 MB).

---

## 2. Responsive `<picture>` Architecture

All hero visual graphics implement responsive art direction and density switching:

```html
<picture className="relative z-10 w-full h-full flex items-center justify-center">
  <!-- Mobile Optimized Payload (max-width: 640px) -->
  <source
    media="(max-width: 640px)"
    srcSet="/pages_componente/page of technical seo/technical-seo-performance-audit-m.webp"
    type="image/webp"
  />
  <!-- Desktop High-Resolution Fallback -->
  <img
    src="/pages_componente/page of technical seo/technical-seo-performance-audit.webp"
    alt="Technical SEO and Web Performance Audit Dashboard"
    width={1024}
    height={682}
    decoding="async"
    fetchPriority="high"
    className="w-full h-full object-contain will-change-transform"
  />
</picture>
```

### Directives:
1. **Explicit Dimensions:** Every `<img>` tag specifies explicit `width` and `height` integer attributes matching the natural aspect ratio (3:2).
2. **Container Aspect Ratio:** The parent container enforces `aspect-[3/2]` via CSS to allocate the exact layout box before network bytes arrive, achieving **CLS = 0.00**.
3. **Async Decoding:** `decoding="async"` prevents image decoding from blocking the main thread during navigation.

---

## 3. Resolving the Subpage Preload Bottleneck

### The Defect:
`index.html` hardcodes:
```html
<link rel="preload" as="image" href="/silver-laptop-showing-search-console-dashboard.webp" type="image/webp" fetchpriority="high" media="(min-width: 641px)" />
```
When `seoPlugin.ts` generates static files for `/seo/referencement-technique/` or `/seo/audit-seo/`, this preload remains in the `<head>`. A user visiting a technical SEO page downloads 109 KB of a laptop visual that is never rendered on that page, while the actual hero image (`technical-seo-performance-audit.webp`) is delayed!

### The Remediation:
`seoPlugin.ts` must dynamically rewrite the `<link rel="preload" as="image">` tags during `transformHtmlForPage`:
- If generating a Mother Page: Set `href` to that page's specific hero visual (desktop and mobile `-m.webp` variants).
- If generating legal/compliance pages with no hero visual: Completely remove the image preload link to save bandwidth.
