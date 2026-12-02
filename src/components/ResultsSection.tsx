import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import { CaseStudyItem, LocaleContent } from '../data/portfolioData';
import { Button } from './ui/Button';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface ResultsSectionProps {
  t: LocaleContent['results'];
}

export const ResultsSection: React.FC<ResultsSectionProps> = ({ t }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>(t.categories[0]);
  const [activeModalCase, setActiveModalCase] = useState<CaseStudyItem | null>(null);
  const { ref, isVisible } = useScrollReveal();

  const filteredStudies =
    selectedCategory === t.categories[0]
      ? t.items
      : t.items.filter((c) => c.category === selectedCategory);

  return (
    <section ref={ref} className="py-16 md:py-24 bg-[#FAFAF8] relative cv-auto overflow-hidden" id="results">
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        {/* Section Heading */}
        <div className={`max-w-2xl mb-12 transition-all duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
        }`}>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#525650] block mb-2 font-mono">
            {t.label}
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#171916] leading-tight mb-4 font-display">
            {t.heading}
          </h2>
          <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
            {t.subtitle}
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-1.5 p-1 bg-[#F1F2EE] rounded-xl w-fit mb-10 overflow-x-auto max-w-full">
          {t.categories.map((cat) => (
            <button type="button"
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-white text-[#171916] shadow-xs'
                  : 'text-[#525650] hover:text-[#171916]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Case Studies Cards */}
        <div className="space-y-8">
          {filteredStudies.map((study, idx) => (
            <div
              key={study.id}
              style={{ transitionDelay: `${idx * 80}ms` }}
              className={`bg-white rounded-2xl border border-[#E8EAE5] overflow-hidden hover:border-[#92CC64] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-[0_4px_20px_rgba(23,25,22,0.03)] hover:shadow-[0_16px_40px_rgba(23,25,22,0.08)] hover:-translate-y-1 ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
              }`}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
                {/* Visual / Mockup Preview */}
                <div className="lg:col-span-5 relative bg-[#171B19] min-h-[260px] lg:min-h-full overflow-hidden group aspect-[16/9] lg:aspect-auto">
                  <img
                    src={study.image}
                    alt={study.imageAlt || study.title}
                    width={1376}
                    height={768}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-6 text-white">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#92CC64] mb-1">
                      {study.category}
                    </span>
                    <h3 className="text-base font-semibold leading-snug">
                      {study.clientContext}
                    </h3>
                  </div>
                </div>

                {/* Case Content */}
                <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3 text-xs text-[#525650]">
                      <span>{study.category}</span>
                      <span className="font-mono text-[11px] bg-[#F1F2EE] px-2 py-0.5 rounded text-[#171916]">
                        {t.verifiedLabel}
                      </span>
                    </div>

                    <h4 className="text-xl font-bold text-[#171916] mb-4 leading-snug">
                      {study.title}
                    </h4>

                    {/* Challenge & Strategic Approach */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                      <div className="bg-[#FAFAF8] p-3.5 rounded-xl border border-[#E8EAE5]/80">
                        <span className="text-[11px] font-semibold text-[#171916] uppercase tracking-wider block mb-1">
                          Situation Initiale
                        </span>
                        <p className="text-xs text-[#525650] leading-relaxed">
                          {study.challenge}
                        </p>
                      </div>

                      <div className="bg-[#FAFAF8] p-3.5 rounded-xl border border-[#E8EAE5]/80">
                        <span className="text-[11px] font-semibold text-[#171916] uppercase tracking-wider block mb-1">
                          Déploiement Stratégique
                        </span>
                        <p className="text-xs text-[#525650] leading-relaxed">
                          {study.strategy}
                        </p>
                      </div>
                    </div>

                    {/* Outcome statement */}
                    <p className="text-xs sm:text-sm text-[#171916] leading-relaxed mb-6 font-medium">
                      <span className="text-[#36691A] font-semibold">{t.verifiedLabel || 'Résultat vérifié : '}</span>
                      {study.outcome}
                    </p>

                    {/* 3 Metric Indicators */}
                    <div className="grid grid-cols-3 gap-3 mb-6">
                      {study.metrics.map((m, i) => (
                        <div key={i} className="border-t-2 border-[#171916] pt-2">
                          <span className="text-lg sm:text-xl font-bold text-[#171916] font-mono-numbers block leading-tight">
                            {m.value}
                          </span>
                          <span className="text-[11px] font-medium text-[#171916] block mt-0.5">
                            {m.label}
                          </span>
                          <span className="text-[10px] text-[#525650] block">
                            {m.change}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions & Verification Note */}
                  <div className="pt-4 border-t border-[#E8EAE5] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <span className="text-[#525650] text-[11px] flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#3F7A1F]" />
                      {study.methodologyNotes}
                    </span>

                    <Button
                      variant="tertiary"
                      size="xs"
                      icon={<ArrowRight className="w-3.5 h-3.5 text-[#276A3C]" />}
                      iconPosition="right"
                      iconAnimation="horizontal"
                      onClick={() => setActiveModalCase(study)}
                      className="rounded-lg px-3.5 py-1.5 font-semibold text-xs text-[#171916] hover:bg-[#92CC64] hover:text-[#171916] transition-all"
                    >
                      {t.readDetails}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Case Study Modal */}
      {activeModalCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-[#E8EAE5] shadow-2xl p-6 sm:p-8 relative">
            <button type="button"
              onClick={() => setActiveModalCase(null)}
              className="absolute top-5 right-5 p-2 rounded-lg text-[#525650] hover:text-[#171916] hover:bg-[#F1F2EE] transition-colors"
              aria-label="Fermer"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="text-xs font-mono uppercase tracking-wider text-[#525650] block mb-1">
              Méthodologie détaillée
            </span>
            <h3 className="text-2xl font-bold text-[#171916] mb-2 pr-8">
              {activeModalCase.title}
            </h3>
            <p className="text-xs text-[#525650] mb-6">
              Secteur d’activité : {activeModalCase.clientContext}
            </p>

            <div className="space-y-5 text-xs sm:text-sm text-[#525650] leading-relaxed mb-6">
              <div>
                <h4 className="font-bold text-[#171916] mb-1">Diagnostic et Challenge de Départ</h4>
                <p>{activeModalCase.challenge}</p>
              </div>

              <div>
                <h4 className="font-bold text-[#171916] mb-1">Interventions Techniques et Stratégiques</h4>
                <p>{activeModalCase.strategy}</p>
              </div>

              <div>
                <h4 className="font-bold text-[#171916] mb-1">Impact sur l’Activité</h4>
                <p>{activeModalCase.outcome}</p>
              </div>

              <div className="bg-[#FAFAF8] p-4 rounded-xl border border-[#E8EAE5]">
                <h4 className="font-bold text-[#171916] mb-2 text-xs uppercase tracking-wider">
                  Indicateurs Clés
                </h4>
                <div className="grid grid-cols-3 gap-3">
                  {activeModalCase.metrics.map((m, i) => (
                    <div key={i}>
                      <span className="text-lg font-bold text-[#171916] font-mono-numbers block">
                        {m.value}
                      </span>
                      <span className="text-[11px] text-[#525650] block">{m.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-[11px] text-[#525650] italic">
                Note d’intégrité des données : Les chiffres reflètent des périodes réelles d’analyse. Les noms commerciaux sont préservés pour respecter les engagements de confidentialité.
              </p>
            </div>

            <button type="button"
              onClick={() => setActiveModalCase(null)}
              className="w-full py-2.5 bg-[#171916] text-[#FAFAF8] text-xs font-semibold rounded-lg hover:bg-black transition-colors"
            >
              Fermer la présentation
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
