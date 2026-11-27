# Motion System Specification

**Last verified:** 2026-11-14

## 1. Motion Principles: Subtle, Physical, Zero Main-Thread Cost
1. **Hardware-Accelerated Only:** Animations animate strictly via `transform` and `opacity`. Never animate layout-triggering properties (`width`, `height`, `top`, `margin`, `padding`).
2. **Subtle Spring Physics:** Transitions use tactile spring curves (`cubic-bezier(0.16, 1, 0.3, 1)` or `ease-out`) to feel physical and responsive under finger or cursor.
3. **Restraint Over Flash:** Motion is used to communicate hierarchy, state transitions, and tactile feedback—never as distracting continuous movement.

## 2. Keyframe Animations Inventory (`src/index.css:104-163`)

```css
/* 1. Gentle Ambient Floating (Background Cards & Visual Badges) */
@keyframes float-gentle {
  0%, 100% { transform: translateY(-4px); }
  50% { transform: translateY(4px); }
}
.animate-float-gentle {
  animation: float-gentle 6.5s ease-in-out infinite;
  will-change: transform;
}

/* 2. Hero Visual Laptop Hover (Main Hero Anchor) */
@keyframes float-laptop {
  0%, 100% { transform: translateY(-5px); }
  50% { transform: translateY(5px); }
}
.animate-float-laptop {
  animation: float-laptop 5s ease-in-out infinite;
  will-change: transform;
}

/* 3. SVG Underline Draw */
@keyframes draw-underline {
  from { stroke-dashoffset: 260; opacity: 0; }
  to { stroke-dashoffset: 0; opacity: 1; }
}

/* 4. Content Fade-In Up */
@keyframes fade-in-up {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}
```

## 3. Transition Timings and Durations
- **Button Hover / Focus:** `duration-200 ease-out` (Instantaneous tactile feel).
- **Icon Hover Translation:** `translate-x-1.5 duration-200 ease-out`.
- **Button Optical Shimmer:** `duration-1000 ease-out` (Smooth light beam sweep).
- **Accordion Toggle:** `transition-all duration-300 ease-in-out`.
- **Modal Backdrop Fade:** `duration-200 ease-in`.

## 4. Reduced Motion Compliance (`prefers-reduced-motion`)
Strict accessibility integration clamped in `src/index.css:74-85`:
```css
@media (prefers-reduced-motion: reduce) {
  *, ::before, ::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
  .cursor-glow-container::before {
    display: none !important;
  }
}
```
Users with vestibular motion sensitivities experience clean instantaneous state transitions without layout shifts or animated transforms.
