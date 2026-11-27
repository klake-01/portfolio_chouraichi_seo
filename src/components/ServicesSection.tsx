/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Compass, Layout, ShoppingBag, FileText, Check, ArrowRight } from 'lucide-react';
import { LocaleContent, Language } from '../data/portfolioData';
import { Button } from './ui/Button';
import { useScrollReveal } from '../hooks/useScrollReveal';

const serviceIcons: Record<string, React.ElementType> = {
  Compass,
  Layout,
  ShoppingBag,
  FileText,
};

interface ServicesSectionProps {
  t: LocaleContent['services'];
  onSelectService: (serviceName: string) => void;
  lang?: Language;
  onNavigate?: (path: string) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  t,
  onSelectService,
  lang = 'fr',
  onNavigate,
}) => {
  const isEn = lang === 'en';
  const seoPath = isEn ? '/en/seo/' : '/seo/';
  const { ref, isVisible } = useScrollReveal();

  return (
    <section ref={ref} className="py-20 md:py-24 bg-[#F1F2EE]/40 border-t border-[#E8EAE5] cv-auto overflow-hidden" id="services">
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        {/* Section Header */}
        <div className={`flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 md:mb-14 transition-all duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
        }`}>
          <div className="max-w-xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#525650] block mb-2">
              {t.label}
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#171916] leading-tight font-display">
              {t.heading}
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#525650] max-w-md leading-relaxed">
            {t.subtitle}
          </p>
        </div>

        {/* 4 Premium Service Cards with High-Conversion CTAs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {t.items.map((service, idx) => {
            const Icon = serviceIcons[service.icon] || Compass;
            return (
              <div
                key={service.id}
                style={{ transitionDelay: `${idx * 75}ms` }}
                className={`bg-white rounded-2xl border border-[#E8EAE5] p-7 sm:p-8 flex flex-col justify-between hover:border-[#92CC64] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:shadow-[0_16px_40px_rgba(23,25,22,0.08)] hover:-translate-y-1.5 group ${
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
                }`}
              >
                <div>
                  {/* Top Bar of Card */}
                  <div className="flex items-center justify-between mb-5">
                    <span className="font-mono text-xs font-semibold text-[#525650] tracking-wider">
                      SERVICE {service.number}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-[#FAFAF8] border border-[#E8EAE5] text-[#171916] flex items-center justify-center group-hover:bg-[#EBF6E4] group-hover:border-[#C8E5B4] group-hover:text-[#276A3C] transition-all duration-250">
                      <Icon className="w-5 h-5 transition-transform duration-250 group-hover:scale-110" />
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-[#171916] mb-1 font-display">
                    {service.title}
                  </h3>
                  <span className="text-xs font-medium text-[#525650] block mb-4">
                    {service.tagline}
                  </span>

                  <p className="text-sm text-[#525650] leading-relaxed mb-6">
                    {service.description}
                  </p>

                  {/* Business Benefits */}
                  <div className="mb-6">
                    <span className="text-xs font-semibold text-[#171916] uppercase tracking-wider block mb-3 font-display">
                      Bénéfices concrets
                    </span>
                    <ul className="space-y-2">
                      {service.benefits.map((benefit, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#171916]/85">
                          <Check className="w-4 h-4 text-[#276A3C] shrink-0 mt-0.5" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Deliverables tags */}
                  <div className="pt-4 border-t border-[#E8EAE5]/70 mb-4">
                    <span className="text-[11px] font-medium text-[#525650] block mb-2.5">
                      Livrables opérationnels :
                    </span>
                    <div className="flex flex-wrap gap-1.5 text-xs text-[#525650]">
                      {service.deliverables.map((item, idxx) => (
                        <span
                          key={idxx}
                          className="bg-[#FAFAF8] border border-[#E8EAE5] text-[#171916] px-2.5 py-1 rounded-md text-[11px] font-mono-numbers"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Contextual In-Content Link to SEO Mother Page */}
                  {service.number === '01' && (
                    <div className="mb-4 pt-1">
                      <a
                        href={seoPath}
                        onClick={(e) => {
                          if (onNavigate) {
                            e.preventDefault();
                            onNavigate(seoPath);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#276A3C] hover:text-[#171916] transition-colors group/link py-1"
                      >
                        <span>
                          {isEn
                            ? 'Explore our comprehensive strategic SEO consulting services'
                            : 'Découvrir notre offre complète d’accompagnement et conseil SEO'}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/link:translate-x-1" />
                      </a>
                    </div>
                  )}
                </div>

                {/* High-Conversion Service CTA (Symmetric & Direct Arrow Alignment) */}
                <div className="pt-2">
                  <Button
                    variant="primary"
                    size="md"
                    fullWidth
                    withGlow={true}
                    icon={<ArrowRight className="w-4 h-4 text-[#171916]" strokeWidth={2.4} />}
                    iconPosition="right"
                    iconAnimation="horizontal"
                    onClick={() => onSelectService(service.title)}
                  >
                    {t.inquireLabel}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
