import React from 'react';
import { Briefcase, LineChart, HeartHandshake, ShieldCheck } from 'lucide-react';
import { Language, LocaleContent } from '../data/portfolioData';
import { ProfileVisual } from './ProfileVisual';
import { useScrollReveal } from '../hooks/useScrollReveal';

const differentiatorIcons: Record<string, React.ElementType> = {
  Briefcase,
  LineChart,
  HeartHandshake,
  ShieldCheck,
};

const pillarBadges = [
  { fr: 'VISION ROI', en: 'ROI FOCUS' },
  { fr: 'DONNÉES SERP', en: 'SERP DATA' },
  { fr: 'EXPÉRIENCE UX', en: 'UX DRIVEN' },
  { fr: 'PÉRENNITÉ GOOGLE', en: 'LONG TERM' },
];

interface WhyWorkWithMeProps {
  t: LocaleContent['whyWork'];
  lang?: Language;
}

/**
 * Section: Why Work With Me (Executive Profile & Strategic Differentiators)
 * 
 * - Minimalist, high-end executive presentation without redundant administrative badges.
 * - Executive Manifesto: Market Reality vs Direct Engineering Bridge side-by-side.
 * - Left Zone: Dual-Layer Profile Visual with physical 3D mouse parallax and verified credential pill.
 * - Right Zone: 4 Strategic Differentiators in a staggered luxury bento grid with micro-spring lifts.
 * - 100% GPU-composited CSS transitions, 0px horizontal overflow across all viewports.
 */
export const WhyWorkWithMe: React.FC<WhyWorkWithMeProps> = ({ t, lang = 'fr' }) => {
  const { ref, isVisible } = useScrollReveal({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const isEn = lang === 'en';

  return (
    <section
      ref={ref}
      id="about"
      className="py-20 md:py-28 bg-[#F1F2EE]/45 border-y border-[#E8EAE5] relative overflow-hidden cv-auto"
    >
      {/* Background ambient radial glow */}
      <div
        className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[450px] h-[450px] bg-[#92CC64]/12 rounded-full blur-[100px] pointer-events-none -z-10"
        aria-hidden="true"
      />

      <div className="max-w-6xl mx-auto px-6 sm:px-8 relative">
        {/* 
          ======================================================================
          TOP SECTION HEADER: Executive Manifesto & Strategic Positioning
          ======================================================================
        */}
        <div
          className={`max-w-4xl mb-12 md:mb-16 transition-all duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
          }`}
        >
          <h2 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-[#171916] leading-[1.18] mb-6 font-display text-balance">
            {t.heading}{' '}
            <span className="font-normal text-[#171916]/80">{t.headingSub}</span>
          </h2>

          {/* Executive Manifesto Grid: Market Reality vs Direct Solution */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 p-5 sm:p-7 rounded-2xl bg-white border border-[#E8EAE5] shadow-xs">
            <div className="border-l-2 border-[#92CC64] pl-4 sm:pl-5">
              <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-[#276A3C] block mb-1.5">
                {isEn ? 'MARKET DIAGNOSIS' : 'CONSTAT DU MARCHÉ'}
              </span>
              <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">
                {t.p1}
              </p>
            </div>
            <div className="border-l-2 border-[#276A3C] pl-4 sm:pl-5">
              <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-[#276A3C] block mb-1.5">
                {isEn ? 'THE DIRECT BRIDGE' : 'NOTRE APPROCHE DIRECTE'}
              </span>
              <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">
                {t.p2}
              </p>
            </div>
          </div>
        </div>

        {/* 
          ======================================================================
          MAIN INTERACTIVE GRID: Profile Visual (Left) + 4 Differentiators (Right)
          ======================================================================
        */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: Dual-Layer Profile Visual */}
          <div
            className={`lg:col-span-5 flex justify-center lg:justify-start transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            <ProfileVisual
              authorName={t.authorName}
              authorRole={t.authorRole}
              authorBadge={t.authorBadge}
              lang={lang}
            />
          </div>

          {/* Right Column: 4 Strategic Differentiators in 2x2 Bento Grid */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {t.differentiators.map((item, index) => {
                const Icon = differentiatorIcons[item.icon] || Briefcase;
                const badge = isEn ? pillarBadges[index]?.en : pillarBadges[index]?.fr;

                return (
                  <div
                    key={item.title}
                    style={{ transitionDelay: `${index * 75}ms` }}
                    className={`group bg-white rounded-2xl border border-[#E8EAE5] p-5 sm:p-6 hover:border-[#92CC64] hover:shadow-[0_16px_36px_rgba(23,25,22,0.06)] hover:-translate-y-1.5 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] flex flex-col justify-between ${
                      isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                    }`}
                  >
                    <div>
                      {/* Top Row: Icon + Step Counter & Pillar Tag */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 rounded-xl bg-[#EBF6E4] border border-[#C8E5B4]/60 flex items-center justify-center text-[#171916] transition-colors duration-250 group-hover:bg-[#92CC64] group-hover:text-[#171916]">
                          <Icon className="w-5 h-5 text-[#171916] transition-transform duration-250 group-hover:scale-110" />
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#FAFAF8] text-[#276A3C] border border-[#E8EAE5]">
                            {badge}
                          </span>
                          <span className="font-mono text-xs font-bold text-[#525650] tracking-wider">
                            0{index + 1}
                          </span>
                        </div>
                      </div>

                      {/* Title */}
                      <h3 className="text-base font-bold text-[#171916] mb-1.5 font-display group-hover:text-[#171916]">
                        {item.title}
                      </h3>

                      {/* Summary */}
                      <p className="text-xs sm:text-sm font-medium text-[#171916]/85 mb-3 leading-snug">
                        {item.description}
                      </p>
                    </div>

                    {/* Detailed Context */}
                    <p className="text-xs text-[#525650] leading-relaxed pt-3 border-t border-[#E8EAE5]/70">
                      {item.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
