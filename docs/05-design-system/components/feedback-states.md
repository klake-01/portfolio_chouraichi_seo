# Feedback States Specification

| Document Metadata | Details |
|---|---|
| Component Family | `Toast`, `AlertBanner`, `SkeletonLoader`, `EmptyState` |
| Directory | `src/components/ui/` |
| Layer | 05 — Design System & UI/UX Engineering |
| Status | APPROVED |
| Consumers | Global notifications, async forms, loading states, empty search |

---

## 1. Overview & Feedback Philosophy

Feedback mechanisms provide users with immediate, unobtrusive confirmation of application operations. All feedback states must support:
- Automatic timeout dismissal for low-priority notifications.
- Persistent display for errors requiring user intervention.
- Accessible ARIA live regions (`aria-live="polite"` or `aria-live="assertive"`).

---

## 2. Toast Notifications (`Toast.tsx`)

- **Placement:** Bottom-right corner (`fixed bottom-6 right-6 z-50 flex flex-col gap-3`).
- **Anatomy:**
  - Status Icon (Checkmark for success, Alert Triangle for warning, Octagon for error).
  - Title & Message body.
  - Optional action button (e.g. `"Undo"`).
  - Dismiss button (`X` icon with `aria-label="Dismiss"`).
- **Auto-dismiss:** 5000ms duration with pause on mouse hover.
- **Variants:**
  - `success`: Mint green border & icon (`border-[#92CC64] text-[#92CC64]`).
  - `error`: Red border & icon (`border-red-500 text-red-400`).
  - `info`: Blue border & icon (`border-blue-500 text-blue-400`).

---

## 3. Skeleton Loaders (`Skeleton.tsx`)

- **Purpose:** Eliminate layout shifts (CLS = 0) during content hydration.
- **Styling:** `bg-white/10 dark:bg-white/5 animate-pulse rounded-lg`.
- **Dimensions:** Mirrors the exact width and height of the target content block (e.g., card title: `h-6 w-3/4 mb-4`).

---

## 4. Empty State (`EmptyState.tsx`)

- **Trigger:** Rendered when a search query or category filter returns zero results.
- **Anatomy:**
  - Subtle grayscale or line-art SVG illustration.
  - Clear heading: `"No results found for '{query}'"`.
  - Actionable advice: `"Try adjusting your filters or search keywords."`
  - Reset button: `"Clear all filters"` (Secondary Button variant).
