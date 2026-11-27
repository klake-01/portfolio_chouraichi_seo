# Card Components Specification

| Document Metadata | Details |
|---|---|
| Component Family | `Card`, `FrictionCard`, `KPICard`, `BentoCard`, `CaseStudyCard` |
| Directory | `src/components/` and `src/components/ui/` |
| Layer | 05 — Design System & UI/UX Engineering |
| Status | APPROVED |
| Consumers | Mother pages, topic silos, diagnostic sections, case study grids |

---

## 1. Overview & Architecture

Cards are the fundamental surface containers in the design system. They group related information, provide hierarchical chunking, and present interactive touchpoints for deeper exploration.

All cards share a common base visual vocabulary:
- **Border Radius:** `rounded-2xl` (16px) or `rounded-3xl` (24px) for hero containers.
- **Borders:** Subtle 1px solid border (`border-[#2A2E28]` on dark surfaces, `border-[#E5E7EB]` on light surfaces).
- **Background:** Deep obsidian (`#1F221E` / `#171916`) or clean paper white (`#FFFFFF`).
- **Interactive Transition:** `transition-all duration-200 ease-out`.

---

## 2. Card Taxonomy & Canonical Variants

### 2.1 KPI / Metric Card (`KPICard`)
- **Purpose:** Display single high-impact data points with qualitative badges.
- **Anatomy:**
  1. Small category label (`text-xs uppercase tracking-wider text-muted`).
  2. Large numerical metric (`text-4xl lg:text-5xl font-mono font-bold text-white`).
  3. Qualitative comparison badge (`+42% vs baseline`, pill with mint border).
  4. Descriptive microcopy explaining the source or methodology.
- **Styling:** `bg-[#1F221E] p-6 rounded-2xl border border-[#2A2E28] hover:border-[#92CC64]/40`.

### 2.2 Friction / Bottleneck Card (`FrictionCard`)
- **Purpose:** Diagnose client engineering pain points with empathy and authority.
- **Anatomy:**
  1. Top index / status pill (e.g. `01 / High Latency`, `Risk Factor: Critical`).
  2. Icon indicator (Red or amber warning badge).
  3. Bold symptom title (`H3`, font-semibold).
  4. Root cause description (clear explanation of why legacy architecture fails).
  5. Negative business impact callout (`Bottom-line impact: 23% conversion abandonment`).
- **Styling:** `bg-[#1A1C18] p-6 rounded-2xl border border-red-900/20 hover:border-red-500/30`.

### 2.3 Bento Grid Card (`BentoCard`)
- **Purpose:** Showcase multi-dimensional engineering capabilities in an asymmetric grid.
- **Variants:**
  - Standard card (`col-span-1`).
  - Featured card (`col-span-1 lg:col-span-2`).
  - Hero span (`col-span-1 lg:col-span-3`).
- **Anatomy:**
  1. Badge tag at top left.
  2. Title and summary paragraph.
  3. Interactive or illustrative mockup inside the card body (live code snippet, metric chart, or wireframe preview).
  4. Action trigger or outbound link at footer.

### 2.4 Case Study Card (`CaseStudyCard`)
- **Purpose:** Prove tangible client results with verified before/after metrics.
- **Anatomy:**
  1. Client / Project metadata banner (Industry, Stack, Timeline).
  2. Problem statement and architectural intervention.
  3. Quantified outcome grid (e.g., LCP: 4.2s -> 0.8s; Traffic: +180%).
  4. Direct link to deep case study or live URL.

---

## 3. Responsive Behavior
- **Mobile (`< 768px`):** Cards stack vertically in a single column (`grid-cols-1`). Internal padding drops to `p-5`.
- **Tablet (`768px - 1023px`):** 2-column grid (`grid-cols-2 gap-6`).
- **Desktop (`>= 1024px`):** 3-column grid (`grid-cols-3 gap-8`) or custom asymmetric bento layout.

---

## 4. Accessibility & Semantics
- When the entire card is clickable, use a semantic anchor or wrap the card title in an anchor link and apply `after:absolute after:inset-0` to provide a huge hit target without breaking screen reader hierarchy.
- Headings inside cards must strictly be `<h3 />` to maintain semantic order under the section's `<h2 />`.
