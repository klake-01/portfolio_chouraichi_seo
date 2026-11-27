# Responsive Design Rules

**Last verified:** 2026-11-14

## 1. Breakpoint Scale

The design system adheres to standard mobile-first breakpoints:

| Breakpoint | Minimum Width | Typical Device Class | Layout Behavior |
|---|---|---|---|
| **Base (Mobile)** | `0px` | Small Smartphones (iPhone SE, Galaxy A) | Single-column stack, full-width buttons, hamburger menu |
| `sm` | `640px` | Large Smartphones / Phablets | 2-column stats, enlarged typography |
| `md` | `768px` | Tablets (iPad portrait, Foldables) | 2-column feature grids, horizontal button groups |
| `lg` | `1024px` | Laptops / Desktop | 12-column grid, persistent sticky desktop navbar, 50/50 hero split |
| `xl` | `1280px` | Standard Desktop Displays | Max-width content clamping (`max-w-6xl` or `max-w-7xl`) |
| `2xl` | `1536px` | Ultra-Wide Displays | Centered container with balanced margins |

## 2. Non-Negotiable Responsive Constraints
1. **Zero Horizontal Scrollbar at 320px:**
   - The application must render without horizontal overflow or clipping at a minimum viewport width of 320px.
   - Long strings, emails, and URLs must use `break-words` or `truncate`.
2. **Minimum Touch Target Sizing:**
   - All interactive touch targets (buttons, hamburger toggles, accordion headers, form inputs) must measure at least **44 × 44 pixels** on mobile viewports.
3. **Mobile-First CSS Property Ordering:**
   - Write base styles for mobile first, then apply progressive enhancement via `sm:`, `md:`, and `lg:` prefixes.
   - Never write desktop styles with negative override overrides for mobile.
