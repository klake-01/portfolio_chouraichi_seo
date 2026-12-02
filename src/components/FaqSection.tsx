import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { LocaleContent } from '../data/portfolioData';

interface FaqSectionProps {
  t: LocaleContent['faq'];
}

export const FaqSection: React.FC<FaqSectionProps> = ({ t }) => {
  const [openIndices, setOpenIndices] = useState<number[]>([0]);

  const toggleIndex = (index: number) => {
    setOpenIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  return (
    <section className="py-16 md:py-24 bg-[#F1F2EE]/40 border-t border-[#E8EAE5] cv-auto" id="faq">
      <div className="max-w-4xl mx-auto px-6 sm:px-8">
        {/* Section Header */}
        <div className="text-center max-w-xl mx-auto mb-14">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#525650] block mb-2">
            {t.label}
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#171916] leading-tight mb-3">
            {t.heading}
          </h2>
          <p className="text-sm text-[#525650]">
            {t.subtitle}
          </p>
        </div>

        {/* 7 Specific Accordion Items */}
        <div className="space-y-3.5">
          {t.items.map((item, index) => {
            const isOpen = openIndices.includes(index);
            return (
              <div
                key={index}
                className="bg-white rounded-2xl border border-[#E8EAE5] transition-all duration-200 overflow-hidden shadow-xs hover:border-[#171916]/30"
              >
                <button type="button"
                  onClick={() => toggleIndex(index)}
                  className="w-full py-5 px-6 sm:px-7 text-left flex items-center justify-between gap-4 cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span className="text-base font-bold text-[#171916] pr-2">
                    {item.question}
                  </span>
                  <span className="w-8 h-8 rounded-full bg-[#FAFAF8] border border-[#E8EAE5] flex items-center justify-center text-[#171916] shrink-0 transition-transform">
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </span>
                </button>

                {isOpen && (
                  <div className="px-6 sm:px-7 pb-6 pt-1 text-xs sm:text-sm text-[#525650] leading-relaxed border-t border-[#E8EAE5]/60 animate-in fade-in duration-150">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
