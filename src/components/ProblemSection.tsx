import React from 'react';
import { EyeOff, UserX, Trophy, HelpCircle, ArrowRight } from 'lucide-react';
import { LocaleContent } from '../data/portfolioData';
import { Button } from './ui/Button';
import { useScrollReveal } from '../hooks/useScrollReveal';

const problemIconMap: Record<string, React.ElementType> = {
  invisible: EyeOff,
  'low-conversion': UserX,
  'competitors-ahead': Trophy,
  'unclear-presence': HelpCircle,
};

interface ProblemSectionProps {
  t: LocaleContent['problems'];
  onOpenContact: () => void;
}

export const ProblemSection: React.FC<ProblemSectionProps> = ({ t, onOpenContact }) => {
  const { ref, isVisible } = useScrollReveal();

  return (
    <section ref={ref} className="py-16 md:py-24 relative bg-[#FAFAF8] cv-auto overflow-hidden" id="challenge">
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        {/* Section Header */}
        <div className={`max-w-2xl mb-14 md:mb-16 transition-all duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
        }`}>
          <div className="flex items-center gap-2 mb-3 text-xs font-semibold uppercase tracking-wider text-[#525650]">
            <span>{t.label}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#171916] leading-tight mb-4 font-display">
            {t.heading}
          </h2>
          <p className="text-base text-[#525650] leading-relaxed">
            {t.description}
          </p>
        </div>

        {/* 4 Diagnosis Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
          {t.items.map((problem, idx) => {
            const Icon = problemIconMap[problem.id] || EyeOff;
            return (
              <div
                key={problem.id}
                style={{ transitionDelay: `${idx * 70}ms` }}
                className={`bg-white rounded-2xl border border-[#E8EAE5] p-6 sm:p-8 flex flex-col justify-between hover:border-[#92CC64] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:shadow-[0_12px_32px_rgba(23,25,22,0.06)] hover:-translate-y-1 group ${
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="font-mono text-xs font-semibold text-[#525650]">
                      {problem.number}
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#F1F2EE] text-[#171916] flex items-center justify-center group-hover:bg-[#EBF6E4] group-hover:text-[#276A3C] transition-colors duration-200">
                      <Icon className="w-4 h-4 transition-transform duration-200 group-hover:scale-110" />
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-[#171916] mb-2.5 font-display">
                    {problem.title}
                  </h3>

                  <blockquote className="text-sm font-medium text-[#171916]/90 italic mb-3 border-l-2 border-[#92CC64] pl-3 py-0.5">
                    "{problem.quote}"
                  </blockquote>

                  <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-6">
                    {problem.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E8EAE5]/80 flex items-center justify-between text-xs">
                  <span className="text-[#525650]">Levier stratégique :</span>
                  <span className="font-semibold text-[#171916]">{problem.solutionHighlight}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Impact Thesis Banner with Ambient Nebula, Matrix Pattern & Floating Particles */}
        <div className={`bg-[#171B19] rounded-3xl p-8 sm:p-11 text-[#FAFAF8] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative overflow-hidden border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.15),0_18px_50px_rgba(23,27,25,0.35)] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}>
          {/* Ambient Breathing Radial Emerald Nebula */}
          <div
            className="absolute -top-20 -right-20 w-[420px] h-[320px] bg-[#92CC64]/20 rounded-full blur-[90px] pointer-events-none animate-pulse"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-20 left-1/4 w-[300px] h-[200px] bg-[#92CC64]/12 rounded-full blur-[80px] pointer-events-none"
            aria-hidden="true"
          />

          {/* Ambient Dot Matrix Grid Overlay */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.12]"
            style={{
              backgroundImage: `radial-gradient(#FAFAF8 0.75px, transparent 0.75px)`,
              backgroundSize: '24px 24px',
            }}
            aria-hidden="true"
          />

          {/* Living Luminous Ambient Points */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
            <div className="absolute top-1/4 right-1/3 w-1.5 h-1.5 rounded-full bg-[#92CC64] blur-[0.5px] opacity-70 animate-pulse" />
            <div className="absolute bottom-1/3 right-1/6 w-2 h-2 rounded-full bg-[#92CC64] blur-[1px] opacity-50 animate-pulse" style={{ animationDelay: '1.8s' }} />
            <div className="absolute top-1/2 left-1/12 w-1.5 h-1.5 rounded-full bg-[#92CC64] blur-[0.5px] opacity-40 animate-pulse" style={{ animationDelay: '3.2s' }} />
          </div>

          <div className="max-w-xl relative z-10">
            <span className="text-[11px] font-mono uppercase tracking-widest text-[#92CC64] font-semibold block mb-2">
              {t.thesisLabel}
            </span>
            <p className="text-lg sm:text-xl md:text-[1.35rem] font-medium tracking-tight text-white leading-snug">
              "{t.thesisQuote}"
            </p>
          </div>

          <div className="relative z-10 shrink-0">
            <Button
              variant="primary"
              size="md"
              withGlow={true}
              icon={<ArrowRight className="w-3.5 h-3.5 text-[#171916]" strokeWidth={2.4} />}
              iconPosition="right"
              iconAnimation="horizontal"
              onClick={onOpenContact}
            >
              {t.thesisCta}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
