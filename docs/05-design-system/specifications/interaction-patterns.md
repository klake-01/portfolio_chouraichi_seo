# Interaction Patterns Specification

| Document Metadata | Details |
|---|---|
| Document Type | Design System Technical Specification |
| Layer | 05 — Design System & UI/UX Engineering |
| Status | APPROVED |
| Version | 1.0 |
| Scope | Micro-interactions, hover/focus states, active feedback, modal flows, accordions |

---

## 1. Interaction Principles

Interactions across the platform must adhere to three foundational tenets:
1. **Predictability:** Visual affordance matches standard web heuristics (links look clickable, buttons appear elevated/tactile, cards trigger clear surface response).
2. **Instant Feedback:** User actions trigger immediate visual confirmation within `< 100ms` (hover glow, tap scale, loading spinner).
3. **Graceful Degradation:** All interactions work identically via keyboard navigation (`Tab`, `Enter`, `Space`, `Escape`) and screen readers without requiring fine pointer control.

---

## 2. Interactive States Definition

Every interactive component must implement 6 discrete states:

| State | Visual Treatment | CSS / Tailwind Tokens | Transition Duration |
|---|---|---|---|
| **Default** | Resting state, defined border, base surface | `bg-obsidian-surface`, `border-dark-border` | N/A |
| **Hover** | Surface lifts or brightens, border glows green | `hover:border-brand-green/60 hover:shadow-glow-mint` | `duration-200 ease-out` |
| **Focus-Visible** | 2px solid brand mint ring with 2px offset | `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2` | Instant (`0ms`) |
| **Active / Pressed** | Scale down by 2% (`scale-98`), surface darkens | `active:scale-[0.98] active:brightness-95` | `duration-75 ease-out` |
| **Disabled** | 40% opacity, cursor not-allowed, pointer-events none | `opacity-40 cursor-not-allowed pointer-events-none` | Instant |
| **Loading** | Label hidden/replaced with SVG spinner, disabled | `pointer-events-none aria-busy="true"` | Continuous spin |

---

## 3. Canonical Patterns

### 3.1 Primary Button Glow & Pulse
- **Resting:** Solid Mint Green (`#92CC64`) background with Obsidian text (`#171916`), pill radius (`rounded-full`), font weight 600.
- **Hover:** Deep green glow (`0 0 20px rgba(146, 204, 100, 0.4)`), slight vertical elevation (`-1px`).
- **Focus:** `ring-2 ring-brand-green ring-offset-2 ring-offset-bg-main`.
- **Keyboard activation:** `Space` and `Enter` depress button to `scale-98`.

### 3.2 Card Hover Elevation & Border Shimmer
- **Base Card:** Dark surface (`#1F221E` or light `#FFFFFF`), 1px border (`#2A2E28` or `#E5E7EB`), `rounded-2xl`.
- **Hover:** 
  - On Dark: Border changes from subtle gray to `border-brand-green/40`. Box-shadow transitions to `shadow-xl`.
  - On Light: Surface lifts `-2px`, shadow deepens to `0 12px 24px -4px rgba(0,0,0,0.08)`.
- **Inner CTA link:** If the card contains an arrow icon, the icon translates `+4px` horizontally (`group-hover:translate-x-1`).

### 3.3 FAQ Accordion Pattern
- **Header Trigger:** `<button>` element with `aria-expanded="true|false"` and `aria-controls="faq-answer-id"`.
- **Toggle Icon:** Chevron Down SVG rotates 180 degrees (`transition-transform duration-250 ease-out group-[.is-open]:rotate-180`).
- **Body Expansion:** CSS Grid height transition (`grid-template-rows: 0fr -> 1fr`) or max-height transition with `overflow-hidden`.
- **Keyboard Access:** Up/Down arrows to move between headers, `Enter`/`Space` to toggle, `Home`/`End` to jump to first/last item.

### 3.4 Modal & Slide-Over Dialogs
- **Backdrop:** Semi-transparent dark overlay (`rgba(15, 17, 14, 0.8)`) with backdrop blur (`backdrop-blur-sm`).
- **Focus Trap:** Focus is trapped inside the active dialog container; `Tab` cycles internally.
- **Dismissal:**
  - Clicking backdrop dismisses modal.
  - Pressing `Escape` key closes modal immediately.
  - Close button has explicit `aria-label="Close dialog"`.
- **Return Focus:** On close, focus returns to the exact element that triggered open.

### 3.5 Form Feedback & Validation
- **Input Validation:** Asynchronous or on-blur validation. Never flash validation errors while the user is actively typing their first character.
- **Error Display:** Red alert text (`#DC2626`) directly below the input with `id="<input-id>-error"` linked via `aria-describedby`.
- **Success Checkmark:** Animated green icon appears upon valid completion or async check.

---

## 4. Touch & Pointer Constraints
- Minimum interactive tap target: **44 x 44px** on mobile/tablet viewports (`< 1024px`).
- Spacing between adjacent interactive targets: Minimum **8px** gap to eliminate accidental double-tap collisions.
- No hover-only interactions: Crucial information and actions must never be gated behind desktop hover states; mobile taps must reveal the same information.

---

## 5. Verification Matrix

| Interaction | Criteria | Test Method | Pass/Fail |
|---|---|---|---|
| Button Hover | Glow renders smoothly, contrast remains > 9:1 | Chrome DevTools inspection | PASS |
| Button Focus | Clear 2px outline on keyboard `Tab` | Manual keyboard pass | PASS |
| FAQ Accordion | `aria-expanded` updates, smoothly expands | Screen reader + DOM inspection | PASS |
| Touch Target | All links/buttons >= 44x44px bounding box | Mobile viewport audit | PASS |
| Escape Dismiss | Modals close on `Esc`, focus restored | Playwright keyboard test | PASS |
