/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Check,
  ArrowRight,
  Calculator,
  ChevronDown,
  ChevronRight,
  Activity,
  Code2,
  Calendar,
  Layers,
  MapPin,
  Monitor,
  ShoppingBag,
  Network,
  Compass,
  Globe,
  Rocket,
  Search,
  Map,
  TrendingUp,
  Zap,
  Clock,
  CalendarCheck,
  Flame,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';
import { Language } from '../data/portfolioData';
import { Button } from '../components/ui/Button';
import {
  SupportedCurrency,
  CURRENCY_RATES,
  SEO_PRICING_TIERS,
  WEB_PRICING_TIERS,
  ESTIMATOR_STEPS_SEO,
  COMMERCIAL_FAQS,
} from '../data/pricingConfig';

interface PricingPageProps {
  lang: Language;
  onNavigate: (path: string) => void;
}

export const PricingPage: React.FC<PricingPageProps> = ({ lang, onNavigate }) => {
  const isEn = lang === 'en';

  // Category switch: 'seo' or 'web', check URL parameter (?service=web) or hash (#web) on mount
  const getInitialCategory = (): 'seo' | 'web' => {
    if (typeof window !== 'undefined') {
      const search = window.location.search.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      if (search.includes('service=seo') || hash.includes('seo')) {
        return 'seo';
      }
    }
    return 'web';
  };

  const [activeCategory, setActiveCategory] = useState<'seo' | 'web'>(getInitialCategory);

  useEffect(() => {
    const handleUrlCheck = () => {
      if (typeof window === 'undefined') return;
      const search = window.location.search.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      if (search.includes('service=web') || search.includes('service=dev') || hash.includes('web') || hash.includes('dev')) {
        setActiveCategory('web');
      } else if (search.includes('service=seo') || hash.includes('seo')) {
        setActiveCategory('seo');
      }
    };
    handleUrlCheck();
    window.addEventListener('popstate', handleUrlCheck);
    return () => window.removeEventListener('popstate', handleUrlCheck);
  }, []);

  // Currency selection: FR defaults to MAD; EN defaults to USD
  const [currency, setCurrency] = useState<SupportedCurrency>(isEn ? 'USD' : 'MAD');

  // Estimator State
  const [estimatorAnswers, setEstimatorAnswers] = useState<Record<string, number>>({
    scope: 1,
    market: 1,
    objective: 1,
    urgency: 1,
  });

  // Open Dropdown Popover in Estimator
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);

  // FAQ Accordion State
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  const activeTiers = activeCategory === 'seo' ? SEO_PRICING_TIERS : WEB_PRICING_TIERS;
  const currencyInfo = CURRENCY_RATES[currency];

  const bookingBasePath = isEn ? '/en/book-a-call/' : '/book-a-call/';

  // Calculate Estimator Price
  const calculateEstimatorPrice = () => {
    const basePrice = activeCategory === 'seo' ? 1500 : 5500;
    let weightedMultiplier = 1;

    ESTIMATOR_STEPS_SEO.forEach((step) => {
      const selectedValue = estimatorAnswers[step.id] || 1;
      const option = step.options.find((o) => o.value === selectedValue);
      if (option) {
        weightedMultiplier += (option.multiplier - 1) * step.weight * 2.2;
      }
    });

    const minPriceMad = Math.round(basePrice * weightedMultiplier);
    const maxPriceMad = Math.round(minPriceMad * 1.35);

    return {
      min: currencyInfo.format(minPriceMad),
      max: currencyInfo.format(maxPriceMad),
      rawMinMad: minPriceMad,
    };
  };

  const estimatedBracket = calculateEstimatorPrice();

  const handleSelectPackage = (tierId: string) => {
    onNavigate(`${bookingBasePath}?package=${tierId}&currency=${currency}`);
  };

  const handleTransferEstimate = () => {
    const params = new URLSearchParams({
      category: activeCategory,
      currency,
      estimateMin: String(estimatedBracket.rawMinMad),
    });
    onNavigate(`${bookingBasePath}?${params.toString()}`);
  };

  const renderCardHeaderIcon = (stepId: string) => {
    switch (stepId) {
      case 'scope':
        return <Monitor className="w-5 h-5 text-[#276A3C]" />;
      case 'market':
        return <MapPin className="w-5 h-5 text-[#276A3C]" />;
      case 'objective':
        return <Layers className="w-5 h-5 text-[#276A3C]" />;
      case 'urgency':
        return <Calendar className="w-5 h-5 text-[#276A3C]" />;
      default:
        return <Activity className="w-5 h-5 text-[#276A3C]" />;
    }
  };

  const renderOptionIcon = (iconType?: string) => {
    switch (iconType) {
      case 'monitor':
        return <Monitor className="w-4 h-4" />;
      case 'layers':
        return <Layers className="w-4 h-4" />;
      case 'shopping':
        return <ShoppingBag className="w-4 h-4" />;
      case 'network':
        return <Network className="w-4 h-4" />;
      case 'pin':
        return <MapPin className="w-4 h-4" />;
      case 'compass':
        return <Compass className="w-4 h-4" />;
      case 'globe':
        return <Globe className="w-4 h-4" />;
      case 'rocket':
        return <Rocket className="w-4 h-4" />;
      case 'search':
        return <Search className="w-4 h-4" />;
      case 'map':
        return <Map className="w-4 h-4" />;
      case 'chart':
        return <TrendingUp className="w-4 h-4" />;
      case 'zap':
        return <Zap className="w-4 h-4" />;
      case 'clock':
        return <Clock className="w-4 h-4" />;
      case 'calendar':
        return <CalendarCheck className="w-4 h-4" />;
      case 'flame':
        return <Flame className="w-4 h-4" />;
      default:
        return <Check className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#171916] pt-1 sm:pt-2 pb-20 sm:pb-28">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-[#92CC64]/10 rounded-full blur-[130px]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation with Tight Clean Header Spacing */}
        <nav
          aria-label="Fil d'Ariane"
          className="flex items-center gap-2 text-xs font-medium text-[#525650] mb-3 sm:mb-4"
        >
          <a
            href={isEn ? '/en/' : '/'}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(isEn ? '/en/' : '/');
            }}
            className="hover:text-[#171916] transition-colors"
          >
            {isEn ? 'Home' : 'Accueil'}
          </a>
          <span className="text-[#5F635B]">/</span>
          <span className="text-[#171916] font-semibold">
            {isEn ? 'Pricing & Packages' : 'Tarifs & Forfaits'}
          </span>
        </nav>

        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-semibold tracking-wide uppercase mb-5">
            <span className="w-2 h-2 rounded-full bg-[#7DB950] animate-pulse" />
            <span>{isEn ? 'Transparent Pricing & ROI' : 'Transparence Tarifaire & Rentabilité'}</span>
          </div>

          <h1 className="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl text-[#171916] tracking-tight leading-[1.15] mb-5">
            {isEn ? (
              <>
                Predictable Investments,{' '}
                <span className="text-[#276A3C]">Measurable Business Results.</span>
              </>
            ) : (
              <>
                Tarifs Création Site Web &amp; Forfaits Digitaux au Maroc :{' '}
                <span className="text-[#276A3C]">Simulateur &amp; Devis Clair.</span>
              </>
            )}
          </h1>

          <p className="text-base sm:text-lg text-[#525650] leading-relaxed mb-8">
            {isEn ? (
              <>
                High-performance web development, custom applications, and digital growth packages tailored for businesses in Morocco, Europe, the UK, the UAE, and the USA. Looking solely for monthly search retainers? See our dedicated{' '}
                <a
                  href="/en/seo/consulting-pricing/"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onNavigate('/en/seo/consulting-pricing/');
                  }}
                  className="font-semibold text-[#276A3C] underline underline-offset-4 hover:text-[#171916]"
                >
                  monthly SEO consulting pricing guide
                </a>
                .
              </>
            ) : (
              <>
                Création de site web haute performance (vitrine, e-commerce, React) et forfaits digitaux sans frais dissimulés au Maroc. Vous cherchez uniquement{' '}
                <a
                  href="/seo/tarifs-consultant-seo/"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onNavigate('/seo/tarifs-consultant-seo/');
                  }}
                  className="font-semibold text-[#276A3C] underline underline-offset-4 hover:text-[#171916]"
                >
                  combien coûte le SEO au Maroc
                </a>
                {' '}? Consultez notre grille tarifaire SEO dédiée.
              </>
            )}
          </p>

          {/* Controls: Discipline Switcher & Currency Selector */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {/* Discipline Switcher */}
            <div className="inline-flex items-center p-1.5 rounded-2xl bg-white border border-[#E8EAE5] shadow-xs">
              <button
                type="button"
                id="seo"
                aria-pressed={activeCategory === 'seo'}
                onClick={() => setActiveCategory('seo')}
                className={`scroll-mt-28 flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
                  activeCategory === 'seo'
                    ? 'bg-[#171916] text-white shadow-xs'
                    : 'text-[#525650] hover:text-[#171916]'
                }`}
              >
                <Activity className="w-4 h-4 text-[#92CC64]" />
                <span>{isEn ? 'SEO Services' : 'Prestations SEO'}</span>
              </button>

              <button
                type="button"
                id="web"
                aria-pressed={activeCategory === 'web'}
                onClick={() => setActiveCategory('web')}
                className={`scroll-mt-28 flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
                  activeCategory === 'web'
                    ? 'bg-[#171916] text-white shadow-xs'
                    : 'text-[#525650] hover:text-[#171916]'
                }`}
              >
                <Code2 className="w-4 h-4 text-[#92CC64]" />
                <span>{isEn ? 'Web Development' : 'Développement Web'}</span>
              </button>
            </div>

            {/* Currency Switcher */}
            <div className="inline-flex items-center p-1.5 rounded-2xl bg-white border border-[#E8EAE5] shadow-xs">
              {(isEn
                ? (['USD', 'EUR', 'GBP', 'MAD'] as SupportedCurrency[])
                : (['MAD', 'EUR'] as SupportedCurrency[])
              ).map((curr) => (
                <button
                  key={curr}
                  type="button"
                  onClick={() => setCurrency(curr)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 cursor-pointer ${
                    currency === curr
                      ? 'bg-[#EBF6E4] text-[#276A3C] border border-[#C8E5B4]'
                      : 'text-[#525650] hover:text-[#171916]'
                  }`}
                >
                  {curr}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <h2 className="sr-only">
          {isEn
            ? 'Available Retainers and Fixed-Price Engineering Packages'
            : 'Formules d’Accompagnement et Forfaits d’Ingénierie'}
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-20 items-stretch">
          {activeTiers.map((tier) => (
            <div
              key={tier.id}
              className={`rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition-all duration-300 relative ${
                tier.highlighted
                  ? 'bg-white border-2 border-[#92CC64] shadow-[0_16px_40px_rgba(146,204,100,0.15)] -translate-y-1'
                  : 'bg-white border border-[#E8EAE5] shadow-xs hover:border-[#92CC64]/60 hover:shadow-md'
              }`}
            >
              {/* Highlight Badge */}
              {tier.badge && (
                <div className="absolute -top-3.5 left-8">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider ${
                      tier.highlighted
                        ? 'bg-[#92CC64] text-[#171916] shadow-xs'
                        : 'bg-[#F1F2EE] text-[#525650] border border-[#E8EAE5]'
                    }`}
                  >
                    {isEn ? tier.badge.en : tier.badge.fr}
                  </span>
                </div>
              )}

              <div>
                {/* Title & Description */}
                <h3 className="font-display font-extrabold text-xl text-[#171916] mb-2 pt-1">
                  {isEn ? tier.name.en : tier.name.fr}
                </h3>
                <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-6 min-h-[42px]">
                  {isEn ? tier.description.en : tier.description.fr}
                </p>

                {/* Price Display */}
                <div className="mb-6 p-4 rounded-2xl bg-[#FAFAF8] border border-[#E8EAE5]">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-xs font-semibold text-[#525650]">
                      {tier.billingType === 'fixed'
                        ? isEn
                          ? 'From'
                          : 'À partir de'
                        : isEn
                        ? 'Starting at'
                        : 'À partir de'}
                    </span>
                    <span className="font-display font-extrabold text-3xl sm:text-4xl text-[#171916] tracking-tight">
                      {currencyInfo.format(tier.basePriceMad)}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#525650] font-medium mt-1">
                    {isEn ? tier.billingPeriodText.en : tier.billingPeriodText.fr}
                  </div>
                </div>

                {/* Ideal For Target */}
                <div className="mb-6 text-xs text-[#525650] bg-[#F1F2EE] px-3.5 py-2.5 rounded-xl border border-[#E8EAE5]/80">
                  <span className="font-bold text-[#171916]">
                    {isEn ? 'Ideal for: ' : 'Idéal pour : '}
                  </span>
                  <span>{isEn ? tier.idealFor.en : tier.idealFor.fr}</span>
                </div>

                {/* Feature List */}
                <div className="space-y-3 mb-8">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#171916]">
                    {isEn ? 'Included Capabilities' : 'Périmètre & Livrables'}
                  </div>
                  {tier.features.map((feat, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm">
                      {feat.included ? (
                        <div
                          className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                            feat.highlight
                              ? 'bg-[#92CC64] text-[#171916]'
                              : 'bg-[#EBF6E4] text-[#276A3C]'
                          }`}
                        >
                          <Check className="w-3 h-3" strokeWidth={3} />
                        </div>
                      ) : (
                        <div className="w-4 h-4 rounded-full bg-[#F1F2EE] text-[#5F635B] flex items-center justify-center shrink-0 mt-0.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#878A85]" />
                        </div>
                      )}
                      <span
                        className={
                          feat.included
                            ? feat.highlight
                              ? 'font-bold text-[#171916]'
                              : 'text-[#171916]'
                            : 'text-[#5F635B] line-through'
                        }
                      >
                        {isEn ? feat.text.en : feat.text.fr}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-4 border-t border-[#E8EAE5]">
                <Button
                  variant={tier.highlighted ? 'primary' : 'secondary'}
                  size="md"
                  className="w-full justify-center"
                  icon={<ArrowRight className="w-4 h-4" />}
                  iconPosition="right"
                  iconAnimation="horizontal"
                  onClick={() => handleSelectPackage(tier.id)}
                >
                  {isEn ? 'Select this Package' : 'Sélectionner ce forfait'}
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Section: Project Cost Estimator (Enhanced with Custom Radix/shadcn Selectors) */}
        <div id="estimateur" className="mb-24 scroll-mt-24">
          <div className="rounded-3xl p-4 sm:p-8 md:p-12 bg-white border border-[#E8EAE5] shadow-[0_12px_36px_rgba(23,25,22,0.04)] relative">
            {/* Header: Title Left + Stepper Right */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-10 pb-8 border-b border-[#E8EAE5]/80">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-semibold uppercase tracking-wider mb-3">
                  <Calculator className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Interactive Estimator' : 'Simulateur interactif de coût'}</span>
                </div>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl md:text-4xl text-[#171916] mb-3 tracking-tight">
                  {isEn
                    ? 'Estimate Your Project Investment'
                    : 'Estimez l’Investissement de Votre Projet'}
                </h2>
                <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">
                  {isEn
                    ? 'Calculate an indicative price range in seconds based on your website scope, target geography, and business objectives.'
                    : 'Calculez une fourchette indicative en quelques secondes selon la volumétrie de votre site, vos marchés cibles et vos priorités d’affaires.'}
                </p>
              </div>

              {/* Right: Step Indicator (Responsive for small mobile) */}
              <div className="hidden sm:flex items-center gap-2 sm:gap-3 text-xs font-bold text-[#525650] shrink-0">
                <div className="flex items-center gap-1.5 text-[#171916]">
                  <div className="w-7 h-7 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] flex items-center justify-center">
                    <Calculator className="w-3.5 h-3.5" />
                  </div>
                  <span>{isEn ? '1. Your Needs' : '1. Vos besoins'}</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-[#5F635B]" />
                <div className="flex items-center gap-1.5 text-[#5F635B]">
                  <div className="w-7 h-7 rounded-full bg-[#F1F2EE] border border-[#E8EAE5] text-[#5F635B] flex items-center justify-center">
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                  </div>
                  <span>{isEn ? '2. Estimation' : '2. Estimation'}</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-[#5F635B]" />
                <div className="flex items-center gap-1.5 text-[#5F635B]">
                  <div className="w-7 h-7 rounded-full bg-[#F1F2EE] border border-[#E8EAE5] text-[#5F635B] flex items-center justify-center">
                    <Calendar className="w-3.5 h-3.5" />
                  </div>
                  <span>{isEn ? '3. Consultation' : '3. Consultation'}</span>
                </div>
              </div>
              {/* Compact step badge on small mobile (< 640px) */}
              <div className="sm:hidden flex items-center gap-2 text-xs font-bold text-[#171916]">
                <div className="w-6 h-6 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] flex items-center justify-center text-[11px]">
                  1/3
                </div>
                <span>{isEn ? 'Step 1: Your Needs' : 'Étape 1 : Vos besoins'}</span>
              </div>
            </div>

            {/* Questions Grid: 2x2 Custom Selector Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
              {ESTIMATOR_STEPS_SEO.map((step) => {
                const selectedValue = estimatorAnswers[step.id] || 1;
                const selectedOption = step.options.find((o) => o.value === selectedValue);
                const isOpen = openDropdownId === step.id;

                return (
                  <div
                    key={step.id}
                    className="p-5 sm:p-6 rounded-2xl bg-[#FAFAF8] border border-[#E8EAE5] hover:border-[#92CC64]/60 transition-all shadow-2xs relative"
                  >
                    {/* Card Header: Icon + Title + Subtitle */}
                    <div className="flex items-start gap-3.5 mb-4">
                      <div className="w-10 h-10 rounded-xl bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] flex items-center justify-center shrink-0 shadow-2xs">
                        {renderCardHeaderIcon(step.id)}
                      </div>
                      <div>
                        <h3 className="font-bold text-sm sm:text-base text-[#171916] leading-snug">
                          {isEn ? step.title.en : step.title.fr}
                        </h3>
                        <p className="text-xs text-[#525650] mt-0.5">
                          {isEn ? step.description.en : step.description.fr}
                        </p>
                      </div>
                    </div>

                    {/* Custom Dropdown Trigger */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setOpenDropdownId(isOpen ? null : step.id)}
                        className={`w-full px-4 py-3 rounded-xl bg-white border text-left text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 shadow-xs cursor-pointer transition-all ${
                          isOpen
                            ? 'border-[#92CC64] ring-3 ring-[#92CC64]/20 shadow-md text-[#171916]'
                            : 'border-[#E8EAE5] hover:border-[#92CC64]/80 text-[#171916]'
                        }`}
                      >
                        <span className="truncate pr-2">
                          {selectedOption
                            ? isEn
                              ? selectedOption.label.en
                              : selectedOption.label.fr
                            : ''}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#525650] shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#276A3C]' : ''
                          }`}
                        />
                      </button>

                      {/* Custom Floating Dropdown Popover */}
                      {isOpen && (
                        <>
                          <div
                            className="fixed inset-0 z-40"
                            onClick={() => setOpenDropdownId(null)}
                          />
                          <div className="absolute top-[calc(100%+6px)] left-0 right-0 z-50 bg-white rounded-2xl border border-[#C8E5B4] shadow-[0_16px_40px_rgba(23,25,22,0.14)] p-2 space-y-1 backdrop-blur-md animate-in fade-in duration-150 max-h-[320px] overflow-y-auto">
                            {step.options.map((opt) => {
                              const isSelected = selectedValue === opt.value;
                              return (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() => {
                                    setEstimatorAnswers({
                                      ...estimatorAnswers,
                                      [step.id]: opt.value,
                                    });
                                    setOpenDropdownId(null);
                                  }}
                                  className={`w-full p-2.5 sm:p-3 rounded-xl text-left flex items-center justify-between gap-3 transition-colors cursor-pointer group ${
                                    isSelected
                                      ? 'bg-[#EBF6E4]/70 text-[#171916]'
                                      : 'hover:bg-[#FAFAF8] text-[#171916]'
                                  }`}
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div
                                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                        isSelected
                                          ? 'bg-[#92CC64] text-[#171916]'
                                          : 'bg-[#F1F2EE] border border-[#E8EAE5] text-[#525650] group-hover:bg-[#EBF6E4] group-hover:text-[#276A3C]'
                                      }`}
                                    >
                                      {renderOptionIcon(opt.iconType)}
                                    </div>
                                    <div className="min-w-0">
                                      <div className="text-xs sm:text-sm font-bold text-[#171916] truncate">
                                        {isEn ? opt.label.en : opt.label.fr}
                                      </div>
                                      {opt.subtitle && (
                                        <div className="text-[11px] text-[#525650] leading-tight mt-0.5 truncate">
                                          {isEn ? opt.subtitle.en : opt.subtitle.fr}
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  {isSelected && (
                                    <div className="w-5 h-5 rounded-full bg-[#92CC64] text-[#171916] flex items-center justify-center shrink-0 shadow-xs">
                                      <Check className="w-3.5 h-3.5" strokeWidth={3} />
                                    </div>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Calculation Result Callout (Forest Green Banner Matching User Reference) */}
            <div className="p-6 sm:p-7 md:p-8 rounded-2xl sm:rounded-3xl bg-[#0D2B1D] text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative overflow-hidden border border-[#92CC64]/30 shadow-[0_16px_48px_rgba(13,43,29,0.35)]">
              <div className="absolute top-0 right-0 w-96 h-96 bg-[#92CC64]/10 rounded-full blur-3xl pointer-events-none" />

              {/* Left: Icon & Price */}
              <div className="flex items-center gap-4 relative z-10">
                <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 text-[#92CC64] flex items-center justify-center shrink-0 shadow-xs">
                  <Calculator className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-[11px] font-mono font-bold text-[#92CC64] uppercase tracking-wider">
                    {isEn ? 'INDICATIVE ESTIMATED BRACKET' : 'FOURCHETTE BUDGÉTAIRE INDICATIVE'}
                  </div>
                  <div className="font-display font-extrabold text-2xl sm:text-4xl text-white tracking-tight my-0.5">
                    {estimatedBracket.min}{' '}
                    <span className="text-[#92CC64] text-xl sm:text-3xl font-light">–</span>{' '}
                    {estimatedBracket.max}
                  </div>
                  <div className="text-[11px] text-white/70">
                    {isEn
                      ? 'Based on complexity weightings. Validated during your free 30-min strategy call.'
                      : 'Basé sur vos pondérations de complexité. Confirmé lors de votre consultation de 30 min offerte.'}
                  </div>
                </div>
              </div>

              {/* Center: Reassurance Guarantees */}
              <div className="flex flex-col sm:flex-row lg:flex-col gap-2 text-xs font-semibold text-white/90 relative z-10">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-[#92CC64] text-[#171916] flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" strokeWidth={3} />
                  </div>
                  <span>{isEn ? 'Instant estimation' : 'Estimation instantanée'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-[#92CC64] text-[#171916] flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" strokeWidth={3} />
                  </div>
                  <span>{isEn ? 'No commitment' : 'Sans engagement'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-[#92CC64] text-[#171916] flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" strokeWidth={3} />
                  </div>
                  <span>{isEn ? 'Tailored to your goals' : 'Adaptée à vos objectifs'}</span>
                </div>
              </div>

              {/* Right: Primary Lime CTA Button */}
              <button
                type="button"
                onClick={handleTransferEstimate}
                className="relative z-10 w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#92CC64] hover:bg-[#7DB950] text-[#171916] font-bold text-xs sm:text-sm flex items-center justify-center gap-2.5 shadow-[0_4px_16px_rgba(146,204,100,0.35)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer shrink-0"
              >
                <Calendar className="w-4 h-4 text-[#171916]" />
                <span>
                  {isEn
                    ? 'Book Free 30-Min Strategy Call'
                    : 'Réserver la Consultation Offerte (30 min)'}
                </span>
                <ArrowRight className="w-4 h-4 text-[#171916]" />
              </button>
            </div>
          </div>
        </div>

        {/* SERP & Conversion Trust Matrix + Specialist Routing (FR) */}
        {!isEn && (
          <div className="mb-20 space-y-14">
            <section className="rounded-3xl bg-white border border-[#E8EAE5] p-6 sm:p-10 shadow-xs">
              <div className="max-w-3xl mb-8">
                <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                  ENGAGEMENTS &amp; LIVRABLES INCLUS
                </span>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#171916] tracking-tight mb-2">
                  Ce Qui Est Systématiquement Inclus dans Nos Forfaits
                </h2>
                <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">
                  Que vous choisissiez un forfait d’accompagnement SEO mensuel ou un projet de développement web sur mesure au Maroc, chaque mission respecte les mêmes standards d’ingénierie :
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {[
                  { title: 'Propriété 100 % du code & domaine', desc: 'Aucun verrouillage propriétaire : vous restez seul titulaire de votre code source, de votre hébergement et de vos comptes Google.' },
                  { title: 'Performance Core Web Vitals native', desc: 'Temps de chargement optimisés sur mobile 4G, balisage sémantique propre et architecture prête pour l’indexation Google.' },
                  { title: 'Facturation claire par jalons (MAD / EUR)', desc: 'Devis écrit détaillé sous 24h, acompte de démarrage puis règlement par étapes validées — zéro frais dissimulés.' },
                  { title: 'SEO technique intégré dès la conception', desc: 'Canoniques propres, données structurées Schema.org, sitemaps XML et plan de redirection 301 lors de toute refonte.' },
                  { title: 'Interlocuteur senior unique', desc: 'Vous travaillez directement avec Yassine Chouraichi de l’audit initial jusqu’à la mise en production et au suivi.' },
                  { title: 'Support & transfert de compétences', desc: 'Prise en main guidée, tableaux de bord Search Console lisibles et accompagnement post-livraison inclus.' },
                ].map((item, idx) => (
                  <div key={idx} className="rounded-2xl border border-[#E8EAE5] bg-[#FAFAF8] p-5">
                    <div className="flex items-center gap-2.5 mb-2">
                      <Check className="w-4 h-4 text-[#276A3C] shrink-0" strokeWidth={3} />
                      <h3 className="font-display text-sm sm:text-base font-bold text-[#171916]">{item.title}</h3>
                    </div>
                    <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <div className="max-w-3xl mb-6">
                <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                  GUIDES PAR SPÉCIALITÉ
                </span>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#171916] tracking-tight mb-2">
                  Guides Tarifaires Détaillés &amp; Prestations Clés
                </h2>
                <p className="text-xs sm:text-sm text-[#525650]">
                  Approfondissez le périmètre et les facteurs de coût selon votre priorité principale :
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[
                  {
                    title: 'Guide Complet : Combien Coûte le SEO au Maroc ?',
                    desc: 'Fourchettes détaillées en DH, comparatif consultant vs agence et facteurs qui déterminent un budget SEO mensuel.',
                    url: '/seo/tarifs-consultant-seo/',
                    anchor: 'Combien coûte le SEO au Maroc : voir la grille',
                  },
                  {
                    title: 'Refonte de Site Web au Maroc sans Perte SEO',
                    desc: 'Scénarios de refonte vitrine, SEO ou migration CMS, délais moyens et matrice de redirections 301 sécurisée.',
                    url: '/web-development/website-redesign/',
                    anchor: 'Découvrir la refonte SEO sécurisée',
                  },
                  {
                    title: 'SEO Local Maroc & Casablanca (Google Maps)',
                    desc: 'Optimisation fiche Google Business Profile, citations NAP et stratégie d’avis pour capter les appels locaux.',
                    url: '/seo/referencement-local/',
                    anchor: 'Explorer le référencement local',
                  },
                ].map((card, idx) => (
                  <a
                    key={idx}
                    href={card.url}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      onNavigate(card.url);
                    }}
                    className="rounded-2xl bg-white border border-[#E8EAE5] hover:border-[#92CC64] p-6 transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <h3 className="font-display text-base font-bold text-[#171916] group-hover:text-[#276A3C] mb-2">
                        {card.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-4">{card.desc}</p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#276A3C]">
                      {card.anchor}
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </a>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* Commercial FAQ Section */}
        <div className="max-w-3xl mx-auto mb-20">
          <div className="text-center mb-10">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#171916] mb-3">
              {isEn ? 'Frequently Asked Commercial Questions' : 'Questions Fréquentes sur nos Tarifs'}
            </h2>
            <p className="text-sm text-[#525650]">
              {isEn
                ? 'Answers to key inquiries regarding engagement models, invoicing currencies, and contracts.'
                : 'Tout ce que vous devez savoir sur nos modalités de collaboration, de facturation et d’engagement.'}
            </p>
          </div>

          <div className="space-y-4">
            {COMMERCIAL_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl bg-white border border-[#E8EAE5] overflow-hidden transition-all duration-200"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-[#171916] hover:text-[#276A3C] transition-colors cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <span>{isEn ? faq.q.en : faq.q.fr}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#525650] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#276A3C]' : ''
                      }`}
                    />
                  </button>
                    <div hidden={!isOpen} className="px-6 pb-5 pt-1 text-xs sm:text-sm text-[#525650] leading-relaxed border-t border-[#E8EAE5]/60 bg-[#FAFAF8]">
                      {isEn ? faq.a.en : faq.a.fr}
                    </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Enhanced Concluding Obsidian CTA Section */}
        <section className="rounded-3xl p-5 sm:p-10 md:p-14 text-center text-white relative overflow-hidden border border-white/10 bg-[#171B19] shadow-2xl">
          {/* Atmospheric Lighting Engine */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-[#92CC64]/10 rounded-full blur-[110px] pointer-events-none" />
          <div className="absolute top-0 right-0 w-80 h-80 bg-[#92CC64]/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#7DB950]/16 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[#A9DC80] text-xs font-semibold tracking-wide uppercase mb-6">
              <span className="w-2 h-2 rounded-full bg-[#92CC64] animate-pulse" />
              <span>{isEn ? 'Free 30-Min Consultation · Google Meet' : 'Consultation Gratuite (30 min) · Google Meet'}</span>
            </div>

            <h2 className="font-display font-extrabold text-2xl sm:text-3xl md:text-4xl text-white tracking-tight leading-[1.18] sm:leading-tight mb-4">
              {isEn
                ? 'Need a Precise Specification & Firm Quote?'
                : 'Besoin d’un Cahier des Charges Précis et d’un Devis Ferme ?'}
            </h2>

            <p className="text-sm sm:text-base text-[#C5C9C0] leading-relaxed mb-8 max-w-xl mx-auto px-2">
              {isEn
                ? 'Schedule a free 30-minute strategic consultation with Yassine CHOURAICHI to inspect your platform, define your goals, and receive an actionable proposal.'
                : 'Planifiez une consultation stratégique gratuite de 30 minutes avec Yassine CHOURAICHI pour auditer votre écosystème et obtenir un plan d’action opérationnel.'}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
              <Button
                variant="primary"
                size="lg"
                withGlow={true}
                icon={<ArrowRight className="w-5 h-5 text-[#171916] shrink-0" />}
                iconPosition="right"
                href={bookingBasePath}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(bookingBasePath);
              }}
                className="w-full sm:w-auto max-w-full text-xs sm:text-sm md:text-[15px] px-4 sm:px-7 h-auto min-h-[48px] sm:h-14 py-3 sm:py-0 whitespace-normal sm:whitespace-nowrap text-center leading-snug shadow-[0_4px_24px_rgba(146,204,100,0.25)]"
              >
                {isEn ? (
                  <>
                    <span className="hidden sm:inline">Book Free 30-Min Consultation</span>
                    <span className="sm:hidden">Book 30-Min Consultation</span>
                  </>
                ) : (
                  <>
                    <span className="hidden sm:inline">Planifier ma Consultation Gratuite (30 min)</span>
                    <span className="sm:hidden">Réserver ma Consultation (30 min)</span>
                  </>
                )}
              </Button>
            </div>

            {/* Triad of Reassurance Guarantees: Responsive Stack on Mobile */}
            <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-2.5 sm:gap-6 text-xs text-white/75 pb-2 sm:pb-0">
              <span className="flex items-center gap-1.5 text-center sm:text-left justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#92CC64] shrink-0" />
                <span>{isEn ? 'Direct Senior Collaboration' : 'Échange direct sans commercial'}</span>
              </span>
              <span aria-hidden="true" className="text-white/30 hidden sm:inline">·</span>
              <span className="flex items-center gap-1.5 text-center sm:text-left justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#92CC64] shrink-0" />
                <span>{isEn ? 'Preliminary Search Audit' : 'Diagnostic préliminaire de visibilité'}</span>
              </span>
              <span aria-hidden="true" className="text-white/30 hidden sm:inline">·</span>
              <span className="flex items-center gap-1.5 text-center sm:text-left justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#92CC64] shrink-0" />
                <span>{isEn ? 'Actionable Roadmap' : 'Recommandations concrètes activables'}</span>
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
