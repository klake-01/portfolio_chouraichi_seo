import React, { useState } from 'react';
import { Mail, Copy, Check, Shield, ArrowRight, Calendar, Sparkles, Clock, Video, CheckCircle2 } from 'lucide-react';
import { Language, LocaleContent } from '../data/portfolioData';
import { Button } from './ui/Button';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface ContactSectionProps {
  t: LocaleContent['contact'];
  lang?: Language;
  onNavigate?: (path: string) => void;
  preselectedService?: string;
}

const serviceIntents = [
  {
    id: 'audit',
    labelFr: 'Audit & Diagnostic SEO',
    labelEn: 'SEO Audit & Diagnosis',
    descFr: 'Diagnostic technique complet, détection des freins de crawl et plan d’action priorisé.',
    descEn: 'Full technical diagnostic, crawl budget analysis, and prioritized remediation roadmap.',
    badgeFr: 'Audit 360°',
    badgeEn: '360° Audit',
    param: 'seo-audit',
  },
  {
    id: 'strategy',
    labelFr: 'Stratégie SEO & Croissance',
    labelEn: 'SEO Strategy & Growth',
    descFr: 'Mots clés commerciaux, architecture en cocons sémantiques et acquisition pérenne.',
    descEn: 'Commercial keyword research, topical authority architecture, and qualified inbound lead growth.',
    badgeFr: 'Croissance Google',
    badgeEn: 'Google Growth',
    param: 'seo-strategy',
  },
  {
    id: 'web',
    labelFr: 'Développement Web & Refonte',
    labelEn: 'Web Development & Redesign',
    descFr: 'Site vitrine ou e-commerce sur mesure, stack React 19 / Vite ultra-rapide et conversion.',
    descEn: 'Bespoke showcase or e-commerce web platform, ultra-fast React 19 stack, and high conversion.',
    badgeFr: 'Stack Moderne',
    badgeEn: 'Modern Stack',
    param: 'web-development',
  },
];

