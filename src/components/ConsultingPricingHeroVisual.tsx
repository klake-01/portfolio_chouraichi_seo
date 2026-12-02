/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { DollarSign, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';
import { Language } from '../data/portfolioData';

interface ConsultingPricingHeroVisualProps {
  lang: Language;
}

/**
 * Premium SEO Consulting & Pricing Hero Visual with Dual-Layer Depth & GPU-Composited Mouse Tracking
 * 
 * 1. Layer 1 (Background): Abstract Mint Blobs with counter-depth mouse tracking.
 * 2. Layer 2 (Foreground): 3D Performance & Pricing Dashboard with hardware-accelerated tilt.
 * 3. Micro-Badges Glassmorphiques: Zero Long-Term Lock-in & Transparent Retainers.
 * 4. Strict aspect-[3/2] container for zero Cumulative Layout Shift (CLS).
 */
export const ConsultingPricingHeroVisual: React.FC<ConsultingPricingHeroVisualProps> = ({ lang = 'fr' }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const isEn = lang === 'en';

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);

    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches);
    };
    checkMobile();

    window.addEventListener('resize', checkMobile, { passive: true });

    return () => {
      mediaQuery.removeEventListener('change', handler);
      window.removeEventListener('resize', checkMobile);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (isMobile || prefersReducedMotion || !containerRef.current) return;
    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width - 0.5;
      const y = (clientY - rect.top) / rect.height - 0.5;

      // Apply GPU-composited CSS transforms via CSS variables
      const el = containerRef.current;
      el.style.setProperty('--dash-rx', `${-y * 12}deg`);
      el.style.setProperty('--dash-ry', `${x * 14}deg`);
      el.style.setProperty('--dash-tx', `${x * 12}px`);
      el.style.setProperty('--dash-ty', `${y * 10}px`);

      el.style.setProperty('--blobs-rx', `${y * 6}deg`);
      el.style.setProperty('--blobs-ry', `${-x * 8}deg`);
      el.style.setProperty('--blobs-tx', `${-x * 14}px`);
      el.style.setProperty('--blobs-ty', `${-y * 10}px`);
    });
  }, [isMobile, prefersReducedMotion]);

  const handleMouseEnter = useCallback(() => {
    if (!isMobile && !prefersReducedMotion) setIsHovered(true);
  }, [isMobile, prefersReducedMotion]);

  const handleMouseLeave = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setIsHovered(false);
    if (!containerRef.current) return;
    const el = containerRef.current;
    el.style.setProperty('--dash-rx', '0deg');
    el.style.setProperty('--dash-ry', '0deg');
    el.style.setProperty('--dash-tx', '0px');
    el.style.setProperty('--dash-ty', '0px');

    el.style.setProperty('--blobs-rx', '0deg');
    el.style.setProperty('--blobs-ry', '0deg');
    el.style.setProperty('--blobs-tx', '0px');
    el.style.setProperty('--blobs-ty', '0px');
  }, []);

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative w-full max-w-xl mx-auto aspect-[3/2] rounded-3xl select-none"
      style={{
        perspective: '1000px',
        transformStyle: 'preserve-3d',
      }}
      role="group"
      aria-label={isEn ? 'SEO Consulting Retainers and Pricing Visualizer' : 'Visualiseur Forfaits et Tarifs SEO'}
    >
      {/* Ambient background glow */}
      <div
        className="absolute inset-0 bg-radial from-[#92CC64]/20 via-[#EBF6E4]/40 to-transparent blur-2xl rounded-3xl pointer-events-none transform -translate-z-10"
        aria-hidden="true"
      />

      {/* Layer 1: Abstract Mint Organic Blobs (Background) */}
      <picture className="absolute inset-0 w-full h-full flex items-center justify-center pointer-events-none">
        <source
          media="(max-width: 640px)"
          srcSet="/pages_componente/consulting-pricing/consulting-pricing-abstract-blobs-m.webp 640w"
          sizes="100vw"
          type="image/webp"
        />
        <img
          src="/pages_componente/consulting-pricing/consulting-pricing-abstract-blobs.webp"
          srcSet="/pages_componente/consulting-pricing/consulting-pricing-abstract-blobs-768.webp 768w, /pages_componente/consulting-pricing/consulting-pricing-abstract-blobs.webp 1024w"
          sizes="(min-width: 1280px) 560px, (min-width: 641px) 45vw, 100vw"
          alt="Tarification et forfaits de conseil SEO - illustration graphique"
          width={1024}
          height={682}
          decoding="async"
          fetchPriority="high"
          className="w-full h-full object-contain pointer-events-none will-change-transform"
          style={{
            transform: `
              translate3d(var(--blobs-tx, 0px), var(--blobs-ty, 0px), 0px)
              rotateX(var(--blobs-rx, 0deg))
              rotateY(var(--blobs-ry, 0deg))
              scale(${isHovered ? 1.04 : 1.0})
            `,
            transition: isHovered
              ? 'transform 0.12s cubic-bezier(0.2, 0, 0, 1)'
              : 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          aria-hidden="true"
        />
      </picture>

      {/* Layer 2: 3D Pricing & Performance Dashboard (Foreground) */}
      <picture className="relative z-10 w-full h-full flex items-center justify-center">
        <source
          media="(max-width: 640px)"
          srcSet="/pages_componente/consulting-pricing/consulting-pricing-dashboard-m.webp 640w"
          sizes="100vw"
          type="image/webp"
        />
        <img
          src="/pages_componente/consulting-pricing/consulting-pricing-dashboard.webp"
          srcSet="/pages_componente/consulting-pricing/consulting-pricing-dashboard-768.webp 768w, /pages_componente/consulting-pricing/consulting-pricing-dashboard.webp 1024w"
          sizes="(min-width: 1280px) 560px, (min-width: 641px) 45vw, 100vw"
          alt={isEn ? 'SEO Consulting Pricing Dashboard' : 'Tableau de Bord Tarifs et Rentabilité SEO'}
          width={960}
          height={640}
          decoding="async"
          fetchPriority="high"
          className="w-full h-full object-contain pointer-events-none drop-shadow-[0_20px_50px_rgba(23,25,22,0.14)] will-change-transform"
          style={{
            transform: `
              translate3d(var(--dash-tx, 0px), var(--dash-ty, 0px), 0px)
              rotateX(var(--dash-rx, 0deg))
              rotateY(var(--dash-ry, 0deg))
              scale(${isHovered ? 1.02 : 1.0})
            `,
            transition: isHovered
              ? 'transform 0.1s cubic-bezier(0.2, 0, 0, 1)'
              : 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
      </picture>

      {/* Floating Badge 1: Top Right (Transparent Retainers) */}
      <div
        className="absolute top-2 right-2 sm:top-5 sm:right-5 z-20 bg-white/90 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-[#E8EAE5] shadow-[0_8px_30px_rgba(23,25,22,0.08)] flex items-center gap-3 transition-transform duration-300"
        style={{
          transform: isHovered ? 'translate3d(4px, -4px, 0)' : 'none',
        }}
      >
        <div className="w-8 h-8 rounded-xl bg-[#EBF6E4] border border-[#C8E5B4] flex items-center justify-center text-[#276A3C] shrink-0">
          <Sparkles className="w-4 h-4 text-[#3F7A1F]" />
        </div>
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-[#3F7A1F] font-bold">
            {isEn ? 'TRANSPARENT PLANS' : 'FORFAITS TRANSPARENTS'}
          </div>
          <div className="text-xs font-black text-[#171916]">
            {isEn ? 'From $150 · 1,500 DH' : 'Dès 1 500 DH / Mois'}
          </div>
        </div>
      </div>

      {/* Floating Badge 2: Bottom Left (Zero Lock-in) */}
      <div
        className="absolute bottom-2 left-2 sm:bottom-5 sm:left-5 z-20 bg-white/90 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-[#E8EAE5] shadow-[0_8px_30px_rgba(23,25,22,0.08)] flex items-center gap-3 transition-transform duration-300"
        style={{
          transform: isHovered ? 'translate3d(-4px, 4px, 0)' : 'none',
        }}
      >
        <div className="w-8 h-8 rounded-xl bg-[#EBF6E4] border border-[#C8E5B4] flex items-center justify-center text-[#276A3C] shrink-0">
          <ShieldCheck className="w-4 h-4 text-[#276A3C]" />
        </div>
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-[#525650] font-bold">
            {isEn ? 'DIRECT SENIOR' : 'ZÉRO ENGAGEMENT'}
          </div>
          <div className="text-xs font-black text-[#171916]">
            {isEn ? 'Full Code Delivery' : 'Code Source Livré'}
          </div>
        </div>
      </div>
    </div>
  );
};

