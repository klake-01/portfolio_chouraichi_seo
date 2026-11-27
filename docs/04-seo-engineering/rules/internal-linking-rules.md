# Internal Linking Rules

**Last verified:** 2026-11-15  
**Authority:** [ORCHESTRATOR.md](../../ORCHESTRATOR.md) · WEE Layer 04 (SEO Engineering)

---

## 1. Top-Down & Bottom-Up Hierarchical Siloing

The internal linking architecture strictly reinforces topical authority through structured siloing:

```mermaid
flowchart TD
    Root["Homepage (Root Authority: / or /en/)"] --> Hub["Mother Service Hub (/seo/ or /en/seo/)"]
    
    Hub --> M1["Mother Page 1: Local SEO"]
    Hub --> M2["Mother Page 2: Technical SEO"]
    Hub --> M3["Mother Page 3: E-commerce SEO"]
    
    subgraph Silo1["Topical Silo 1: Local SEO"]
        M1 --> C1_1["Child Page: Local SEO Casablanca"]
        M1 --> C1_2["Child Page: Local SEO Marrakech"]
        M1 --> C1_3["Child Page: Google Maps Guide"]
        C1_1 <--> C1_2
        C1_2 <--> C1_3
        C1_1 -.->|Upward Breadcrumb| M1
    end

    subgraph Silo2["Topical Silo 2: Technical SEO"]
        M2 --> C2_1["Child Page: Core Web Vitals Audit"]
        M2 --> C2_2["Child Page: Crawl Budget Optimization"]
        C2_1 <--> C2_2
        C2_1 -.->|Upward Breadcrumb| M2
    end

    C1_1 x-.-x|STRICTLY FORBIDDEN: Cross-Silo Link Leak| C2_1
```

---

## 2. Linking Rules by Node Type

### 2.1 Mother Hub Pages (`/seo/`, `/en/seo/`)
- Must link down to all specialized service mother pages using descriptive semantic anchors.
- Must receive reciprocal breadcrumb and footer links from all children.
- Minimum static inlink requirement: **At least 20 static internal inlinks** present in raw pre-rendered HTML.

### 2.2 Specialized Service Pages (Mother Money Pages)
- Must link contextually to the conversion hub (`/book-a-call/`) and pricing page (`/seo/tarifs-consultant-seo/`).
- Sibling-to-sibling links are permitted only between logically adjacent services (e.g. `Technical SEO` ↔ `SEO Audit`, `Local SEO` ↔ `SEO Maroc`).
- When scaling with programmatic child pages, each Mother Page acts as a directory index linking down to its respective child pages.

### 2.3 Supporting / Child / pSEO Pages
- Every child or supporting page must contain at least **one prominent contextual internal link** pointing upward to its parent Mother Page.
- Must link sideways to **3 to 5 related sibling pages** within the exact same topical silo.
- **Strict Silo Purity:** Child pages must **NEVER link horizontally to child pages in unrelated silos** (e.g., a Local SEO Casablanca page must never link directly to a Shopify SEO Facet Filtering guide). This prevents topical bleeding and PageRank dissipation.

---

## 3. Scale Governance: Preventing Footer & Nav Bloat (500+ Pages)

When the project scales to 500+ pages (e.g. 50 local city pages, 100 industry-specific guides, 300 blog posts):

1. **Global Footer Isolation:**
   - The global footer must **NEVER** list all child pages.
   - The global footer is strictly reserved for:
     - The 10 Primary Mother Page Hubs (FR / EN).
     - Global Legal & Compliance Pages (Privacy, Terms, Cookies, Legal Notice, Accessibility).
   - This ensures global footer link counts remain under 25 links per page, preserving PageRank concentration.
2. **Directory-Driven Discovery:**
   - Programmatic child pages must be discovered through their parent Mother Page's paginated or faceted category index (e.g., `/seo/referencement-local/casablanca/` is linked from `/seo/referencement-local/`).
3. **Crawl Depth Limit:**
   - No indexable page on the site may be located more than **3 clicks away** from the homepage (`/` -> `/seo/` -> Mother Page -> Child Page).

---

## 4. Anchor Text Governance

1. **No Generic Anchors:** Anchor texts like "cliquez ici", "en savoir plus", "click here", or "read more" are **forbidden** for contextual links.
2. **Anchor Distribution Formula:**
   - **40% Partial-Match Keyword Anchors:** (e.g., "découvrir notre méthodologie d'audit SEO technique").
   - **30% Branded / Topical Phrase Anchors:** (e.g., "l'accompagnement SEO de Yassine Chouraichi").
   - **30% Long-Tail / Entity-Focused Anchors:** (e.g., "résoudre les blocages d'indexation e-commerce").
3. **Internal Follow Policy:** All internal links must be standard `rel="follow"` links. Never apply `rel="nofollow"` or `rel="sponsored"` to internal site navigation or content links.
