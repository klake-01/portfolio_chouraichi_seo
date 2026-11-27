import { useEffect, useLayoutEffect } from 'react';

/** Layout effect in the browser, plain effect elsewhere (tests, prerender). */
export const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const query = (q: string) => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(q).matches;

export const prefersReducedMotion = () => query('(prefers-reduced-motion: reduce)');

/** Magnetic and pointer-light effects only make sense with a precise pointer. */
export const hasFinePointer = () => query('(hover: hover) and (pointer: fine)');

/**
 * Runs `onEnter` once when the element first scrolls into view.
 * Returns false when the element is already on screen at mount (no entrance should hide it).
 */
export function observeOnce(el: Element, onEnter: () => void, rootMargin = '0px 0px -12% 0px'): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    onEnter();
    return () => undefined;
  }
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        onEnter();
      }
    },
    { rootMargin }
  );
  io.observe(el);
  return () => io.disconnect();
}