export const ContactSection: React.FC<ContactSectionProps> = ({
  t,
  lang = 'fr',
  onNavigate,
  preselectedService,
}) => {
  const { ref, isVisible } = useScrollReveal();
  const isEn = lang === 'en';
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [selectedIntent, setSelectedIntent] = useState<string>(() => {
    if (preselectedService?.toLowerCase().includes('web')) return 'web';
    if (preselectedService?.toLowerCase().includes('audit')) return 'audit';
    return 'strategy';
  });

  const directEmail = t.directEmail || 'contact@yassinechouraichi.com';
  const bookingBasePath = isEn ? '/en/book-a-call/' : '/book-a-call/';

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(directEmail);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleGoToBooking = () => {
    const activeService = serviceIntents.find((s) => s.id === selectedIntent);
    const targetUrl = `${bookingBasePath}?service=${activeService?.param || 'general'}`;
    if (onNavigate) {
      onNavigate(targetUrl);
    } else {
      window.location.href = targetUrl;
    }
  };

  const activeService = serviceIntents.find((s) => s.id === selectedIntent) || serviceIntents[1];

  return (
    <section ref={ref} className="py-20 md:py-28 bg-[#FAFAF8] relative overflow-hidden cv-auto" id="contact">
      {/* Ambient background soft glow */}
      <div
        className="absolute top-1/3 right-1/4 w-96 h-96 bg-[#92CC64]/10 rounded-full blur-[100px] pointer-events-none -z-10"
        aria-hidden="true"
      />

      <div className="max-w-6xl mx-auto px-6 sm:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Context, Value Proposition & Direct Channels */}
          <div className={`lg:col-span-5 flex flex-col justify-between transition-all duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
          }`}>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#525650] block mb-3 font-mono">
                {t.label}
              </span>

              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#171916] leading-tight mb-4 font-display text-balance">
                {t.heading}
              </h2>

              <p className="text-sm sm:text-base text-[#525650] leading-relaxed mb-8">
                {t.description}
              </p>

              {/* Direct Email Card with One-Click Copy */}
              <div className="bg-white rounded-2xl p-5 mb-8 border border-[#E8EAE5] shadow-xs hover:border-[#92CC64] transition-colors duration-200">
                <span className="text-[11px] font-semibold text-[#525650] uppercase tracking-wider block mb-1.5 font-mono">
                  {t.directTitle}
                </span>
                <div className="flex items-center justify-between gap-3">
                  <span
                    dangerouslySetInnerHTML={{
                      __html: `<!--email_off--><a href="mailto:${directEmail}" class="text-sm sm:text-base font-bold text-[#171916] hover:text-[#276A3C] transition-colors flex items-center gap-2 font-mono"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 text-[#276A3C]"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg><span>${directEmail}</span></a><!--/email_off-->`,
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all duration-200 flex items-center gap-1.5 shadow-2xs hover:shadow-xs active:scale-95 cursor-pointer ${
                      copiedEmail
                        ? 'bg-[#EBF6E4] border-[#C8E5B4] text-[#171916]'
                        : 'bg-[#FAFAF8] hover:bg-[#EBF6E4] border-[#E8EAE5] hover:border-[#C8E5B4] text-[#171916]'
                    }`}
                    title={isEn ? 'Copy email address' : 'Copier l’adresse email'}
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#276A3C]" />
                        <span>{t.copiedLabel}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{t.copyLabel}</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#E8EAE5] mt-3">
                  <a
                    href="https://wa.me/212681345765"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-[#171916] hover:text-[#25D366] transition-colors flex items-center gap-2 font-mono"
                    title={isEn ? 'Chat directly on WhatsApp' : 'Discuter directement sur WhatsApp'}
                  >
                    <span className="w-2 h-2 rounded-full bg-[#25D366] animate-pulse" />
                    <span>WhatsApp : 06 81 34 57 65</span>
                  </a>
                  <a
                    href="tel:+212681345765"
                    className="text-xs font-semibold text-[#525650] hover:text-[#171916] transition-colors underline"
                  >
                    +212&nbsp;681&nbsp;345&nbsp;765
                  </a>
                </div>
              </div>

              {/* Expectations & Trust Checklist */}
              <div className="space-y-3 text-xs text-[#525650]">
                <div className="flex items-center gap-2.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#92CC64]" />
                  <span>{t.trust1}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#92CC64]" />
                  <span>{t.trust2}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#92CC64]" />
                  <span>{t.trust3}</span>
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-[#E8EAE5] mt-8 text-[11px] text-[#525650] flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#276A3C] shrink-0" />
              <span>{t.privacyNote}</span>
            </div>
          </div>

          {/* Right Column: High-End Concierge Booking Gateway Card */}
          <div className={`lg:col-span-7 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}>
            <div className="bg-white rounded-3xl border-2 border-[#E8EAE5] hover:border-[#92CC64]/70 p-6 sm:p-9 shadow-[0_16px_40px_rgba(23,25,22,0.06)] relative overflow-hidden transition-all duration-300">
              {/* Subtle top green ambient gradient line */}
              <div
                className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#92CC64] to-transparent opacity-80"
                aria-hidden="true"
              />

              {/* Concierge Card Header */}
              <div className="flex items-center justify-between pb-6 mb-6 border-b border-[#E8EAE5]/80">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-2 h-2 rounded-full bg-[#92CC64] animate-pulse" />
                    <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-[#276A3C]">
                      {isEn ? 'STRATEGY ONBOARDING' : 'CONSULTATION STRATÉGIQUE'}
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-[#171916] font-display">
                    {isEn ? 'Direct 30-min Video Consultation' : 'Échange Direct de 30 Minutes'}
                  </h3>
                </div>

                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-semibold">
                  <Video className="w-3.5 h-3.5" />
                  <span>Google Meet</span>
                </div>
              </div>

              {/* Step 1: Select Your Strategic Need */}
              <div className="mb-6">
                <span className="text-xs font-semibold text-[#171916] uppercase tracking-wider block mb-3 font-mono">
                  {isEn ? '1. Select your primary goal:' : '1. Sélectionnez votre besoin prioritaire :'}
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {serviceIntents.map((s) => {
                    const isSelected = selectedIntent === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSelectedIntent(s.id)}
                        className={`p-3 rounded-2xl text-left border transition-all duration-200 cursor-pointer ${
                          isSelected
                            ? 'bg-[#EBF6E4] border-[#92CC64] shadow-xs'
                            : 'bg-[#FAFAF8] border-[#E8EAE5] hover:border-[#C8E5B4] hover:bg-white'
                        }`}
                      >
                        <span className={`text-[10px] font-mono font-bold block mb-1 ${
                          isSelected ? 'text-[#276A3C]' : 'text-[#525650]'
                        }`}>
                          {isEn ? s.badgeEn : s.badgeFr}
                        </span>
                        <span className="text-xs font-bold text-[#171916] block leading-snug">
                          {isEn ? s.labelEn : s.labelFr}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Deliverables Preview */}
              <div className="bg-[#FAFAF8] rounded-2xl p-4 sm:p-5 border border-[#E8EAE5] mb-8">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-[#276A3C]" />
                  <span className="text-xs font-bold text-[#171916] font-display">
                    {isEn ? 'What we will cover during this session:' : 'Ce que nous analyserons ensemble lors de l’échange :'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-4">
                  {isEn ? activeService.descEn : activeService.descFr}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[#E8EAE5]/70 text-[11px] text-[#525650]">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Clock className="w-3.5 h-3.5 text-[#276A3C]" />
                    {isEn ? '30 minutes reserved' : '30 min dédiées'}
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1.5 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#276A3C]" />
                    {isEn ? '100% Free & No commitment' : '100% Offert sans engagement'}
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1.5 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-[#276A3C]" />
                    {isEn ? 'Instant .ics invitation' : 'Invitation agenda instantanée'}
                  </span>
                </div>
              </div>

              {/* Big High-Impact CTA Button */}
              <div>
                <Button
                  variant="primary"
                  size="lg"
                  withGlow={true}
                  className="w-full justify-center"
                  icon={<ArrowRight className="w-4 h-4 text-[#171916]" strokeWidth={2.4} />}
                  iconPosition="right"
                  iconAnimation="horizontal"
                  onClick={handleGoToBooking}
                >
                  {isEn ? 'Book your free 30-min strategy call' : 'Réserver un créneau de 30 min offert'}
                </Button>

                <p className="text-center text-[11px] text-[#525650] mt-3">
                  {isEn
                    ? 'Direct access to senior consultant · Calendar slots available this week'
                    : 'Accès direct sans intermédiaire · Créneaux disponibles cette semaine'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
