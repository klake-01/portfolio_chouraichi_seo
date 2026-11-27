# Article & Technical Whitepaper Pattern Specification

| Document Metadata | Details |
|---|---|
| Document Type | Page Pattern Specification |
| Route Pattern | `/articles/:slug` or `/blog/:slug` |
| Layer | 05 — Design System & UI/UX Engineering |
| Status | APPROVED |
| Consumers | Programmatic SEO topic silos, in-depth architectural guides |

---

## 1. Overview & Long-Form Reading Ergonomics

Technical whitepapers and articles establish deep organic search presence and prove engineering mastery. The layout is engineered to maximize reading comfort, reduce bounce rate, and provide seamless internal cross-linking into commercial Mother Pages.

---

## 2. Layout & Column Architecture

- **Max Reading Width:** `max-w-3xl` (768px) centered reading column with `leading-relaxed text-gray-800 dark:text-gray-200 text-lg`.
- **Desktop Sidebar:** Sticky Table of Contents (TOC) on the right column (`hidden xl:block w-64 sticky top-24`).
- **Progress Indicator:** Reading progress bar at the very top of the viewport (`h-1 bg-[#92CC64] fixed top-0 left-0 z-50`).

---

## 3. Section Sequence

1. **Header & Reading Bar:** Global navigation + scroll progress indicator.
2. **Breadcrumb Trail:** `Home > Articles > {Topical Silo} > {Article Title}`.
3. **Article Header:**
   - Publication date + Estimated reading time (`e.g., 7 min read`).
   - H1 Title (large, clear, editorial weight 700).
   - Author card with headshot, engineering title, and social links.
4. **Lead Paragraph:** Stylized callout lead with larger font size (`text-xl font-medium`).
5. **Article Body Content:**
   - Formatted Markdown: H2, H3, paragraphs, blockquotes, unordered/ordered lists.
   - Code Blocks: Syntax highlighted with copy-to-clipboard button and language tag.
   - Architectural Diagrams: SVG or responsive Mermaid figures with captions.
   - Contextual Silo Links: Highlighting parent mother page services within the body text.
6. **In-Article Commercial CTA:** Mid-article or bottom callout box inviting the reader to book an audit or inspect related services.
7. **Author Bio & Next Steps:** Full bio card + 2 related technical articles in the same topic silo.
8. **Footer:** Global footer.
