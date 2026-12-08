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
  Layers,
  Code2,
  Lock,
  Zap,
  Globe,
  ShoppingBag,
  SlidersHorizontal,
  ChevronRight,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { Language } from '../data/portfolioData';
import { Button } from '../components/ui/Button';
import {
  SupportedCurrency,
  CURRENCY_RATES,
  WEB_PRICING_TIERS,
} from '../data/pricingConfig';

interface DevPricingPageProps {
  lang: Language;
  onNavigate: (route: string) => void;
  onOpenContact?: () => void;
}

export const DevPricingPage: React.FC<DevPricingPageProps> = ({
  lang,
  onNavigate,
  onOpenContact,
}) => {
  const isEn = lang === 'en';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [lang]);

  // Currency selection: FR defaults to MAD; EN defaults to USD
  const [currency, setCurrency] = useState<SupportedCurrency>(isEn ? 'USD' : 'MAD');
  const currencyInfo = CURRENCY_RATES[currency];

  // Project Estimator State
  const [projectType, setProjectType] = useState<number>(1); // 1: Vitrine, 1.8: E-commerce, 2.8: Web App
  const [pageVolume, setPageVolume] = useState<number>(1);   // 1: 1-5 pages, 1.3: 6-15, 1.7: 15+
  const [features, setFeatures] = useState<{ cmi: boolean; multilingual: boolean; crm: boolean }>({
    cmi: true,
    multilingual: false,
    crm: false,
  });

  // FAQ Accordion State
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Estimator calculation
  const calculateEstimatedPrice = () => {
    const base = 8000;
    let multiplier = projectType * pageVolume;
    if (features.cmi && projectType === 1) multiplier += 0.3;
    if (features.multilingual) multiplier += 0.35;
    if (features.crm) multiplier += 0.4;
    return Math.round(base * multiplier);
  };

  const bookingBasePath = isEn ? '/en/book-a-call/' : '/book-a-call/';

  const faqs = isEn
    ? [
        {
          q: 'How much does custom web development typically cost?',
          a: 'High-performance corporate showcase sites start from 8,000 MAD ($800 USD). Full-featured e-commerce platforms with payment integrations range between 18,000 and 35,000 MAD, while complex SaaS applications are quoted on fixed-price sprint milestones.',
        },
        {
          q: 'Are there any hidden monthly licensing fees or recurring SaaS taxes?',
          a: 'Zero. Unlike proprietary website builders that lock you into monthly fees per user, you own 100% of your source code and database upon project completion. You pay zero recurring platform fees to us.',
        },
        {
          q: 'How does payment milestone scheduling work?',
          a: 'We operate on transparent milestone deliverables: typically 40% initial commitment upon architecture approval, 30% upon staging demo validation, and 30% upon final production cutover and Git handover.',
        },
        {
          q: 'Do your web development quotes include Moroccan CNDP Law 09-08 compliance?',
          a: 'Yes. Every project scope includes mandatory data privacy safeguards: cookie preference banners, encrypted data handling, and legal compliance documentation required in Morocco.',
        },
      ]
    : [
        {
          q: 'Combien coûte la création d’un site web au Maroc en 2026 ?',
          a: 'Un site vitrine professionnel haute performance démarre à partir de 8 000 MAD. Une boutique e-commerce avec intégration CMI se situe entre 18 000 et 35 000 MAD, et une application web sur-mesure fait l’objet d’un devis au forfait par sprints.',
        },
        {
          q: 'Y a-t-il des frais récurrents ou des abonnements cachés ?',
          a: 'Aucun abonnement logiciel captif. Vous êtes propriétaire à 100% de votre code source et de votre base de données. Aucun pourcentage sur votre chiffre d’affaires ni redevance mensuelle obligatoire.',
        },
        {
          q: 'Comment s’organise le règlement des projets de développement ?',
          a: 'Le règlement est échelonné sur des jalons concrets : 40% au lancement après cadrage, 30% à la validation sur environnement de test, et 30% à la mise en production et remise des sources.',
        },
        {
          q: 'Vos tarifs incluent-ils la conformité CNDP Loi 09-08 au Maroc ?',
          a: 'Oui. Toutes nos prestations intègrent les éléments réglementaires obligatoires : bannières de consentement aux cookies, mentions légales et formulaires de gestion des données personnelles.',
        },
      ];

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#171916]">
      {/* 1. Hero Section with Strict 50-60 char Title & Target Keyword in H1 */}
      <section className="relative pt-12 pb-16 sm:pt-20 sm:pb-24 border-b border-[#E8EAE5] bg-[#FAFAF8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          {/* Breadcrumbs */}
          <nav aria-label={isEn ? 'Breadcrumb' : "Fil d'ariane"} className="mb-6 sm:mb-8 text-xs text-[#525650]">
            <ol className="flex items-center gap-2 flex-wrap">
              <li>
                <a
                  href={isEn ? '/en/' : '/'}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(isEn ? '/en/' : '/');
                  }}
                  className="hover:text-[#171916] transition-colors cursor-pointer"
                >
                  {isEn ? 'Home' : 'Accueil'}
                </a>
              </li>
              <li aria-hidden="true" className="text-[#6E736B]">/</li>
              <li>
                <a
                  href={isEn ? '/en/web-development/' : '/web-development/'}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(isEn ? '/en/web-development/' : '/web-development/');
                  }}
                  className="hover:text-[#171916] transition-colors cursor-pointer"
                >
                  {isEn ? 'Web Development Services' : 'Création de Site Web Maroc'}
                </a>
              </li>
              <li aria-hidden="true" className="text-[#6E736B]">/</li>
              <li className="text-[#276A3C] font-semibold">
                {isEn ? 'Pricing & Estimates' : 'Tarifs & Devis'}
              </li>
            </ol>
          </nav>

          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E8EAE5] text-[#3D403A] text-xs font-semibold mb-6 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-[#99d868] animate-pulse"></span>
            <span>{isEn ? 'TRANSPARENT 2026 ENGINEERING RATES' : 'GRILLE TARIFAIRE TRANSPARENTE 2026'}</span>
          </div>

          {/* H1 Headline with Green Gradient Text & Hand-Drawn SVG Underline */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.14] mb-6 text-[#171916] max-w-4xl">
            {isEn ? (
              <>
                <span className="relative inline-block sm:whitespace-nowrap">
                  <span className="relative z-10 bg-gradient-to-r from-[#276A3C] via-[#388E3C] to-[#4CAF50] bg-clip-text text-transparent">
                    Web development cost estimate
                  </span>
                  <svg
                    className="absolute left-0 -bottom-2 w-full h-3 text-[#99d868] -z-0"
                    viewBox="0 0 200 12"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M3 8.5C50 2.5 150 2.5 197 8.5"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                : transparent engineering pricing and scope guide
              </>
            ) : (
              <>
                <span className="relative inline-block sm:whitespace-nowrap">
                  <span className="relative z-10 bg-gradient-to-r from-[#276A3C] via-[#388E3C] to-[#4CAF50] bg-clip-text text-transparent">
                    Tarif création site web Maroc
                  </span>
                  <svg
                    className="absolute left-0 -bottom-2 w-full h-3 text-[#99d868] -z-0"
                    viewBox="0 0 200 12"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M3 8.5C50 2.5 150 2.5 197 8.5"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                {' '}: grille tarifaire transparente et devis détaillé
              </>
            )}
          </h1>

          <p className="text-base sm:text-lg text-[#525650] max-w-3xl leading-relaxed mb-8">
            {isEn
              ? 'Comprehensive pricing guide for corporate websites, e-commerce stores with Moroccan and global payments, and custom web applications. Clear deliverables, fixed-price sprint milestones, and zero monthly SaaS lock-in.'
              : 'Guide exhaustif des tarifs pour sites vitrines professionnels, boutiques e-commerce avec paiement CMI et applications sur-mesure au Maroc. Des livrables concrets, des forfaits clairs et zéro redevance mensuelle.'}
          </p>

          {/* Currency Switcher Toolbar */}
          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#E8EAE5]">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#73786F]">
              {isEn ? 'Currency Display:' : 'Devise affichée :'}
            </span>
            <div className="inline-flex rounded-xl bg-white p-1 border border-[#E8EAE5] shadow-xs max-w-full overflow-x-auto">
              {(['MAD', 'EUR', 'USD', 'GBP', 'AED'] as SupportedCurrency[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 ${
                    currency === c
                      ? 'bg-[#171916] text-white shadow-xs'
                      : 'text-[#525650] hover:text-[#171916]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Three Web Development Tier Cards (White background) */}
      <section className="py-16 sm:py-24 bg-white border-b border-[#E8EAE5]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-extrabold tracking-widest text-[#276A3C] uppercase mb-2 block">
              {isEn ? 'FIXED-PRICE TIERS' : 'FORFAITS DE DÉVELOPPEMENT'}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#171916] tracking-tight">
              {isEn ? 'Transparent Engineering Packages' : 'Grille Tarifaire par Type de Projet'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {WEB_PRICING_TIERS.map((tier) => {
              const formattedPrice = currencyInfo.format(tier.basePriceMad);
              const isHighlight = tier.highlighted;

              return (
                <div
                  key={tier.id}
                  className={`relative rounded-3xl p-6 sm:p-8 flex flex-col transition-all duration-300 ${
                    isHighlight
                      ? 'bg-gradient-to-b from-[#FAFAF8] to-white border-2 border-[#276A3C] shadow-lg shadow-[#276A3C]/5'
                      : 'bg-white border border-[#E8EAE5] shadow-xs hover:border-[#92CC64]'
                  }`}
                >
                  {tier.badge && (
                    <div className="absolute -top-3 left-6">
                      <span className="px-3 py-1 rounded-full bg-[#276A3C] text-white text-[11px] font-bold uppercase tracking-wider shadow-sm">
                        {isEn ? tier.badge.en : tier.badge.fr}
                      </span>
                    </div>
                  )}

                  <div className="mb-6">
                    <h3 className="text-xl font-bold text-[#171916] mb-2">
                      {isEn ? tier.name.en : tier.name.fr}
                    </h3>
                    <p className="text-xs text-[#525650] leading-relaxed">
                      {isEn ? tier.description.en : tier.description.fr}
                    </p>
                  </div>

                  <div className="mb-6 pb-6 border-b border-[#E8EAE5]">
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl sm:text-4xl font-black text-[#171916] tracking-tight">
                        {formattedPrice}
                      </span>
                      <span className="text-xs text-[#73786F]">
                        {isEn ? tier.billingPeriodText.en : tier.billingPeriodText.fr}
                      </span>
                    </div>
                  </div>

                  {/* Included Deliverables */}
                  <div className="flex-1 mb-8">
                    <span className="text-xs font-bold text-[#171916] uppercase tracking-wider block mb-4">
                      {isEn ? 'Key Deliverables:' : 'Livrables Inclus :'}
                    </span>
                    <ul className="space-y-3">
                      {(isEn ? tier.deliverables.en : tier.deliverables.fr).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs text-[#3D403A]">
                          <CheckCircle2 className="w-4 h-4 text-[#276A3C] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* CTA Button */}
                  <Button
                    onClick={() => onNavigate(bookingBasePath)}
                    variant={isHighlight ? 'primary' : 'secondary'}
                    size="md"
                    className="w-full"
                  >
                    <span>{isEn ? 'Request Written Scope' : 'Demander ce Forfait'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Interactive Web Development Cost Estimator (Warm Canvas background) */}
      <section className="py-16 sm:py-24 bg-[#FAFAF8] border-b border-[#E8EAE5]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-extrabold tracking-widest text-[#276A3C] uppercase mb-2 block">
              {isEn ? 'INSTANT ESTIMATOR' : 'SIMULATEUR DE PROJET'}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#171916] tracking-tight mb-4">
              {isEn ? 'Estimate Your Web Development Investment' : 'Estimez le Coût de votre Projet Web'}
            </h2>
            <p className="text-xs sm:text-sm text-[#525650]">
              {isEn
                ? 'Configure your scope parameters to receive an instant realistic price benchmark.'
                : 'Sélectionnez vos critères pour obtenir une estimation immédiate et transparente.'}
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#E8EAE5] shadow-xs">
            {/* Step 1: Project Type */}
            <div className="mb-8">
              <label className="text-xs font-bold text-[#171916] uppercase tracking-wider block mb-3">
                {isEn ? '1. Type of Digital Platform' : '1. Nature de votre Plateforme'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { value: 1, label: isEn ? 'Corporate Showcase' : 'Site Vitrine Pro', desc: isEn ? 'Fast corporate presence' : 'Visibilité & prospects' },
                  { value: 1.8, label: isEn ? 'E-Commerce Store' : 'Boutique E-Commerce', desc: isEn ? 'Online store & CMI' : 'Catalogue & paiement CMI' },
                  { value: 2.8, label: isEn ? 'Web App / SaaS' : 'Application Web / SaaS', desc: isEn ? 'Portal & complex workflows' : 'Portail client & flux métier' },
                ].map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setProjectType(item.value)}
                    className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                      projectType === item.value
                        ? 'border-[#276A3C] bg-[#FAFAF8] shadow-xs'
                        : 'border-[#E8EAE5] hover:border-[#92CC64]'
                    }`}
                  >
                    <span className="font-bold text-sm text-[#171916] block">{item.label}</span>
                    <span className="text-xs text-[#73786F]">{item.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Content Volume */}
            <div className="mb-8">
              <label className="text-xs font-bold text-[#171916] uppercase tracking-wider block mb-3">
                {isEn ? '2. Structural Page Volume' : '2. Volume de Pages & Contenus'}
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 1, label: isEn ? '1 - 5 Pages' : '1 à 5 Pages' },
                  { value: 1.3, label: isEn ? '6 - 15 Pages' : '6 à 15 Pages' },
                  { value: 1.7, label: isEn ? '15+ Pages' : '15+ Pages / Silos' },
                ].map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setPageVolume(item.value)}
                    className={`p-3 rounded-xl border text-center text-xs font-bold transition-all cursor-pointer ${
                      pageVolume === item.value
                        ? 'border-[#276A3C] bg-[#171916] text-white shadow-xs'
                        : 'border-[#E8EAE5] bg-white text-[#525650] hover:border-[#92CC64]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Architecture Add-ons */}
            <div className="mb-8">
              <label className="text-xs font-bold text-[#171916] uppercase tracking-wider block mb-3">
                {isEn ? '3. Specialized Integrations' : '3. Fonctionnalités Spécialisées'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setFeatures((prev) => ({ ...prev, cmi: !prev.cmi }))}
                  className={`p-3.5 rounded-xl border text-left text-xs transition-all cursor-pointer flex items-center justify-between ${
                    features.cmi ? 'border-[#276A3C] bg-[#FAFAF8]' : 'border-[#E8EAE5]'
                  }`}
                >
                  <span className="font-semibold text-[#171916]">
                    {isEn ? 'CMI Payment Gateway' : 'Passerelle CMI Maroc'}
                  </span>
                  <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${features.cmi ? 'bg-[#276A3C] text-white' : 'bg-[#E8EAE5]'}`}>
                    ✓
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setFeatures((prev) => ({ ...prev, multilingual: !prev.multilingual }))}
                  className={`p-3.5 rounded-xl border text-left text-xs transition-all cursor-pointer flex items-center justify-between ${
                    features.multilingual ? 'border-[#276A3C] bg-[#FAFAF8]' : 'border-[#E8EAE5]'
                  }`}
                >
                  <span className="font-semibold text-[#171916]">
                    {isEn ? 'Bilingual FR / EN' : 'Bilingue FR / EN'}
                  </span>
                  <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${features.multilingual ? 'bg-[#276A3C] text-white' : 'bg-[#E8EAE5]'}`}>
                    ✓
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setFeatures((prev) => ({ ...prev, crm: !prev.crm }))}
                  className={`p-3.5 rounded-xl border text-left text-xs transition-all cursor-pointer flex items-center justify-between ${
                    features.crm ? 'border-[#276A3C] bg-[#FAFAF8]' : 'border-[#E8EAE5]'
                  }`}
                >
                  <span className="font-semibold text-[#171916]">
                    {isEn ? 'ERP / CRM Sync' : 'Connexion ERP / CRM'}
                  </span>
                  <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${features.crm ? 'bg-[#276A3C] text-white' : 'bg-[#E8EAE5]'}`}>
                    ✓
                  </span>
                </button>
              </div>
            </div>

            {/* Calculated Result Box */}
            <div className="pt-6 border-t border-[#E8EAE5] flex flex-col sm:flex-row items-center justify-between gap-6">
              <div>
                <span className="text-xs uppercase font-extrabold tracking-wider text-[#73786F] block">
                  {isEn ? 'Estimated Project Range:' : 'Budget Estimatif Recommandé :'}
                </span>
                <span className="text-3xl sm:text-4xl font-black text-[#276A3C]">
                  {currencyInfo.format(calculateEstimatedPrice())}
                </span>
                <span className="text-xs text-[#73786F] ml-2">
                  {isEn ? '(fixed scope milestone estimate)' : '(forfait ferme après cadrage)'}
                </span>
              </div>

              <Button
                onClick={() => onNavigate(bookingBasePath)}
                variant="primary"
                size="lg"
              >
                <span>{isEn ? 'Lock This Estimate' : 'Valider cette Estimation'}</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Commercial FAQ Accordion (White background) */}
      <section className="py-16 sm:py-24 bg-white border-b border-[#E8EAE5]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-extrabold tracking-widest text-[#276A3C] uppercase mb-2 block">
              {isEn ? 'FINANCIAL QUESTIONS' : 'QUESTIONS COMMERCIALES'}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#171916] tracking-tight">
              {isEn ? 'Web Development Pricing FAQ' : 'Questions Fréquentes sur les Tarifs'}
            </h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-[#E8EAE5] bg-[#FAFAF8] overflow-hidden transition-all duration-200"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full p-6 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-[#171916] cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#73786F] transition-transform duration-200 shrink-0 ${
                        isOpen ? 'rotate-180 text-[#276A3C]' : ''
                      }`}
                    />
                  </button>
                    <div hidden={!isOpen} className="px-6 pb-6 text-xs sm:text-sm text-[#525650] leading-relaxed border-t border-[#E8EAE5] pt-4">
                      {faq.a}
                    </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Atmospheric Obsidian Island CTA Card with Radial Glow & Matrix Overlay */}
      <section className="py-16 sm:py-24 bg-[#FAFAF8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-[#171B19] p-8 sm:p-12 lg:p-16 border border-[#276A3C]/30 shadow-2xl">
            {/* Atmospheric Background Layers */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#276A3C]/30 via-transparent to-transparent pointer-events-none" />
            <div
              className="absolute inset-0 opacity-15 pointer-events-none"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(153, 216, 104, 0.4) 1px, transparent 1px)',
                backgroundSize: '28px 28px',
              }}
            />

            <div className="relative z-10 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-white/90 text-xs font-semibold mb-6">
                <span className="w-2 h-2 rounded-full bg-[#99d868] animate-ping" />
                <span>{isEn ? 'DIRECT SENIOR TECHNICAL ESTIMATE' : 'DEVIS TECHNIQUE DIRECT SOUS 24H'}</span>
              </div>

              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-[1.15] mb-6">
                {isEn
                  ? 'Request a Transparent Written Web Development Quote'
                  : 'Recevez un Devis Écrit Précis et Détaillé sous 24 Heures'}
              </h2>

              <p className="text-sm sm:text-base text-[#D0D4CD] leading-relaxed mb-8 max-w-2xl">
                {isEn
                  ? 'Schedule a direct engineering consultation or send your functional specifications. Fixed-price sprint roadmap with zero surprise costs.'
                  : 'Échangez directement avec un ingénieur senior ou transmettez votre cahier des charges. Une feuille de route ferme sans aucun frais caché.'}
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-10">
                <Button
                  href={bookingBasePath}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(bookingBasePath);
                  }}
                  variant="primary"
                  size="lg"
                  className="font-bold shadow-lg shadow-[#99d868]/20"
                >
                  <span>{isEn ? 'Schedule Technical Review' : 'Planifier un Cadrage Technique'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button
                  href={isEn ? '/en/web-development/' : '/web-development/'}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(isEn ? '/en/web-development/' : '/web-development/');
                  }}
                  variant="secondary"
                  size="lg"
                  className="bg-white/10 hover:bg-white/15 text-white border-white/20"
                >
                  <span>{isEn ? 'Explore All Silos' : 'Découvrir nos Solutions'}</span>
                </Button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-8 border-t border-white/10">
                {[
                  isEn ? 'Zero monthly SaaS fees' : 'Zéro abonnement logiciel captif',
                  isEn ? '100% Git code ownership' : '100% de propriété du code',
                  isEn ? 'Moroccan CNDP compliant' : 'Conformité CNDP Loi 09-08',
                  isEn ? 'Written proposal in 24h' : 'Devis écrit sous 24 heures',
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs text-[#D0D4CD]">
                    <Check className="w-3.5 h-3.5 text-[#99d868] shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
