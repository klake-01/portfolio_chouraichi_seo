import React from 'react';
import { Quote, ShieldCheck, HeartHandshake, Eye } from 'lucide-react';
import { LocaleContent } from '../data/portfolioData';

const principleIcons: Record<string, React.ElementType> = {
  Eye,
  ShieldCheck,
  HeartHandshake,
};

interface TestimonialsSectionProps {
  t: LocaleContent['testimonials'];
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({ t }) => {
  return (
    <section className="py-16 md:py-24 bg-[#FAFAF8] border-t border-[#E8EAE5] cv-auto">
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        {/* Section Header */}
        <div className="max-w-2xl mb-14 md:mb-16">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#525650] block mb-2">
            {t.label}
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#171916] leading-tight mb-4">
            {t.heading}
          </h2>
          <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
            {t.subtitle}
          </p>
        </div>

        {/* 3 Collaboration Principles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {t.principles.map((pr) => {
            const Icon = principleIcons[pr.icon] || Eye;
            return (
              <div key={pr.title} className="bg-white rounded-2xl border border-[#E8EAE5] p-6 shadow-xs">
                <div className="w-9 h-9 rounded-xl bg-[#FAFAF8] border border-[#E8EAE5] flex items-center justify-center text-[#171916] mb-4">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-[#171916] mb-1.5">
                  {pr.title}
                </h3>
                <p className="text-xs text-[#525650] leading-relaxed">
                  {pr.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Client Partner Feedback Cards (Zero hyphen punctuation in quotes) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {t.items.map((item, idx) => (
            <div
              key={idx}
              className="bg-[#FAFAF8] rounded-2xl border border-[#E8EAE5] p-6 flex flex-col justify-between"
            >
              <div>
                <Quote className="w-5 h-5 text-[#92CC64] mb-3" />
                <p className="text-xs sm:text-sm text-[#171916] leading-relaxed mb-6 font-medium">
                  "{item.quote}"
                </p>
              </div>

              <div className="pt-4 border-t border-[#E8EAE5]/80">
                <h4 className="text-xs font-bold text-[#171916]">{item.name}</h4>
                <p className="text-[11px] text-[#525650]">{item.role}, {item.company}</p>
                <div className="flex items-center gap-2 mt-1 text-[10px] text-[#525650]">
                  <span>{item.location}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[#36691A] font-medium">{item.context}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
