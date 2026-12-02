/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Globe, ShieldCheck, TrendingUp, Layers } from 'lucide-react';
import { Language } from '../data/portfolioData';

interface InternationalSeoHeroVisualProps {
  lang: Language;
}

/**
 * Premium International SEO Hero Visual with Dual-Layer Depth & GPU-Composited Mouse Interaction
 * 
 * 1. Layer 1 (Background): Abstract Green Glassy Blobs
 *    (/pages_componente/page-of-international-seo/international-seo-abstract-blobs.webp)
 * 2. Layer 2 (Foreground): 3D Multi-Country Analytics & Hreflang Governance Dashboard
 *    (/pages_componente/page-of-international-seo/international-seo-dashboard.webp)
 * 3. Floating telemetry badges (+185% Multi-Country Traffic, 100% Hreflang Reciprocity).
 * 4. 3:2 aspect ratio preserved for zero Cumulative Layout Shift (CLS).
 * 5. Touch and reduced motion aware for 60 FPS smooth rendering on mobile devices.
 */
export const InternationalSeoHeroVisual: React.FC<InternationalSeoHeroVisualProps> = ({ lang = 'fr' }) => {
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
      role="img"
      aria-label={
        isEn
          ? 'International SEO architecture visualizer with multi-country crawl governance, reciprocal hreflang matrix, and global growth curves'
          : 'Visualiseur d’architecture SEO international avec gouvernance de crawl multi-pays, matrice de réciprocité hreflang et courbes de croissance mondiales'
      }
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
          srcSet="/pages_componente/international-seo/international-seo-abstract-blobs-m.webp 640w"
          sizes="100vw"
          type="image/webp"
        />
        <img
          src="/pages_componente/international-seo/international-seo-abstract-blobs.webp"
          srcSet="/pages_componente/international-seo/international-seo-abstract-blobs-768.webp 768w, /pages_componente/international-seo/international-seo-abstract-blobs.webp 1024w"
          sizes="(min-width: 1280px) 560px, (min-width: 641px) 45vw, 100vw"
          alt="Architecture SEO international et déploiement multilingue"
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

      {/* Layer 2: 3D Multi-Country Dashboard UI (Foreground) */}
      <picture className="relative z-10 w-full h-full flex items-center justify-center">
        <source
          media="(max-width: 640px)"
          srcSet="/pages_componente/international-seo/international-seo-dashboard-m.webp 640w"
          sizes="100vw"
          type="image/webp"
        />
        <img
          src="/pages_componente/international-seo/international-seo-dashboard.webp"
          srcSet="/pages_componente/international-seo/international-seo-dashboard-768.webp 768w, /pages_componente/international-seo/international-seo-dashboard.webp 1024w"
          sizes="(min-width: 1280px) 560px, (min-width: 641px) 45vw, 100vw"
          alt={
            isEn
              ? 'International SEO dashboard displaying multi-country rank tracking, reciprocal hreflang checks, and cross-border organic growth'
              : 'Tableau de bord SEO international affichant le suivi de positionnement multi-pays, la réciprocité hreflang et la croissance export'
          }
          width={1024}
          height={682}
          decoding="async"
          fetchPriority="high"
          className="w-full h-full object-contain drop-shadow-[0_20px_44px_rgba(23,25,22,0.15)] will-change-transform"
          style={{
            transform: `
              translate3d(var(--dash-tx, 0px), var(--dash-ty, 0px), 0px)
              rotateX(var(--dash-rx, 0deg))
              rotateY(var(--dash-ry, 0deg))
              scale(${isHovered ? 1.04 : 1.0})
            `,
            transition: isHovered
              ? 'transform 0.12s cubic-bezier(0.2, 0, 0, 1)'
              : 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
      </picture>

      {/* Floating Pill Badge 1: Top Right - Global Cross-Border Growth */}
      <div
        className="absolute -top-1 sm:-top-2 right-1 sm:right-2 z-20 bg-white/95 backdrop-blur-md px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl border border-[#E8EAE5] shadow-[0_8px_24px_rgba(23,25,22,0.10)] flex items-center gap-2 sm:gap-2.5 transition-all duration-300 pointer-events-none"
        style={{
          transform: isHovered ? 'translateY(-4px) scale(1.05)' : 'translateY(0px)',
        }}
      >
        <div className="w-5 h-5 rounded-lg bg-[#EBF6E4] flex items-center justify-center text-[#276A3C]">
          <Globe className="w-3.5 h-3.5" />
        </div>
        <div className="text-left">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950] animate-pulse" />
            <span className="text-[10px] font-mono font-bold text-[#276A3C] uppercase tracking-wider">
              {isEn ? 'Global Scope' : 'Portée Mondiale'}
            </span>
          </div>
          <div className="font-display font-extrabold text-xs sm:text-sm text-[#171916]">
            {isEn ? '+185% · Cross-Border' : '+185% · Trafic Export'}
          </div>
        </div>
      </div>

      {/* Floating Pill Badge 2: Bottom Left - Reciprocal Hreflang Integrity */}
      <div
        className="absolute -bottom-1 sm:-bottom-2 left-1 sm:left-2 z-20 bg-white/95 backdrop-blur-md px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl border border-[#E8EAE5] shadow-[0_8px_24px_rgba(23,25,22,0.10)] flex items-center gap-2 sm:gap-2.5 transition-all duration-300 pointer-events-none"
        style={{
          transform: isHovered ? 'translateY(4px) scale(1.05)' : 'translateY(0px)',
        }}
      >
        <div className="w-5 h-5 rounded-lg bg-[#EBF6E4] flex items-center justify-center text-[#3F7A1F]">
          <ShieldCheck className="w-3.5 h-3.5" />
        </div>
        <div className="text-left">
          <div className="text-xs font-bold text-[#171916] leading-tight">
            {isEn ? 'Hreflang Architecture' : 'Gouvernance Hreflang'}
          </div>
          <div className="text-[10px] text-[#525650]">
            {isEn ? '100% Reciprocal Validation' : '100% Réciprocité · Zéro Erreur'}
          </div>
        </div>
      </div>
    </div>
  );
};

