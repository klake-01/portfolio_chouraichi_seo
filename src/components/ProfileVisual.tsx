import React, { useRef, useState, useCallback, useEffect } from 'react';
import { CheckCircle2, Zap } from 'lucide-react';
import { Language } from '../data/portfolioData';

interface ProfileVisualProps {
  authorName: string;
  authorRole: string;
  authorBadge: string;
  lang?: Language;
}

/**
 * Premium Profile Visual with Dual-Layer Depth & GPU-Composited Mouse Parallax
 * 
 * - Layer 1 (Background): Layered Mint Green Organic Blobs (/layered-mint-green-organic-blobs.webp)
 *   with hardware-accelerated breathing (animate-float-gentle) and multi-plane perspective counter-depth.
 * - Layer 2 (Foreground): Yassine CHOURAICHI Authentic Portrait (/own_image_profial.webp)
 *   sitting directly over the blobs with GPU-composited perspective tilt (animate-float-laptop).
 * - Minimalist floating identity pill with verified consultant credentials.
 * - Fixed 3:2 aspect ratio (1024x682) guaranteeing zero Cumulative Layout Shift (CLS).
 * - Zero main-thread CPU blocking: pure CSS transform compositing.
 */
export const ProfileVisual: React.FC<ProfileVisualProps> = ({
  authorName,
  authorRole,
  authorBadge,
  lang,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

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
    };
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (isMobile || prefersReducedMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    // Apply GPU-composited CSS transforms via CSS variables
    containerRef.current.style.setProperty('--profile-rx', `${y * -12}deg`);
    containerRef.current.style.setProperty('--profile-ry', `${x * 16}deg`);
    containerRef.current.style.setProperty('--profile-tx', `${x * 16}px`);
    containerRef.current.style.setProperty('--profile-ty', `${y * 12}px`);
    containerRef.current.style.setProperty('--blobs-tx', `${x * -20}px`);
    containerRef.current.style.setProperty('--blobs-ty', `${y * -16}px`);
    containerRef.current.style.setProperty('--blobs-rx', `${y * 6}deg`);
    containerRef.current.style.setProperty('--blobs-ry', `${x * -8}deg`);
  }, [isMobile, prefersReducedMotion]);

  const handleMouseEnter = useCallback(() => {
    if (!isMobile) setIsHovered(true);
  }, [isMobile]);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
    if (!containerRef.current) return;
    containerRef.current.style.setProperty('--profile-rx', '0deg');
    containerRef.current.style.setProperty('--profile-ry', '0deg');
    containerRef.current.style.setProperty('--profile-tx', '0px');
    containerRef.current.style.setProperty('--profile-ty', '0px');
    containerRef.current.style.setProperty('--blobs-tx', '0px');
    containerRef.current.style.setProperty('--blobs-ty', '0px');
    containerRef.current.style.setProperty('--blobs-rx', '0deg');
    containerRef.current.style.setProperty('--blobs-ry', '0deg');
  }, []);

  return (
    <div className="flex flex-col items-center w-full">
      {/* 
        ========================================================================
        DUAL-LAYER 3D COMPOSITION CONTAINER
        ========================================================================
      */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="relative w-full max-w-[440px] lg:max-w-[480px] aspect-[3/2] flex items-center justify-center select-none"
        style={{ perspective: 1200 }}
      >
        {/* Ambient Green Aura Glow behind blobs */}
        <div
          className="absolute inset-4 rounded-full bg-[#92CC64]/22 blur-3xl -z-10 pointer-events-none transition-all duration-700"
          style={{
            transform: isHovered ? 'scale(1.15)' : 'scale(1.0)',
            opacity: isHovered ? 0.38 : 0.24,
          }}
          aria-hidden="true"
        />

        {/* 
          ======================================================================
          LAYER 1: Mint Green Organic Blobs Background
          ======================================================================
        */}
        <div
          className="absolute inset-0 w-full h-full pointer-events-none transition-transform duration-200 ease-out"
          style={{
            transform: isMobile || prefersReducedMotion
              ? 'none'
              : 'perspective(1200px) translate3d(var(--blobs-tx, 0px), var(--blobs-ty, 0px), 0) rotateX(var(--blobs-rx, 0deg)) rotateY(var(--blobs-ry, 0deg))',
            transformStyle: 'preserve-3d',
          }}
        >
          <div className={`relative w-full h-full flex items-center justify-center ${prefersReducedMotion ? '' : 'animate-float-gentle'}`}>
            <picture>
              <source
                media="(max-width: 640px)"
                srcSet="/layered-mint-green-organic-blobs-m.webp 640w"
                sizes="100vw"
                type="image/webp"
              />
              <source
                srcSet="/layered-mint-green-organic-blobs-768.webp 768w, /layered-mint-green-organic-blobs.webp 1024w"
                sizes="(min-width: 1280px) 560px, (min-width: 641px) 45vw, 100vw"
                type="image/webp"
              />
              <img
                src="/layered-mint-green-organic-blobs.webp"
                srcSet="/layered-mint-green-organic-blobs-768.webp 768w, /layered-mint-green-organic-blobs.webp 1024w"
                sizes="(min-width: 1280px) 560px, (min-width: 641px) 45vw, 100vw"
                alt="Yassine Chouraichi - Consultant SEO et Architecte Web"
                aria-hidden="true"
                width={1024}
                height={682}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-contain filter contrast-[1.04] saturate-[1.05]"
              />
            </picture>
          </div>
        </div>

        {/* 
          ======================================================================
          LAYER 2: Yassine CHOURAICHI Portrait (Foreground)
          ======================================================================
        */}
        <div
          className="absolute inset-0 w-full h-full pointer-events-none z-10 transition-transform duration-200 ease-out"
          style={{
            transform: isMobile || prefersReducedMotion
              ? 'none'
              : 'perspective(1200px) translate3d(var(--profile-tx, 0px), var(--profile-ty, 0px), 0) rotateX(var(--profile-rx, 0deg)) rotateY(var(--profile-ry, 0deg))',
            transformStyle: 'preserve-3d',
          }}
        >
          <div className={`relative w-full h-full flex items-center justify-center filter drop-shadow-[0_16px_28px_rgba(23,27,25,0.08)] ${prefersReducedMotion ? '' : 'animate-float-laptop'}`}>
            <picture>
              <source
                media="(max-width: 640px)"
                srcSet="/own_image_profial-m.webp 640w"
                sizes="100vw"
                type="image/webp"
              />
              <source
                srcSet="/own_image_profial-768.webp 768w, /own_image_profial.webp 1024w"
                sizes="(min-width: 1280px) 560px, (min-width: 641px) 45vw, 100vw"
                type="image/webp"
              />
              <img
                src="/own_image_profial.webp"
                srcSet="/own_image_profial-768.webp 768w, /own_image_profial.webp 1024w"
                sizes="(min-width: 1280px) 560px, (min-width: 641px) 45vw, 100vw"
                alt={
                  lang === 'en' || authorRole.toLowerCase().includes('seo consultant')
                    ? 'Yassine Chouraichi, SEO consultant and web developer.'
                    : 'Yassine Chouraichi, consultant SEO et développeur web.'
                }
                width={1024}
                height={682}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-contain"
              />
            </picture>
          </div>
        </div>
      </div>

      {/* 
        ========================================================================
        MINIMALIST CREDENTIAL CARD (Spacious & Clean, Below Portrait)
        ========================================================================
      */}
      <div className="mt-4 w-full max-w-[420px] bg-white rounded-2xl border border-[#E8EAE5] px-4 py-3 shadow-[0_4px_16px_rgba(23,25,22,0.04)] flex items-center justify-between gap-3 animate-fade-in-up">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="text-sm font-bold text-[#171916] truncate font-display">
              {authorName}
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#3F7A1F] shrink-0" />
          </div>
          <p className="text-xs text-[#525650] truncate">
            {authorRole}
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-[#EBF6E4] text-[#171916] border border-[#C8E5B4] px-2.5 py-1 rounded-xl text-[11px] font-semibold shrink-0">
          <Zap className="w-3.5 h-3.5 text-[#3F7A1F]" />
          <span>{authorBadge}</span>
        </div>
      </div>
    </div>
  );
};
