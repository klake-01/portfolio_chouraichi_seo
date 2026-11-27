# Accessibility Rules (WCAG 2.2 Level AA / AAA)

**Last verified:** 2026-11-14

## 1. Contrast Ratio Standards
Every color pairing in the application must satisfy or exceed WCAG 2.2 Level AA requirements:

| Element Type | Minimum Ratio Required | Measured Ratio on Site | Status |
|---|---|---|---|
| **Body Text (`#171916` on `#FAFAF8`)** | 4.5:1 (AA) | **16.93:1** (AAA) | **PASS** |
| **Secondary Text (`#525650` on `#FAFAF8`)** | 4.5:1 (AA) | **6.12:1** (AA) | **PASS** |
| **Primary Button Text (`#171916` on `#92CC64`)**| 4.5:1 (AA) | **9.30:1** (AAA) | **PASS** |
| **Pill Badge (`#171916` on `#EBF6E4`)** | 4.5:1 (AA) | **15.20:1** (AAA) | **PASS** |
| **Dark Surface Text (`#FAFAF8` on `#171B19`)** | 4.5:1 (AA) | **16.85:1** (AAA) | **PASS** |

## 2. Keyboard Focus & Interaction Paths
1. **Visible Focus Rings:** Every interactive button, link, and input must output a prominent focus ring when navigated via keyboard: `focus-visible:ring-2 focus-visible:ring-[#92CC64] focus-visible:ring-offset-2`. Suppressing focus outlines without a visible fallback is strictly prohibited.
2. **Modal Focus Trapping:** When modals (`QuickAuditModal`, `CookiePreferencesModal`) open:
   - Focus must automatically move into the modal dialog.
   - Pressing `Escape` must close the modal and return focus to the trigger element.
   - Background scrolling must be disabled (`document.body.style.overflow = 'hidden'`).

## 3. Semantic Landmarks & ARIA
- Use native HTML5 landmarks: `<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`, `<aside>`.
- Accordion toggles must declare `aria-expanded="true|false"` and `aria-controls="[id]"`.
- Decorative vector graphics and animations must declare `aria-hidden="true"`.
- Form controls must have associated `<label htmlFor="...">` elements or `aria-label` attributes.
