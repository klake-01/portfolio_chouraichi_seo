import React, { useState, useEffect, useCallback, useRef } from 'react';
import { BarChart3, Search, Users, TrendingUp, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { LocaleContent } from '../data/portfolioData';
import { useScrollReveal } from '../hooks/useScrollReveal';

const iconMap = {
  BarChart3,
  Search,
  Users,
  TrendingUp,
};

// Strategic pillar badges to enrich narrative clarity
const pillarBadges = [
  'Sur Mesure & ROI',
  'Interlocuteur Unique',
  'Preuves & Algorithmes',
  'Transparence Totale',
];

interface TrustStripProps {
  t: LocaleContent['trustStrip'];
  lang?: 'fr' | 'en';
}

export const TrustStrip: React.FC<TrustStripProps> = ({ t, lang = 'fr' }) => {
  const isEn = lang === 'en';
  const { ref, isVisible } = useScrollReveal();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const total = t.props.length;

  const nextCard = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const prevCard = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Autoplay with pause-on-hover/touch
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      nextCard();
    }, 4500);
    return () => clearInterval(interval);
  }, [isPaused, nextCard]);

  // Touch swipe support for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsPaused(true);
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    setIsPaused(false);
    if (touchStartX === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 45) {
      if (diff > 0) nextCard();
      else prevCard();
    }
    setTouchStartX(null);
  };

  return (
    <section
      ref={ref}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="border-y border-[#E8EAE5] bg-[#F1F2EE]/45 py-14 sm:py-20 md:py-24 relative overflow-hidden cv-auto"
      id="philosophy"
    >
      {/* Ambient background soft radial glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-[#92CC64]/12 rounded-full blur-[90px] pointer-events-none -z-10"
        aria-hidden="true"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Section Header */}
        <div
          className={`text-center max-w-2xl mx-auto mb-10 sm:mb-14 transition-all duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
          }`}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-[11px] font-semibold tracking-wider uppercase mb-3 shadow-2xs font-mono">
            <Sparkles className="w-3 h-3 text-[#3F7A1F]" />
            <span>{t.label}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-[2.25rem] font-bold tracking-tight text-[#171916] leading-tight font-display text-balance">
            {t.heading}
          </h2>
        </div>

        {/* 3D PERSPECTIVE COVERFLOW CAROUSEL VIEWPORT */}
        <div
          className="relative w-full max-w-3xl mx-auto h-[290px] sm:h-[310px] md:h-[320px] flex items-center justify-center overflow-hidden [perspective:1000px] select-none"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {t.props.map((prop, idx) => {
            const IconComponent = iconMap[prop.icon as keyof typeof iconMap] || TrendingUp;
            const badge = pillarBadges[idx] || 'Pilier Fondamental';

            // Calculate cyclic relative distance from active index
            let offset = (idx - activeIndex + total) % total;
            if (offset > total / 2) offset -= total;

            const isActive = offset === 0;
            const isLeft = offset === -1 || (total === 2 && offset === 1);
            const isRight = offset === 1;
            const isBehind = Math.abs(offset) > 1;

            return (
              <div
                key={prop.title}
                onClick={() => {
                  if (!isActive) setActiveIndex(idx);
                }}
                className={`absolute transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] w-[88vw] max-w-[320px] sm:max-w-[400px] md:max-w-[450px] p-6 sm:p-8 rounded-3xl cursor-pointer ${
                  isActive
                    ? 'bg-white border-2 border-[#92CC64] shadow-[0_20px_50px_rgba(23,25,22,0.1),0_0_0_1px_rgba(146,204,100,0.3)] z-30 opacity-100 cursor-default'
                    : 'bg-white/85 backdrop-blur-md border border-[#E8EAE5] shadow-[0_8px_24px_rgba(23,25,22,0.04)] hover:border-[#92CC64]/60'
                }`}
                style={{
                  transform: isActive
                    ? 'translate3d(0, 0, 0) scale(1) rotateY(0deg)'
                    : isLeft
                    ? 'translate3d(-52%, 0, -80px) scale(0.86) rotateY(18deg)'
                    : isRight
                    ? 'translate3d(52%, 0, -80px) scale(0.86) rotateY(-18deg)'
                    : 'translate3d(0, 0, -180px) scale(0.7) rotateY(0deg)',
                  opacity: isActive ? 1 : isBehind ? 0 : 0.85, // side cards stay legible (WCAG 1.4.3)
                  zIndex: isActive ? 30 : isBehind ? 5 : 20,
                  pointerEvents: isBehind ? 'none' : 'auto',
                  visibility: isBehind ? 'hidden' : 'visible',
                }}
                aria-hidden={!isActive}
              >
                {/* Card Top: Number, Icon & Strategic Badge */}
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-[#FAFAF8] border border-[#E8EAE5] text-[#171916]">
                      0{idx + 1}
                    </span>
                    <span className="text-[10px] font-mono uppercase tracking-wider font-semibold text-[#1E5530] bg-[#EBF6E4] px-2 py-0.5 rounded-full border border-[#C8E5B4]/60">
                      {badge}
                    </span>
                  </div>

                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                      isActive
                        ? 'bg-[#EBF6E4] text-[#276A3C] shadow-2xs border border-[#C8E5B4]'
                        : 'bg-[#FAFAF8] text-[#525650] border border-[#E8EAE5]'
                    }`}
                  >
                    <IconComponent className="w-5 h-5 transition-transform duration-300" />
                  </div>
                </div>

                {/* Card Title & Headline */}
                <h3 className="text-base sm:text-lg font-bold text-[#171916] mb-2 font-display">
                  {prop.title}
                </h3>

                {/* Narrative Description */}
                <p className="text-xs sm:text-sm leading-relaxed text-[#525650]">
                  {prop.description}
                </p>

                {/* Active Indicator Sheen Line */}
                {isActive && (
                  <div className="mt-5 pt-4 border-t border-[#E8EAE5]/70 flex items-center justify-between">
                    <span className="text-[11px] font-medium text-[#276A3C] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#92CC64] animate-pulse" />
                      Principe fondamental appliqué
                    </span>
                    <span className="text-[11px] font-mono text-[#525650]">
                      {idx + 1} / {total}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* INTERACTIVE CONTROLS & PAGINATION */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 relative z-40">
          {/* Arrow Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prevCard}
              className="w-10 h-10 rounded-full bg-white border border-[#E8EAE5] text-[#171916] flex items-center justify-center hover:bg-[#EBF6E4] hover:border-[#C8E5B4] hover:text-[#276A3C] transition-all duration-200 shadow-xs cursor-pointer active:scale-95"
              aria-label={isEn ? 'Previous pillar' : 'Pilier précédent'}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Step Pagination Pills */}
            <div className="flex items-center gap-1.5 bg-white/90 backdrop-blur-sm border border-[#E8EAE5] rounded-full p-1 shadow-xs">
              {t.props.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveIndex(i)}
                  className={`px-3 py-1 rounded-full text-xs font-mono font-bold transition-all duration-200 cursor-pointer ${
                    activeIndex === i
                      ? 'bg-[#92CC64] text-[#171916] shadow-2xs'
                      : 'text-[#525650] hover:text-[#171916] hover:bg-[#F1F2EE]'
                  }`}
                  aria-label={`0${i + 1} — ${isEn ? 'go to pillar' : 'aller au pilier'} ${i + 1}`}
                  aria-current={activeIndex === i ? 'true' : undefined}
                >
                  0{i + 1}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={nextCard}
              className="w-10 h-10 rounded-full bg-white border border-[#E8EAE5] text-[#171916] flex items-center justify-center hover:bg-[#EBF6E4] hover:border-[#C8E5B4] hover:text-[#276A3C] transition-all duration-200 shadow-xs cursor-pointer active:scale-95"
              aria-label={isEn ? 'Next pillar' : 'Pilier suivant'}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
