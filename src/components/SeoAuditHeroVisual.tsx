/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Search, CheckCircle2, ShieldCheck, BarChart3, Activity } from 'lucide-react';
import { Language } from '../data/portfolioData';

interface SeoAuditHeroVisualProps {
  lang: Language;
}

/**
 * Premium SEO Audit Hero Visual with Dual-Layer Depth & GPU-Composited Mouse Interaction
 * 
 * 1. Layer 1 (Background): Abstract Green Glassy Blobs
 *    (/pages_componente/page-of-seo-audit/seo-audit-abstract-blobs.webp)
 * 2. Layer 2 (Foreground): 3D Diagnostic & Performance Audit UI Dashboard
 *    (/pages_componente/page-of-seo-audit/seo-audit-diagnostic-dashboard.webp)
 * 3. Floating telemetry badges (Audit Score 94/100, 52 Diagnostic Checkpoints).
 * 4. 3:2 aspect ratio preserved for zero Cumulative Layout Shift (CLS).
 * 5. Touch and reduced motion aware for 60 FPS smooth rendering on mobile devices.
 */
export const SeoAuditHeroVisual: React.FC<SeoAuditHeroVisualProps> = ({ lang = 'fr' }) => {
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
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      className="relative w-full max-w-[560px] sm:max-w-[620px] lg:max-w-[660px] xl:max-w-[700px] aspect-[3/2] flex items-center justify-center cursor-pointer select-none group perspective-1200"
      style={{
        perspective: '1200px',
      }}
      role="img"
      aria-label={
        isEn
          ? 'Comprehensive SEO audit visualizer with technical crawl data and prioritized action matrix'
          : 'Visualiseur d’audit SEO approfondi avec diagnostic de crawl technique et matrice d’actions priorisée'
      }
    >
      {/* Layer 1: Background Abstract Green Glassy Blobs */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none transition-transform duration-700 ease-out will-change-transform"
        style={{
          transform: prefersReducedMotion
            ? 'none'
            : 'translate3d(var(--blobs-tx, 0px), var(--blobs-ty, 0px), 0) rotateX(var(--blobs-rx, 0deg)) rotateY(var(--blobs-ry, 0deg)) scale(1.05)',
        }}
        aria-hidden="true"
      >
        <picture>
          <source
            media="(max-width: 640px)"
            srcSet="/pages_componente/page-of-seo-audit/seo-audit-abstract-blobs-m.webp 640w"
            sizes="100vw"
            type="image/webp"
          />
          <img
            src="/pages_componente/page-of-seo-audit/seo-audit-abstract-blobs.webp"
            srcSet="/pages_componente/page-of-seo-audit/seo-audit-abstract-blobs-768.webp 768w, /pages_componente/page-of-seo-audit/seo-audit-abstract-blobs.webp 1024w"
            sizes="(min-width: 1280px) 560px, (min-width: 641px) 45vw, 100vw"
            alt="Audit SEO technique approfondi et exploration de site"
            width={1024}
            height={682}
            className="w-full h-full object-contain filter drop-shadow-[0_20px_40px_rgba(39,106,60,0.18)] opacity-95 transition-all duration-700 group-hover:scale-105 group-hover:brightness-105"
            loading="eager"
            decoding="async"
          />
        </picture>
      </div>

      {/* Layer 2: Foreground 3D Diagnostic Dashboard UI */}
      <div
        className="relative z-10 w-[92%] sm:w-[88%] md:w-[86%] aspect-[3/2] flex items-center justify-center transition-all duration-500 ease-out will-change-transform"
        style={{
          transform: prefersReducedMotion
            ? 'none'
            : isHovered
            ? 'translate3d(var(--dash-tx, 0px), var(--dash-ty, 0px), 30px) rotateX(var(--dash-rx, 0deg)) rotateY(var(--dash-ry, 0deg)) scale(1.02)'
            : 'translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg) scale(1)',
        }}
      >
        <picture>
          <source
            media="(max-width: 640px)"
            srcSet="/pages_componente/page-of-seo-audit/seo-audit-diagnostic-dashboard-m.webp 640w"
            sizes="100vw"
            type="image/webp"
          />
          <img
            src="/pages_componente/page-of-seo-audit/seo-audit-diagnostic-dashboard.webp"
            srcSet="/pages_componente/page-of-seo-audit/seo-audit-diagnostic-dashboard-768.webp 768w, /pages_componente/page-of-seo-audit/seo-audit-diagnostic-dashboard.webp 1024w"
            sizes="(min-width: 1280px) 560px, (min-width: 641px) 45vw, 100vw"
            alt={
              isEn
                ? 'Comprehensive SEO audit telemetry dashboard showing crawl diagnostics and keyword opportunities'
                : 'Tableau de bord d’audit SEO complet affichant le diagnostic de crawl et les opportunités de mots-clés'
            }
            width={1024}
            height={682}
            className="w-full h-full object-contain drop-shadow-[0_24px_48px_rgba(23,25,22,0.20)] transition-transform duration-500 group-hover:drop-shadow-[0_32px_56px_rgba(39,106,60,0.28)]"
            loading="eager"
            decoding="async"
          />
        </picture>

        {/* Floating Telemetry Badge 1: Top Right - Audit Health Score */}
        <div
          className="absolute -top-3 -right-2 sm:top-2 sm:right-2 z-20 bg-white/95 backdrop-blur-md px-3 sm:px-4 py-1.5 sm:py-2 rounded-2xl border border-[#E8EAE5] shadow-[0_8px_24px_rgba(23,25,22,0.10)] flex items-center gap-2.5 transition-all duration-300 group-hover:scale-105 group-hover:border-[#92CC64]"
          style={{
            transform: prefersReducedMotion
              ? 'none'
              : 'translate3d(calc(var(--dash-tx, 0px) * 1.2), calc(var(--dash-ty, 0px) * 1.2), 40px)',
          }}
        >
          <div className="w-8 h-8 rounded-xl bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] flex items-center justify-center shrink-0">
            <Activity className="w-4 h-4 text-[#276A3C]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950] animate-ping" />
              <span className="text-[10px] font-mono font-bold text-[#276A3C] uppercase tracking-wider">
                {isEn ? 'Audit Benchmark' : 'Score Diagnostic'}
              </span>
            </div>
            <div className="font-display font-extrabold text-xs sm:text-sm text-[#171916]">
              {isEn ? '94/100 · Health Score' : '94/100 · Score Global'}
            </div>
          </div>
        </div>

        {/* Floating Telemetry Badge 2: Bottom Left - 52 Checkpoints Scanned */}
        <div
          className="absolute -bottom-3 -left-2 sm:bottom-3 sm:left-2 z-20 bg-white/95 backdrop-blur-md px-3 sm:px-4 py-1.5 sm:py-2 rounded-2xl border border-[#E8EAE5] shadow-[0_8px_24px_rgba(23,25,22,0.10)] flex items-center gap-2.5 transition-all duration-300 group-hover:scale-105 group-hover:border-[#92CC64]"
          style={{
            transform: prefersReducedMotion
              ? 'none'
              : 'translate3d(calc(var(--dash-tx, 0px) * 0.8), calc(var(--dash-ty, 0px) * 0.8), 40px)',
          }}
        >
          <div className="w-8 h-8 rounded-xl bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4 text-[#276A3C]" />
          </div>
          <div>
            <div className="text-[10px] font-mono font-bold text-[#525650] uppercase tracking-wider">
              {isEn ? 'Audit Depth' : 'Périmètre d’Audit'}
            </div>
            <div className="font-display font-extrabold text-xs sm:text-sm text-[#171916]">
              {isEn ? '52 Checkpoints Inspected' : '52 Piliers Décortiqués'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

