# Button Component Specification

| Document Metadata | Details |
|---|---|
| Component Name | `Button` |
| File Path | `src/components/ui/Button.tsx` (Canonical Primitive) |
| Layer | 05 — Design System & UI/UX Engineering |
| Status | APPROVED |
| Consumers | All pages, headers, hero sections, modal actions, contact forms |

---

## 1. Purpose & Overview

The `Button` component is the single authoritative interactive trigger across the entire application. It provides uniform tactile feedback, accessible keyboard semantics, loading state indication, and strict brand color adherence. All buttons must be imported from `src/components/ui/Button.tsx`; raw `<button>` elements with arbitrary inline styling are prohibited.

---

## 2. Component Anatomy

```
┌──────────────────────────────────────────────────────────┐
│ [Optional Icon]  Button Label Text  [Optional Trailing]  │
└──────────────────────────────────────────────────────────┘
```

1. **Container (`<button>` or `<a>`):** Rounded pill (`rounded-full`) or smooth rounded rectangle (`rounded-xl`), flex layout with centered items.
2. **Leading Icon (Optional):** SVG icon aligned with text line height (16px–20px), spaced `mr-2`.
3. **Label:** High-contrast text label in `GeistMono` or `GeistSans`, semi-bold (weight 600).
4. **Trailing Icon (Optional):** Arrow or chevron indicating navigation or external link, spaced `ml-2`.
5. **Spinner (Loading state):** Replaces or sits adjacent to label when `isLoading` is true.

---

## 3. Props & TypeScript Contract

```typescript
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  href?: string; // If present, renders as an accessible anchor link styled as a button
}
```

---

## 4. Visual Variants & State Matrix

| Variant | Resting State Classes | Hover State Classes | Active State | Disabled State |
|---|---|---|---|---|
| **`primary`** | `bg-[#92CC64] text-[#171916] font-semibold shadow-sm` | `hover:bg-[#82BC54] hover:shadow-[0_0_20px_rgba(146,204,100,0.35)]` | `active:scale-[0.98]` | `opacity-40 cursor-not-allowed` |
| **`secondary`** | `bg-[#1F221E] text-white border border-[#2A2E28]` | `hover:border-[#92CC64]/60 hover:bg-[#252924]` | `active:scale-[0.98]` | `opacity-40 cursor-not-allowed` |
| **`outline`** | `bg-transparent text-[#171916] dark:text-white border border-current` | `hover:bg-[#92CC64]/10 hover:border-[#92CC64]` | `active:scale-[0.98]` | `opacity-40 cursor-not-allowed` |
| **`ghost`** | `bg-transparent text-[#6B7280] dark:text-[#A1A1AA]` | `hover:text-[#171916] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5` | `active:scale-[0.98]` | `opacity-40 cursor-not-allowed` |
| **`danger`** | `bg-red-600 text-white font-medium` | `hover:bg-red-700 shadow-sm` | `active:scale-[0.98]` | `opacity-40 cursor-not-allowed` |

---

## 5. Sizes & Dimensions

| Size | Height | Padding (X/Y) | Font Size | Icon Size | Min Touch Box |
|---|---|---|---|---|---|
| **`sm`** | 36px | `px-3.5 py-1.5` | `text-xs font-semibold` | 14px | 44px (via padding/margin) |
| **`md`** (Default) | 44px | `px-5 py-2.5` | `text-sm font-semibold` | 16px | 44px |
| **`lg`** | 52px | `px-7 py-3.5` | `text-base font-semibold` | 18px | 52px |

---

## 6. Accessibility Requirements

1. **Target Size:** Outer bounding box must always achieve a minimum of **44 x 44px** on touch viewports.
2. **Keyboard Focus:** Must trigger visible outline:
   `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] focus-visible:ring-offset-2`.
3. **Contrast:**
   - Primary Variant: `#171916` text on `#92CC64` background produces **9.30:1** contrast ratio (exceeds WCAG AAA).
4. **ARIA:** When `isLoading={true}`, component must inject `aria-busy="true"` and `aria-disabled="true"`.
