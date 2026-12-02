/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { TrendingUp, ShieldCheck, MapPin } from 'lucide-react';
import { Language } from '../data/portfolioData';

interface SeoMoroccoHeroVisualProps {
  lang: Language;
}

/**
 * Premium SEO Morocco Hero Visual with Dual-Layer Depth & GPU-Composited Mouse Interaction
 * 
 * 1. Layer 1 (Background): Abstract Green Glassy Blobs
 *    (/pages_componente/seo-maroc/seo-morocco-abstract-blobs.webp)
 *    with organic floating depth and counter-depth mouse tracking.
 * 2. Layer 2 (Foreground): 3D Organic Growth Dashboard
 *    (/pages_componente/seo-maroc/seo-morocco-growth-dashboard.webp)
 *    with hardware-accelerated 3D tilt, subtle reflection and drop shadow.
 * 3. Floating glassmorphic badges: Top 3 Google Maroc and Local SME Acquisition.
 * 4. 3:2 aspect ratio preserved for zero Cumulative Layout Shift (CLS).
 * 5. Touch and reduced motion aware for 60 FPS smooth rendering on mobile devices.
 */
export const SeoMoroccoHeroVisual: React.FC<SeoMoroccoHeroVisualProps> = ({ lang = 'fr' }) => {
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

      containerRef.current.style.setProperty('--dash-rx', `${y * -12}deg`);
      containerRef.current.style.setProperty('--dash-ry', `${x * 16}deg`);
      containerRef.current.style.setProperty('--dash-tx', `${x * 14}px`);
      containerRef.current.style.setProperty('--dash-ty', `${y * 10}px`);
      containerRef.current.style.setProperty('--blobs-tx', `${x * -18}px`);
      containerRef.current.style.setProperty('--blobs-ty', `${y * -14}px`);
      containerRef.current.style.setProperty('--blobs-rx', `${y * 5}deg`);
      containerRef.current.style.setProperty('--blobs-ry', `${x * -7}deg`);
    });
  }, [isMobile, prefersReducedMotion]);

  const handleMouseEnter = useCallback(() => {
    if (!isMobile) setIsHovered(true);
  }, [isMobile]);

  const handleMouseLeave = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setIsHovered(false);
    if (!containerRef.current) return;
    containerRef.current.style.setProperty('--dash-rx', '0deg');
    containerRef.current.style.setProperty('--dash-ry', '0deg');
    containerRef.current.style.setProperty('--dash-tx', '0px');
    containerRef.current.style.setProperty('--dash-ty', '0px');
    containerRef.current.style.setProperty('--blobs-tx', '0px');
    containerRef.current.style.setProperty('--blobs-ty', '0px');
    containerRef.current.style.setProperty('--blobs-rx', '0deg');
    containerRef.current.style.setProperty('--blobs-ry', '0deg');
  }, []);

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative w-full max-w-[560px] sm:max-w-[620px] lg:max-w-[660px] xl:max-w-[700px] aspect-[3/2] flex items-center justify-center select-none mx-auto lg:ml-auto lg:mr-0"
      style={{ perspective: 1200 }}
    >
      {/* Ambient Green Aura Glow behind blobs */}
      <div
        className="absolute inset-2 sm:inset-4 rounded-full bg-[#92CC64]/30 blur-3xl -z-10 pointer-events-none transition-all duration-700"
        style={{
          transform: isHovered ? 'scale(1.18)' : 'scale(1.0)',
          opacity: isHovered ? 0.5 : 0.3,
        }}
        aria-hidden="true"
      />

      {/* Layer 1: Abstract Green Glassy Blobs (Background) */}
      <picture className="absolute inset-0 w-full h-full pointer-events-none z-0 scale-105">
        <source
          media="(max-width: 640px)"
          srcSet="/pages_componente/seo-maroc/seo-morocco-abstract-blobs-m.webp"
          type="image/webp"
        />
        <img
          src="/pages_componente/seo-maroc/seo-morocco-abstract-blobs.webp"
          alt="Référencement naturel au Maroc et visibilité moteurs de recherche"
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

      {/* Layer 2: 3D Organic Growth Storefront Dashboard (Foreground) */}
      <picture className="relative z-10 w-full h-full flex items-center justify-center">
        <source
          media="(max-width: 640px)"
          srcSet="/pages_componente/seo-maroc/seo-morocco-storefront-performance-m.webp 768w"
          sizes="100vw"
          type="image/webp"
        />
        <img
          src="/pages_componente/seo-maroc/seo-morocco-storefront-performance.webp"
          srcSet="/pages_componente/seo-maroc/seo-morocco-storefront-performance-768.webp 768w, /pages_componente/seo-maroc/seo-morocco-storefront-performance.webp 1536w"
          sizes="(min-width: 1280px) 560px, (min-width: 641px) 45vw, 100vw"
          alt={isEn ? 'Morocco SEO Storefront & Growth Performance' : 'Tableau de Bord Performance SEO & Acquisition Maroc'}
          width={1536}
          height={1024}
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

      {/* Floating Badge 1: Top Right (Top 3 Google Maroc) */}
      <div
        className="absolute top-2 right-2 sm:top-5 sm:right-5 z-20 bg-white/90 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-[#E8EAE5] shadow-[0_8px_30px_rgba(23,25,22,0.08)] flex items-center gap-3 transition-transform duration-300"
        style={{
          transform: isHovered ? 'translate3d(4px, -4px, 0)' : 'none',
        }}
      >
        <div className="w-8 h-8 rounded-xl bg-[#EBF6E4] border border-[#C8E5B4] flex items-center justify-center text-[#276A3C] shrink-0">
          <TrendingUp className="w-4 h-4" />
        </div>
        <div>
          <div className="text-[10px] font-mono font-semibold uppercase text-[#525650] tracking-wider">
            {isEn ? 'TOP 3 GOOGLE MOROCCO' : 'TOP 3 GOOGLE MAROC'}
          </div>
          <div className="text-xs font-bold text-[#171916]">
            {isEn ? '+240% Qualified Traffic' : '+240% Trafic Qualifié'}
          </div>
        </div>
      </div>

      {/* Floating Badge 2: Bottom Left (Local SME Acquisition) */}
      <div
        className="absolute bottom-2 left-2 sm:bottom-4 sm:left-4 z-20 bg-white/90 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-[#E8EAE5] shadow-[0_8px_30px_rgba(23,25,22,0.08)] flex items-center gap-3 transition-transform duration-300"
        style={{
          transform: isHovered ? 'translate3d(-4px, 4px, 0)' : 'none',
        }}
      >
        <div className="w-8 h-8 rounded-xl bg-[#EBF6E4] border border-[#C8E5B4] flex items-center justify-center text-[#276A3C] shrink-0">
          <MapPin className="w-4 h-4" />
        </div>
        <div>
          <div className="text-[10px] font-mono font-semibold uppercase text-[#525650] tracking-wider">
            {isEn ? 'B2B & LOCAL AUTHORITY' : 'AUTORITÉ LOCALE & B2B'}
          </div>
          <div className="text-xs font-bold text-[#171916]">
            {isEn ? 'Casablanca · Rabat · Tangier' : 'Casablanca · Rabat · Tanger'}
          </div>
        </div>
      </div>
    </div>
  );
};

