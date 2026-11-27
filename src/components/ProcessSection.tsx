import React, { useState } from 'react';
import { Search, Target, Code2, TrendingUp, Check, ArrowRight, Zap } from 'lucide-react';
import { LocaleContent, ProcessItem } from '../data/portfolioData';
import { useScrollReveal } from '../hooks/useScrollReveal';

// Dedicated step icons representing each distinct phase
const stepIcons = [Search, Target, Code2, TrendingUp];

// Distinct step phase subtitles / keywords
const stepPhases = ['Phase 01', 'Phase 02', 'Phase 03', 'Phase 04'];

interface ProcessSectionProps {
  t: LocaleContent['process'];
}

export const ProcessSection: React.FC<ProcessSectionProps> = ({ t }) => {
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);
  const { ref, isVisible } = useScrollReveal();

  return (
    <section ref={ref} className="py-20 md:py-28 bg-[#F1F2EE]/45 border-t border-[#E8EAE5] relative overflow-hidden cv-auto" id="process">
      {/* Background ambient radial glow */}
      <div
        className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#92CC64]/10 rounded-full blur-3xl pointer-events-none -z-10"
        aria-hidden="true"
      />

      <div className="max-w-6xl mx-auto px-6 sm:px-8 relative">
        {/* SECTION HEADER */}
        <div className={`max-w-3xl mb-12 md:mb-16 transition-all duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
        }`}>
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-xs font-semibold uppercase tracking-wider text-[#171916] mb-4 shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#92CC64]" />
              {t.label}
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-bold tracking-tight text-[#171916] leading-[1.18] mb-4 font-display">
              {t.heading}
            </h2>

            <p className="text-base sm:text-lg text-[#525650] leading-relaxed">
              {t.subtitle}
            </p>
          </div>
        </div>

        {/* PROGRESSION TIMELINE BAR (Desktop & Tablet Quick Overview) */}
        <div className={`hidden md:block mb-10 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}>
          <div className="bg-white rounded-2xl border border-[#E8EAE5] p-3 shadow-xs">
            <div className="grid grid-cols-4 gap-2 relative">
              {t.steps.map((step, idx) => {
                const Icon = stepIcons[idx] || Search;
                const isHovered = hoveredStep === idx;
                return (
                  <div
                    key={step.number}
                    onMouseEnter={() => setHoveredStep(idx)}
                    onMouseLeave={() => setHoveredStep(null)}
                    className={`flex items-center gap-3 p-2.5 rounded-xl transition-all duration-200 cursor-default ${
                      isHovered
                        ? 'bg-[#EBF6E4] border border-[#C8E5B4] shadow-xs'
                        : 'bg-transparent border border-transparent'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono text-xs font-bold shrink-0 transition-colors duration-200 ${
                      isHovered ? 'bg-[#92CC64] text-[#171916]' : 'bg-[#FAFAF8] border border-[#E8EAE5] text-[#171916]'
                    }`}>
                      {step.number}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block text-[11px] font-mono text-[#525650] leading-none mb-1">
                        {stepPhases[idx]}
                      </span>
                      <span className="block text-xs font-bold text-[#171916] truncate font-display">
                        {step.title}
                      </span>
                    </div>
                    {idx < 3 && (
                      <ArrowRight className="w-3.5 h-3.5 text-[#525650]/40 shrink-0 ml-1 hidden lg:block" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* EXECUTIVE 2x2 PROCESS ROADMAP GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-7">
          {t.steps.map((step, idx) => {
            const Icon = stepIcons[idx] || Search;
            const isHovered = hoveredStep === idx;

            return (
              <div
                key={step.number}
                onMouseEnter={() => setHoveredStep(idx)}
                onMouseLeave={() => setHoveredStep(null)}
                style={{ transitionDelay: `${idx * 75}ms` }}
                className={`group bg-white rounded-2xl border p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] relative overflow-hidden ${
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
                } ${
                  isHovered
                    ? 'border-[#92CC64] shadow-[0_16px_40px_rgba(23,25,22,0.08)] -translate-y-1.5'
                    : 'border-[#E8EAE5] hover:border-[#92CC64]/60 shadow-xs'
                }`}
              >
                {/* Accent top color beam */}
                <div
                  className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#92CC64] to-[#7DB950] transition-opacity duration-300 ${
                    isHovered ? 'opacity-100' : 'opacity-0'
                  }`}
                  aria-hidden="true"
                />

                <div>
                  {/* Top Header: Phase Badge + Step Icon */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="inline-flex items-center gap-2 bg-[#FAFAF8] border border-[#E8EAE5] px-2.5 py-1 rounded-lg">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#92CC64]" />
                      <span className="font-mono text-xs font-bold text-[#171916]">
                        {stepPhases[idx]}
                      </span>
                    </div>

                    <div className="w-9 h-9 rounded-xl bg-[#EBF6E4] border border-[#C8E5B4]/60 flex items-center justify-center text-[#171916] transition-colors duration-250 group-hover:bg-[#92CC64]">
                      <Icon className="w-4 h-4 text-[#171916] transition-transform duration-250 group-hover:scale-110" />
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg sm:text-xl font-bold text-[#171916] font-display mb-2">
                    {step.title}
                  </h3>

                  {/* Strategic Focus / Summary */}
                  <p className="text-xs sm:text-sm font-semibold text-[#171916]/85 mb-2 leading-snug">
                    {step.summary}
                  </p>

                  {/* Detailed Execution Narrative */}
                  <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-6">
                    {step.description}
                  </p>
                </div>

                {/* Key Deliverables Panel (2-Column Grid on Tablet/Desktop) */}
                <div className="bg-[#FAFAF8] rounded-xl p-4 border border-[#E8EAE5]/70">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#171916] mb-3 font-display">
                    <Zap className="w-3.5 h-3.5 text-[#276A3C]" />
                    <span>{t.milestoneLabel}</span>
                  </div>

                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                    {step.keyDeliverables.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-[#525650] leading-snug">
                        <Check className="w-3.5 h-3.5 text-[#276A3C] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
