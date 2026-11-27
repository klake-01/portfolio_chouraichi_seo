# On-Page SEO Rules

**Last verified:** 2026-11-15  
**Authority:** [ORCHESTRATOR.md](../../ORCHESTRATOR.md) · WEE Layer 04 (SEO Engineering)

---

## 1. Title Tag Specifications

### 1.1 Strict SERP Character Length Constraint
- **Target Range:** Strictly **50 to 60 characters** (or 580 pixels display width in Google SERP).
- **Prohibitions:**
  - Titles under 45 characters are rejected as thin, failing to capture secondary intent.
  - Titles exceeding 60 characters risk mobile truncation and ellipsis cuts ("...").
- **Structure Formula:**
  - `[Primary Target Keyword] | [Key Differentiator / Value Proposition] · Y.CHOURAICHI`
  - Example: `Consultant SEO au Maroc & Stratège Web | Y.CHOURAICHI` (53 chars).
  - Example: `Local SEO Services | Google Map Pack & Maps · Y.CHOURAICHI` (58 chars).
- **Brand Positioning:** The brand suffix `· Y.CHOURAICHI` or `| Yassine Chouraichi` must always sit at the end to prioritize keyword visibility.

---

## 2. Meta Description Specifications

### 2.1 Strict SERP Character Length Constraint
- **Target Range:** Strictly **120 to 155 characters** (or 960 pixels on desktop, 680 pixels on mobile).
- **Prohibitions:**
  - Descriptions under 115 characters fail snippet richness.
  - Descriptions exceeding 155 characters are truncated by Google's SERP display algorithm.
- **Copy Requirements:**
  - Must incorporate the primary target keyword in the first sentence.
  - Must clearly outline the service scope and customer value.
  - Must end with an active commercial Call-to-Action (e.g. "Demandez votre diagnostic gratuit", "Découvrez notre méthodologie", "Explore packages").
  - Must remain 100% unique across all pages (0 duplicate descriptions).

---

## 3. Headline Architecture & H1 Search Keyword Injection

### 3.1 Single H1 Tag Rule
- Every indexable page must contain **exactly one `<h1>` tag** in both pre-rendered HTML and client-hydrated DOM.
- Secondary sections must use logical hierarchical sequence: `<h2>` for major sections, `<h3>` for feature blocks or subsections. Never skip heading levels (e.g. `<h1>` -> `<h3>` is forbidden).

### 3.2 H1 Search Keyword Containment (Mandatory)
- The `<h1>` headline must **explicitly contain the primary target keyword** of the page.
- Generic headlines like "Nos Services", "Pourquoi Collaborer Avec Moi", or "Services" are **strictly forbidden** as `<h1>` headlines.
- **Approved H1 Formulas:**
  - *French Commercial:* `[Mot-Clé Principal] : [Proposition de Valeur Stratégique]`
    - Example: `Consultant SEO au Maroc : Visibilité Google Stratégique & Acquisition Client`
    - Example: `SEO Local au Maroc : Dominez Google Maps & le Pack Local de Proximité`
  - *English Commercial:* `[Primary Keyword] : [High-Intent Outcome / Value Prop]`
    - Example: `Local SEO Services : Dominate Google Maps & High-Intent Local Search Results`
    - Example: `International SEO Consulting : Capturing Qualified Global Organic Search Demand`

---

## 4. Breadcrumb Navigation & Semantic Markup

- All subpages (Mother Pages, Silo Hubs, and Child Pages) must render crawlable breadcrumb navigation:
  - Top-level: `Home` (`/` or `/en/`)
  - Intermediate: `SEO Services` (`/seo/` or `/en/seo/`)
  - Current: `[Page Name]`
- Breadcrumbs must declare valid `BreadcrumbList` Schema.org JSON-LD markup with absolute URLs.

---

## 5. Image Optimization & Alt Text
- **Format:** Modern `.webp` or `.svg` formats only.
- **Dimensions:** Explicit `width` and `height` attributes must be declared in HTML to prevent Cumulative Layout Shift (CLS).
- **Alt Text:** Every non-decorative image must declare a concise `alt` description (4–12 words) describing the visual and including relevant keywords. Decorative vector elements must declare `alt=""` or `aria-hidden="true"`.

---

## 6. Structured Data (Schema.org) Alignment
- The JSON-LD schema injected in `<head>` must accurately reflect the visible DOM content.
- Schema types must include:
  - Homepage: `@graph` with `Person`, `WebSite`, `WebPage`.
  - Service Hubs & Mother Pages: `Service`, `ProfessionalService`, `WebPage`, `BreadcrumbList`, `FAQPage`.
  - Legal & Compliance Pages: `WebPage` with legal entity attributes.
