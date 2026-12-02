# Self-hosted fonts

| File | Family | Weights | Subset | Source |
|---|---|---|---|---|
| `inter-latin.woff2`, `inter-latin-ext.woff2` | Inter (variable) | 400–600 | latin / latin-ext | Google Fonts v20 |
| `plus-jakarta-sans-latin.woff2`, `plus-jakarta-sans-latin-ext.woff2` | Plus Jakarta Sans (variable) | 600–800 | latin / latin-ext | Google Fonts v12 |

Both families are licensed under the **SIL Open Font License 1.1** (https://openfontlicense.org), which permits
self-hosting and redistribution with the software. Declared in `src/index.css` (`@font-face`), the latin files
are preloaded in `index.html`. Self-hosting removes the render-time dependency on fonts.googleapis.com
(late swaps caused layout shift) and keeps visitor IPs away from a third-party font CDN.
