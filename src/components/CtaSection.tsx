import React from 'react';
import { ArrowRight } from 'lucide-react';
import { LocaleContent } from '../data/portfolioData';
import { Button } from './ui/Button';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface CtaSectionProps {
  t: LocaleContent['cta'];
  onOpenContact: () => void;
  onExploreServices: () => void;
}

export const CtaSection: React.FC<CtaSectionProps> = ({
  t,
  onOpenContact,
  onExploreServices,
}) => {
  const { ref, isVisible } = useScrollReveal();

  return (
    <section ref={ref} className="bg-[#171B19] text-[#FAFAF8] py-16 md:py-24 relative overflow-hidden cv-auto">
      {/* Ambient gradient glow in the dark section using official #92CC64 */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-[#92CC64]/18 rounded-full blur-[120px] pointer-events-none"
        aria-hidden="true"
      />

      <div
        className="absolute inset-0 pointer-events-none opacity-[0.12]"
        style={{
          backgroundImage: `radial-gradient(#FAFAF8 0.75px, transparent 0.75px)`,
          backgroundSize: '28px 28px',
        }}
        aria-hidden="true"
      />

      <div className={`max-w-4xl mx-auto px-6 sm:px-8 text-center relative z-10 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
      }`}>
        <span className="inline-block text-xs font-mono uppercase tracking-widest text-[#92CC64] mb-4">
          {t.label}
        </span>

        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-[1.12] mb-6 text-balance font-display">
          {t.heading}
        </h2>

        <p className="text-base sm:text-lg text-white/75 max-w-2xl mx-auto leading-relaxed mb-10 text-balance">
          {t.description}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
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
            variant="darkSecondary"
            size="lg"
            icon={<ArrowRight className="w-4 h-4 text-[#92CC64]" strokeWidth={2.4} />}
            iconPosition="right"
            iconAnimation="horizontal"
            onClick={onExploreServices}
          >
            {t.secondaryCta}
          </Button>
        </div>

        {/* Small trust indicator below buttons */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-wrap items-center justify-center gap-6 text-xs text-white/65">
          <span>{t.reassurance1}</span>
          <span aria-hidden="true">·</span>
          <span>{t.reassurance2}</span>
          <span aria-hidden="true">·</span>
          <span>{t.reassurance3}</span>
        </div>
      </div>
    </section>
  );
};
