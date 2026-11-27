import React, { useRef } from 'react';
import { gsap } from 'gsap';
import { hasFinePointer, prefersReducedMotion, useIsoLayoutEffect } from './useGsapMotion';

type Props = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  /** Max travel toward the cursor, in px. */
  strength?: number;
};

/**
 * Link styled as a button that leans toward a fine pointer (GSAP quickTo) and carries the
 * shared shine sweep (.magnetic-btn in index.css). Plain link on touch or reduced motion.
 */
export const MagneticLink: React.FC<Props> = ({ strength = 6, className = '', children, ...rest }) => {
  const ref = useRef<HTMLAnchorElement>(null);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !hasFinePointer()) return;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo(gsap.utils.clamp(-strength, strength, (e.clientX - (r.left + r.width / 2)) * 0.15));
      yTo(gsap.utils.clamp(-strength * 0.6, strength * 0.6, (e.clientY - (r.top + r.height / 2)) * 0.25));
    };
    const onLeave = () => {
      xTo(0);
      yTo(0);
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      gsap.set(el, { clearProps: 'transform' });
    };
  }, [strength]);

  return (
    <a ref={ref} className={`magnetic-btn ${className}`} {...rest}>
      {children}
    </a>
  );
};
