> Project copy of wee-design-system v1.0, installed 2026-11-14.

---
name: wee-design-system
description: WEE Layer 05. Extracts and governs the design system and UI/UX of a website or web app — design tokens (color, type, spacing, radius, shadow, breakpoints), component inventory and specs, page patterns, interaction and UX rules, motion system (with reduced motion), responsive behavior and WCAG 2.2 AA accessibility — producing docs/05-design-system/ and updating the WEE orchestrator. Use for "run design-system", "layer 5", "document the UI/components/tokens", "UX rules", "motion spec", or as step 5 after wee-seo-engineering.
---

# Layer 05 — Design System & UI/UX Engineering

**Skill version 1.0** · Prerequisites: Layers 01, 02, 04. Follow `<skill-dir>/references/layer-protocol.md`.

## Objective
Turn the existing UI into a governed, reusable design system so that all existing and future pages (including the planned roadmap of 500+ programmatic SEO pages, child services, and articles) reuse unified design tokens, canonical components, and the standardized **Mother Page UI/UX Formula** without visual drift or code duplication.

## Mandatory rules
1. Inspect the existing design before creating new patterns — extract, don't invent.
2. Reuse established tokens (`--brand-green`, `--bg-main`, `--text-primary`, `--dark-surface`).
3. Reuse shared components; extend with variants rather than cloning.
4. Enforce the canonical button primitive (`src/components/ui/Button.tsx`).
5. Maintain the standardized 8-part Mother Page Section Formula for rapid page generation.
6. Preserve visual consistency across typography, radius scales, and shadows.
7. Mobile-first responsive design: zero horizontal scrollbar overflow at 320px viewport.
8. Define motion behavior and respect `prefers-reduced-motion`.
9. Maintain strict WCAG 2.2 AA accessibility (contrast ratios ≥ 4.5:1, button contrast ≥ 9.3:1).
