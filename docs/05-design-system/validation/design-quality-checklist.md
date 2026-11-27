# Design Quality & UI/UX Checklist

| Document Metadata | Details |
|---|---|
| Document Type | Design System Quality Assurance Checklist |
| Layer | 05 — Design System & UI/UX Engineering |
| Status | APPROVED |
| Version | 1.0 |
| Scope | Pre-commit UI validation, token compliance, accessibility, responsive testing |

---

## 1. Token & Style Hygiene Checklist

- [ ] **No Hardcoded Hex Colors:** Every color references a Tailwind token (`bg-brand-green`, `text-obsidian`, `border-dark-border`) or an approved CSS variable. Zero raw `#hex` or `rgb()` strings in component JSX.
- [ ] **Font Family Consistency:** Headings use `GeistSans` / `var(--font-heading)`; code and data metrics use `GeistMono` / `var(--font-mono)`.
- [ ] **Border Radius Scale:** Rounded corners strictly follow the 5-tier scale (`rounded-md`, `rounded-xl`, `rounded-2xl`, `rounded-3xl`, `rounded-full`). No arbitrary `rounded-[13px]`.
- [ ] **Elevation & Shadows:** Box-shadows match the 3 governed tokens (`shadow-sm`, `shadow-md`, `shadow-glow-mint`).

---

## 2. Component Reusability & Anatomy Checklist

- [ ] **Canonical Button Usage:** All buttons and interactive triggers use `src/components/ui/Button.tsx`. No raw unstyled `<button>` tags.
- [ ] **Mother Page 8-Part Formula:** Every newly authored landing page strictly adheres to the 8-part sequence outlined in `page-patterns/mother-page-blueprint.md`.
- [ ] **Heading Hierarchy:** Only one `<h1 />` per page. Section headings are strictly `<h2 />`. Subsection or card headings are strictly `<h3 />`. Zero heading level skips.

---

## 3. Responsive & Touch Ergonomics Checklist

- [ ] **320px Zero-Overflow Audit:** Page tested at 320px viewport in Chrome DevTools with `document.documentElement.scrollWidth <= window.innerWidth` verified.
- [ ] **Touch Target Size:** All buttons, links, toggles, and drawer controls have a minimum bounding box of **44 x 44px** on touch screens.
- [ ] **Adjacent Tap Clearance:** At least 8px spacing between adjacent interactive elements.
- [ ] **Horizontal Containers:** Tables, pre-formatted code blocks, and timeline ribbons feature explicit `overflow-x-auto` wrappers.

---

## 4. Accessibility (WCAG 2.2 AA) Checklist

- [ ] **Text Contrast Ratios:**
  - Normal text (< 18pt): Contrast >= 4.5:1 against surface background.
  - Large text (>= 18pt or bold >= 14pt): Contrast >= 3.0:1.
  - Primary button: `#171916` on `#92CC64` = **9.30:1** (WCAG AAA).
- [ ] **Focus Visible Rings:** Every interactive element exhibits a prominent 2px focus ring on keyboard `Tab` navigation.
- [ ] **Form Label Association:** Every `<input>`, `<textarea>`, and `<select>` is linked to a visible `<label>` via `htmlFor`/`id`.
- [ ] **Image Alt Text:** All informative images feature descriptive `alt` text; decorative vectors feature `alt=""` and `aria-hidden="true"`.
- [ ] **Motion Sensitivity:** All custom keyframe animations and transitions wrap within `@media (prefers-reduced-motion: no-preference)` or respect Tailwind's `motion-safe:` / `motion-reduce:` modifiers.
