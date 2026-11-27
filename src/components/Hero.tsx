import React, { useRef, useCallback } from 'react';
import { ArrowRight } from 'lucide-react';
import { Language, LocaleContent } from '../data/portfolioData';
import { Button } from './ui/Button';
import { LaptopVisual } from './LaptopVisual';

interface HeroProps {
  lang: Language;
  t: LocaleContent['hero'];
  onOpenContact: () => void;
  onExploreWork: () => void;
}

export const Hero: React.FC<HeroProps> = ({ lang, t, onOpenContact, onExploreWork }) => {
  const heroRef = useRef<HTMLElement | null>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    if (!heroRef.current || !window.matchMedia('(pointer: fine)').matches) return;
    const rect = heroRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    heroRef.current.style.setProperty('--spotlight-x', `${x}px`);
    heroRef.current.style.setProperty('--spotlight-y', `${y}px`);
  }, []);

  return (
    <section
      ref={heroRef}
      onMouseMove={handleMouseMove}
      className="relative -mt-16 sm:-mt-20 pt-20 sm:pt-24 md:pt-28 pb-10 md:pb-14 overflow-hidden"
    >
      {/* Dynamic Ambient Pointer Spotlight (Active on Fine Pointer Devices) */}
      <div
        className="absolute inset-0 pointer-events-none opacity-0 hover:opacity-100 transition-opacity duration-500 hidden sm:block -z-10"
        style={{
          background: `radial-gradient(600px circle at var(--spotlight-x, 50%) var(--spotlight-y, 30%), rgba(146, 204, 100, 0.12), transparent 70%)`,
        }}
        aria-hidden="true"
      />

      {/* Background ambient grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.35]"
        style={{
          backgroundImage: `radial-gradient(#171916 0.75px, transparent 0.75px)`,
          backgroundSize: '32px 32px',
        }}
        aria-hidden="true"
      />

      {/* Subtle Luminous Ambient Points (Green light particles) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10" aria-hidden="true">
        <div className="absolute top-1/4 left-1/6 w-1.5 h-1.5 rounded-full bg-[#92CC64] blur-[0.5px] opacity-60 animate-pulse" />
        <div className="absolute top-1/3 right-1/4 w-2 h-2 rounded-full bg-[#92CC64] blur-[1px] opacity-40 animate-pulse" style={{ animationDelay: '1.2s' }} />
        <div className="absolute bottom-1/4 left-1/3 w-1.5 h-1.5 rounded-full bg-[#92CC64] blur-[0.5px] opacity-50 animate-pulse" style={{ animationDelay: '2.4s' }} />
        <div className="absolute top-1/2 right-1/12 w-2 h-2 rounded-full bg-[#92CC64] blur-[1px] opacity-35 animate-pulse" style={{ animationDelay: '3.6s' }} />
      </div>

      <div className="max-w-6xl mx-auto px-6 sm:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: Heading, Value Proposition & Action Buttons */}
          <div className="lg:col-span-6 flex flex-col items-start">
            {/* Main Headline: Single semantic H1 with Organic Green Souligne Effect */}
            <h1 className="text-3xl sm:text-4xl lg:text-[3.1rem] font-bold tracking-tight text-[#171916] leading-[1.12] mb-5 text-balance">
              {t.h1}{' '}
              <span className="text-[#171916]/80 font-normal">{t.h1Span1}</span>{' '}
              <span className="relative inline-block sm:whitespace-nowrap">
                <span className="relative z-10">{t.h1Span2}</span>
                {/* Organic Hand-Drawn Green Souligne (Underline) in #92CC64 */}
                <svg
                  className="absolute -bottom-2 left-0 w-full h-3.5 text-[#92CC64] pointer-events-none overflow-visible"
                  viewBox="0 0 260 14"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    className="animate-draw-underline"
                    d="M3 9.5 C 55 3.5, 145 2.5, 255 7.5 C 190 10.5, 95 11.5, 35 11"
                    stroke="#92CC64"
                    strokeWidth="3.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </h1>

            {/* Supporting Copy */}
            <p className="text-base sm:text-lg text-[#525650] leading-relaxed mb-7 max-w-xl">
              {t.description}
            </p>

            {/* Action CTAs (Using Professional Button Design System with Zero URL Icons) */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto mb-9">
              <Button
                variant="primary"
                size="lg"
                withGlow={true}
                icon={<ArrowRight className="w-4 h-4 text-[#171916]" strokeWidth={2.4} />}
                iconPosition="right"
                iconAnimation="horizontal"
                onClick={onOpenContact}
              >
                {t.primaryCta}
              </Button>

              <Button
                variant="secondary"
                size="lg"
                icon={<ArrowRight className="w-4 h-4 text-[#171916]" strokeWidth={2.4} />}
                iconPosition="right"
                iconAnimation="horizontal"
                onClick={onExploreWork}
              >
                {t.secondaryCta}
              </Button>
            </div>

            {/* Three Value Indicators: Refined Micro-Cards with Tabular Figures & Soft Hover Depth */}
            <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-3 pt-5 border-t border-[#E8EAE5]">
              <div className="p-3.5 rounded-xl bg-white/70 border border-[#E8EAE5] hover:border-[#C8E5B4] hover:bg-white hover:shadow-xs transition-all duration-200 group">
                <span className="block text-xs font-semibold text-[#171916] mb-1 font-mono-numbers">
                  {t.valueIndicators.val1Title}
                </span>
                <span className="block text-xs text-[#525650] leading-snug">
                  {t.valueIndicators.val1Desc}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-white/70 border border-[#E8EAE5] hover:border-[#C8E5B4] hover:bg-white hover:shadow-xs transition-all duration-200 group">
                <span className="block text-xs font-semibold text-[#171916] mb-1 font-mono-numbers">
                  {t.valueIndicators.val2Title}
                </span>
                <span className="block text-xs text-[#525650] leading-snug">
                  {t.valueIndicators.val2Desc}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-white/70 border border-[#E8EAE5] hover:border-[#C8E5B4] hover:bg-white hover:shadow-xs transition-all duration-200 group">
                <span className="block text-xs font-semibold text-[#171916] mb-1 font-mono-numbers">
                  {t.valueIndicators.val3Title}
                </span>
                <span className="block text-xs text-[#525650] leading-snug">
                  {t.valueIndicators.val3Desc}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Realistic 3D Laptop SEO Visual */}
          <div className="lg:col-span-6 w-full flex items-center justify-center">
            <LaptopVisual lang={lang} />
          </div>
        </div>
      </div>
    </section>
  );
};
