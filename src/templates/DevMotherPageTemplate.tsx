/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ArrowRight, 
  Plus, 
  Minus, 
  Check, 
  ChevronRight,
  Code2,
  Cpu,
  Layers,
  Sparkles,
  ShieldCheck,
  Calculator,
  Monitor,
  Smartphone,
  ShoppingBag,
  Palette,
  Wrench,
  RefreshCw,
  FileCode,
  TrendingUp
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useScrollReveal } from '../hooks/useScrollReveal';

export interface DevPageSibling {
  title: string;
  desc: string;
  url: string;
  iconType?: 'custom' | 'ecommerce' | 'webapps' | 'mobile' | 'wordpress' | 'ux' | 'maintenance' | 'redesign' | 'hub';
}

export interface DevPageIndicator {
  title: string;
  subtitle: string;
}

export interface DevPageStat {
  value: string;
  label: string;
  sublabel: string;
}

export interface DevPageDiffRow {
  aspect: string;
  standard: string;
  bespoke: string;
}

export interface DevPagePillar {
  title: string;
  desc: string;
  metric: string;
  metricLabel: string;
  specs: string[];
}

export interface DevPageTechStackItem {
  name: string;
  badge: string;
  title: string;
  desc: string;
}

export interface DevPageCaseStudy {
  sector: string;
  city: string;
  title: string;
  problem: string;
  solution: string;
  metrics: { value: string; label: string }[];
}

export interface DevPagePhase {
  step: string;
  title: string;
  duration: string;
  desc: string;
}

export interface DevPageFaqItem {
  q: string;
  a: string;
}

export interface DevPageDataContract {
  lang: 'fr' | 'en';
  breadcrumb: {
    home: string;
    parent?: {
      label: string;
      path: string;
    };
    current: string;
  };
  badge?: string;
  h1: {
    prefix: string;
    targetWord: string;
    suffix?: string;
  };
  heroDescription: string;
  heroCta: {
    primaryText: string;
    secondaryText: string;
  };
  heroIndicators: DevPageIndicator[];
  stats: DevPageStat[];
  differentiation: {
    tag: string;
    h2: string;
    subtitle: string;
    colStandard: string;
    colBespoke: string;
    rows: DevPageDiffRow[];
  };
  pillars: {
    tag: string;
    h2: string;
    subtitle: string;
    items: DevPagePillar[];
  };
  techStack: {
    tag: string;
    h2: string;
    subtitle: string;
    items: DevPageTechStackItem[];
  };
  caseStudies: {
    tag: string;
    h2: string;
    subtitle: string;
    items: DevPageCaseStudy[];
  };
  methodology: {
    tag: string;
    h2: string;
    subtitle: string;
    phases: DevPagePhase[];
  };
  siblings?: {
    tag: string;
    h2: string;
    subtitle: string;
    items: DevPageSibling[];
  };
  faq: {
    tag: string;
    h2: string;
    subtitle: string;
    items: DevPageFaqItem[];
  };
  pricingAnchor: {
    tag: string;
    h2: string;
    desc: string;
    buttonText: string;
  };
  diagnosticSignals?: {
    tag: string;
    h2: string;
    subtitle: string;
    items: Array<{ title: string; desc: string }>;
  };
  scenarioMatrix?: {
    tag: string;
    h2: string;
    subtitle: string;
    columns: [string, string, string, string];
    rows: Array<{ scenario: string; seoRisk: string; timeline: string; budget: string }>;
  };
  contextualGuides?: {
    tag: string;
    h2: string;
    subtitle: string;
    links: Array<{ title: string; desc: string; url: string; anchor: string }>;
  };
  finalCta: {
    badge?: string;
    h2: string;
    desc: string;
    primaryButton: string;
    secondaryButton: string;
    guarantees: string[];
  };
}

export interface DevMotherPageTemplateProps {
  data: DevPageDataContract;
  onNavigate: (route: string) => void;
}

export const DevMotherPageTemplate: React.FC<DevMotherPageTemplateProps> = ({
  data,
  onNavigate,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const isEn = data.lang === 'en';

  // Impeccable Motion Framework hooks
  const { ref: statsRef, isVisible: statsVisible } = useScrollReveal<HTMLDivElement>({ threshold: 0.1 });
  const { ref: diffRef, isVisible: diffVisible } = useScrollReveal<HTMLDivElement>({ threshold: 0.1 });
  const { ref: pillarsRef, isVisible: pillarsVisible } = useScrollReveal<HTMLDivElement>({ threshold: 0.1 });
  const { ref: techRef, isVisible: techVisible } = useScrollReveal<HTMLDivElement>({ threshold: 0.1 });
  const { ref: caseRef, isVisible: caseVisible } = useScrollReveal<HTMLDivElement>({ threshold: 0.1 });
  const { ref: methodologyRef, isVisible: methodologyVisible } = useScrollReveal<HTMLDivElement>({ threshold: 0.1 });
  const { ref: siblingsRef, isVisible: siblingsVisible } = useScrollReveal<HTMLDivElement>({ threshold: 0.1 });
  const { ref: pricingAnchorRef, isVisible: pricingAnchorVisible } = useScrollReveal<HTMLDivElement>({ threshold: 0.1 });
  const { ref: faqRef, isVisible: faqVisible } = useScrollReveal<HTMLDivElement>({ threshold: 0.1 });
  const { ref: ctaRef, isVisible: ctaVisible } = useScrollReveal<HTMLDivElement>({ threshold: 0.1 });

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const getPillarIcon = (idx: number) => {
    switch (idx) {
      case 0: return <Cpu className="w-5 h-5 text-[#276A3C]" />;
      case 1: return <Code2 className="w-5 h-5 text-[#276A3C]" />;
      case 2: return <Layers className="w-5 h-5 text-[#276A3C]" />;
      default: return <Sparkles className="w-5 h-5 text-[#276A3C]" />;
    }
  };

  const getSiblingIcon = (iconType?: string) => {
    switch (iconType) {
      case 'custom': return <Code2 className="w-5 h-5 text-[#276A3C]" />;
      case 'ecommerce': return <ShoppingBag className="w-5 h-5 text-[#276A3C]" />;
      case 'webapps': return <Monitor className="w-5 h-5 text-[#276A3C]" />;
      case 'mobile': return <Smartphone className="w-5 h-5 text-[#276A3C]" />;
      case 'wordpress': return <FileCode className="w-5 h-5 text-[#276A3C]" />;
      case 'ux': return <Palette className="w-5 h-5 text-[#276A3C]" />;
      case 'maintenance': return <Wrench className="w-5 h-5 text-[#276A3C]" />;
      case 'redesign': return <RefreshCw className="w-5 h-5 text-[#276A3C]" />;
      default: return <Layers className="w-5 h-5 text-[#276A3C]" />;
    }
  };

  return (
    <div className="w-full bg-[#FAFAF8] text-[#171916] font-sans antialiased">
      {/* =========================================================================
          SECTION 1: HERO SECTION (Canvas A: #FAFAF8)
          ========================================================================= */}
      <section className="relative pt-1 sm:pt-2 md:pt-3 pb-12 sm:pb-16 md:pb-20 overflow-hidden bg-[#FAFAF8]">
        {/* Ambient Subtle Radial Mint Glow */}
        <div 
          className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-[#92CC64]/10 rounded-full blur-[140px] pointer-events-none" 
          aria-hidden="true" 
        />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Breadcrumb Navigation - Tightened Header Clearance */}
          <nav aria-label={isEn ? "Breadcrumb" : "Fil d'ariane"} className="py-1.5 sm:py-2 mb-2 sm:mb-3 text-xs text-[#525650]">
            <ol className="flex items-center gap-2 flex-wrap">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate(isEn ? '/en/' : '/')}
                  className="hover:text-[#171916] transition-colors cursor-pointer"
                >
                  {data.breadcrumb.home}
                </button>
              </li>
              {data.breadcrumb.parent && (
                <>
                  <li aria-hidden="true" className="text-[#6E736B]">/</li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onNavigate(data.breadcrumb.parent!.path)}
                      className="hover:text-[#171916] transition-colors cursor-pointer"
                    >
                      {data.breadcrumb.parent.label}
                    </button>
                  </li>
                </>
              )}
              <li aria-hidden="true" className="text-[#6E736B]">/</li>
              <li className="text-[#276A3C] font-semibold">
                {data.breadcrumb.current}
              </li>
            </ol>
          </nav>

          {/* Main H1 Headline with Green Gradient Text & Hand-Drawn SVG Underline */}
          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.12] mb-6 text-[#171916] max-w-4xl">
            {data.h1.prefix ? `${data.h1.prefix} ` : ''}
            <span className="relative inline-block sm:whitespace-nowrap">
              <span className="relative z-10 bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">
                {data.h1.targetWord}
              </span>
              <svg
                className="absolute -bottom-1 sm:-bottom-2 left-0 w-full h-2.5 sm:h-3 text-[#92CC64] pointer-events-none"
                viewBox="0 0 260 14"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M 3 10 C 60 3, 180 3, 257 9"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            {data.h1.suffix ? ` ${data.h1.suffix}` : ''}
          </h1>

          {/* Subtitle / Value Proposition */}
          <p className="text-base sm:text-lg lg:text-xl text-[#525650] leading-relaxed mb-8 max-w-3xl font-sans">
            {data.heroDescription}
          </p>

          {/* Dual Action Hero CTAs - Mobile Responsive Stacking & Zero Price */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4 mb-10">
            <Button
              variant="primary"
              size="lg"
              withGlow={true}
              onClick={() => onNavigate(isEn ? '/en/book-a-call/' : '/book-a-call/')}
              icon={<ArrowRight className="w-4 h-4 text-[#171916]" />}
              iconPosition="right"
              iconAnimation="horizontal"
              className="w-full sm:w-auto cursor-pointer justify-center"
            >
              {data.heroCta.primaryText}
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => onNavigate(isEn ? '/en/pricing/#web' : '/pricing/#web')}
              icon={<ArrowRight className="w-4 h-4 text-[#171916]" />}
              iconPosition="right"
              iconAnimation="horizontal"
              className="w-full sm:w-auto border-[#D5D8D0] hover:border-[#171916] text-[#171916] cursor-pointer justify-center"
            >
              {data.heroCta.secondaryText}
            </Button>
          </div>

          {/* 3-Column Luxury Frosted Value Indicators with Emerald Status Dots */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 max-w-3xl pt-6 sm:pt-8 border-t border-[#E8EAE5]">
            {data.heroIndicators.map((ind, idx) => (
              <div 
                key={idx} 
                className="flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3 rounded-xl bg-white/70 border border-[#E8EAE5]/80 shadow-xs backdrop-blur-xs"
              >
                <div className="w-2 h-2 rounded-full bg-[#276A3C] shrink-0" aria-hidden="true" />
                <div className="flex flex-col min-w-0">
                  <span className="text-xs sm:text-sm font-bold text-[#171916] truncate">
                    {ind.title}
                  </span>
                  <span className="text-[11px] sm:text-xs text-[#525650] truncate">
                    {ind.subtitle}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 2: STATS STRIP (Canvas B: #FFFFFF + border-y)
          ========================================================================= */}
      <div 
        ref={statsRef}
        className={`bg-white py-12 border-y border-[#E8EAE5] transition-all duration-700 ease-out ${
          statsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6 sm:translate-y-8'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {data.stats.map((stat, idx) => (
              <div 
                key={idx} 
                style={{ transitionDelay: `${idx * 80}ms` }}
                className={`p-6 rounded-2xl bg-[#FAFAF8] border border-[#E8EAE5] flex flex-col space-y-1 transition-all duration-500 ${
                  statsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
              >
                <span className="font-display font-extrabold text-3xl sm:text-4xl text-[#276A3C] tracking-tight tabular-nums">
                  {stat.value}
                </span>
                <span className="text-sm font-bold text-[#171916]">
                  {stat.label}
                </span>
                <span className="text-xs text-[#525650]">
                  {stat.sublabel}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* =========================================================================
          SECTION 3: VALUE DIFFERENTIATION MATRIX (Canvas A: #FAFAF8)
          ========================================================================= */}
      <section 
        ref={diffRef}
        className={`py-16 sm:py-24 bg-[#FAFAF8] transition-all duration-700 ease-out ${
          diffVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6 sm:translate-y-8'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <span className="text-xs uppercase tracking-wider font-bold text-[#276A3C]">
              {data.differentiation.tag}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#171916] tracking-tight mt-2 mb-4">
              {data.differentiation.h2}
            </h2>
            <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
              {data.differentiation.subtitle}
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#E8EAE5] bg-white shadow-xs" style={{ WebkitOverflowScrolling: 'touch' }}>
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#E8EAE5] bg-[#F7F8F5]">
                  <th className="p-4 sm:p-5 font-bold text-[#171916] w-1/3">Critère Technique</th>
                  <th className="p-4 sm:p-5 font-bold text-[#5F635B] w-1/3">{data.differentiation.colStandard}</th>
                  <th className="p-4 sm:p-5 font-bold text-[#276A3C] w-1/3 bg-[#92CC64]/10">{data.differentiation.colBespoke}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EAE5]">
                {data.differentiation.rows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#FAFAF8] transition-colors">
                    <td className="p-4 sm:p-5 font-semibold text-[#171916]">{row.aspect}</td>
                    <td className="p-4 sm:p-5 text-[#525650]">{row.standard}</td>
                    <td className="p-4 sm:p-5 font-medium text-[#171916] bg-[#92CC64]/5">{row.bespoke}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4: ENGINEERING PILLARS (Canvas B: #FFFFFF + border-y)
          ========================================================================= */}
      <section 
        ref={pillarsRef}
        className={`py-16 sm:py-24 bg-white border-y border-[#E8EAE5] transition-all duration-700 ease-out ${
          pillarsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6 sm:translate-y-8'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <span className="text-xs uppercase tracking-wider font-bold text-[#276A3C]">
              {data.pillars.tag}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#171916] tracking-tight mt-2 mb-4">
              {data.pillars.h2}
            </h2>
            <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
              {data.pillars.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {data.pillars.items.map((pillar, idx) => (
              <div 
                key={idx}
                style={{ transitionDelay: `${idx * 80}ms` }}
                className={`p-6 sm:p-8 rounded-2xl bg-[#FAFAF8] border border-[#E8EAE5] hover:border-[#92CC64] transition-all duration-300 hover:shadow-md hover:-translate-y-1 ${
                  pillarsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#E8EAE5] flex items-center justify-center shadow-2xs">
                    {getPillarIcon(idx)}
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#276A3C] block">{pillar.metric}</span>
                    <span className="text-[10px] text-[#5F635B]">{pillar.metricLabel}</span>
                  </div>
                </div>
                <h3 className="text-lg font-bold text-[#171916] mb-2">{pillar.title}</h3>
                <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-6">{pillar.desc}</p>
                <ul className="space-y-2 border-t border-[#E8EAE5] pt-4">
                  {pillar.specs.map((spec, sIdx) => (
                    <li key={sIdx} className="flex items-center text-xs text-[#3D403A]">
                      <Check className="w-3.5 h-3.5 text-[#276A3C] mr-2 shrink-0" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 5: TECHNOLOGY STACK (Canvas A: #FAFAF8)
          ========================================================================= */}
      <section 
        ref={techRef}
        className={`py-16 sm:py-24 bg-[#FAFAF8] transition-all duration-700 ease-out ${
          techVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6 sm:translate-y-8'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <span className="text-xs uppercase tracking-wider font-bold text-[#276A3C]">
              {data.techStack.tag}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#171916] tracking-tight mt-2 mb-4">
              {data.techStack.h2}
            </h2>
            <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
              {data.techStack.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {data.techStack.items.map((tech, idx) => (
              <div 
                key={idx} 
                style={{ transitionDelay: `${idx * 70}ms` }}
                className={`p-6 rounded-2xl bg-white border border-[#E8EAE5] shadow-2xs hover:border-[#92CC64] hover:shadow-sm transition-all duration-300 flex flex-col justify-between ${
                  techVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold text-[#171916] uppercase tracking-wider">{tech.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FAFAF8] text-[#525650] font-semibold border border-[#E8EAE5]">{tech.badge}</span>
                  </div>
                  <h3 className="text-sm font-bold text-[#171916] mb-1.5">{tech.title}</h3>
                  <p className="text-xs text-[#525650] leading-relaxed">{tech.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 6: CASE STUDIES (Canvas B: #FFFFFF + border-y)
          ========================================================================= */}
      <section 
        ref={caseRef}
        className={`py-16 sm:py-24 bg-white border-y border-[#E8EAE5] transition-all duration-700 ease-out ${
          caseVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6 sm:translate-y-8'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <span className="text-xs uppercase tracking-wider font-bold text-[#276A3C]">
              {data.caseStudies.tag}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#171916] tracking-tight mt-2 mb-4">
              {data.caseStudies.h2}
            </h2>
            <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
              {data.caseStudies.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {data.caseStudies.items.map((cs, idx) => (
              <div 
                key={idx} 
                style={{ transitionDelay: `${idx * 90}ms` }}
                className={`p-6 sm:p-8 rounded-2xl bg-[#FAFAF8] border border-[#E8EAE5] hover:border-[#92CC64] transition-all duration-300 flex flex-col justify-between shadow-2xs hover:shadow-md ${
                  caseVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-white border border-[#E8EAE5] text-[#276A3C]">{cs.sector}</span>
                    <span className="text-[10px] font-semibold text-[#5F635B]">{cs.city}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#171916] mb-3 leading-snug">{cs.title}</h3>
                  <p className="text-xs text-[#525650] leading-relaxed mb-4">
                    <strong className="text-[#171916]">Problématique :</strong> {cs.problem}
                  </p>
                  <p className="text-xs text-[#525650] leading-relaxed mb-6">
                    <strong className="text-[#171916]">Solution :</strong> {cs.solution}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#E8EAE5]">
                  {cs.metrics.map((m, mIdx) => (
                    <div key={mIdx}>
                      <span className="text-lg font-extrabold text-[#276A3C] block">{m.value}</span>
                      <span className="text-[10px] text-[#525650] leading-tight block">{m.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 7: METHODOLOGY & PROTOCOL (Canvas A: #FAFAF8)
          ========================================================================= */}
      <section 
        ref={methodologyRef}
        className={`py-16 sm:py-24 bg-[#FAFAF8] transition-all duration-700 ease-out ${
          methodologyVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6 sm:translate-y-8'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <span className="text-xs uppercase tracking-wider font-bold text-[#276A3C]">
              {data.methodology.tag}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#171916] tracking-tight mt-2 mb-4">
              {data.methodology.h2}
            </h2>
            <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
              {data.methodology.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {data.methodology.phases.map((phase, idx) => (
              <div 
                key={idx} 
                style={{ transitionDelay: `${idx * 70}ms` }}
                className={`p-6 rounded-2xl bg-white border border-[#E8EAE5] shadow-xs flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 hover:shadow-md hover:border-[#92CC64] ${
                  methodologyVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-[#92CC64]/20 text-[#276A3C] font-display tabular-nums">
                      {phase.step}
                    </span>
                    <span className="text-[10px] font-semibold text-[#5F635B] font-mono">{phase.duration}</span>
                  </div>
                  <h3 className="text-sm font-bold text-[#171916] mb-2 font-display">{phase.title}</h3>
                  <p className="text-xs text-[#525650] leading-relaxed font-sans">{phase.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 7.5: STRATEGIC SIBLING SERVICES: HIGH-ENGAGEMENT PREVIEWS (Canvas A: #FAFAF8)
          ========================================================================= */}
      {data.siblings && data.siblings.items.length > 0 && (
        <section 
          ref={siblingsRef}
          className={`py-16 sm:py-24 bg-[#FAFAF8] relative overflow-hidden border-t border-[#E8EAE5] transition-all duration-700 ease-out ${
            siblingsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6 sm:translate-y-8'
          }`}
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="max-w-2xl mb-12">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-medium tracking-wide mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                <span>{data.siblings.tag}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-4 font-display">
                {data.siblings.h2}
              </h2>
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed font-sans">
                {data.siblings.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {data.siblings.items.map((sib, idx) => (
                <a
                  key={idx}
                  href={sib.url}
                  style={{ transitionDelay: `${idx * 90}ms` }}
                  onClick={(e) => {
                    // Keep native behaviour for new-tab / modified clicks; SPA-navigate otherwise.
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onNavigate(sib.url);
                  }}
                  className={`bg-white p-7 sm:p-8 rounded-3xl border border-[#E8EAE5] hover:border-[#92CC64] shadow-[0_4px_20px_rgba(23,25,22,0.03)] hover:shadow-[0_16px_40px_rgba(146,204,100,0.15)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group cursor-pointer relative overflow-hidden text-left ${
                    siblingsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                  }`}
                >
                  {/* Top highlight bar */}
                  <div
                    className="absolute top-0 left-0 right-0 h-1 bg-transparent group-hover:bg-[#92CC64] transition-colors duration-300"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-2xl bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] flex items-center justify-center group-hover:bg-[#92CC64] group-hover:text-[#171916] transition-colors duration-200 shadow-xs">
                        {getSiblingIcon(sib.iconType)}
                      </div>
                      <ArrowRight className="w-5 h-5 text-[#92CC64] transition-transform duration-200 group-hover:translate-x-1.5" />
                    </div>

                    <h3 className="text-lg font-bold text-[#171916] mb-2 group-hover:text-[#276A3C] transition-colors font-display">
                      {sib.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-6 font-sans">
                      {sib.desc}
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F1F2EE] group-hover:bg-[#92CC64] text-[#171916] font-bold text-xs transition-all duration-200 self-start shadow-xs group-hover:shadow-[0_4px_12px_rgba(146,204,100,0.25)]">
                    <span>{isEn ? 'Explore this service' : 'Consulter cette prestation'}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =========================================================================
          OPTIONAL SERP DEEP-DIVE SECTIONS (Diagnostic Signals, Scenario Matrix, Contextual Guides)
          ========================================================================= */}
      {data.diagnosticSignals && (
        <section className="py-14 sm:py-20 bg-[#FAFAF8] border-t border-[#E8EAE5]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mb-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-medium mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                <span>{data.diagnosticSignals.tag}</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#171916] tracking-tight mb-3">
                {data.diagnosticSignals.h2}
              </h2>
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                {data.diagnosticSignals.subtitle}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {data.diagnosticSignals.items.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-[#E8EAE5] p-6 shadow-xs hover:border-[#92CC64] transition-colors"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <span className="w-7 h-7 rounded-lg bg-[#EBF6E4] text-[#276A3C] font-mono text-xs font-bold flex items-center justify-center">
                      0{idx + 1}
                    </span>
                    <h3 className="font-display text-base font-bold text-[#171916]">{item.title}</h3>
                  </div>
                  <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {data.scenarioMatrix && (
        <section className="py-14 sm:py-20 bg-white border-t border-[#E8EAE5]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-medium mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                <span>{data.scenarioMatrix.tag}</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#171916] tracking-tight mb-3">
                {data.scenarioMatrix.h2}
              </h2>
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                {data.scenarioMatrix.subtitle}
              </p>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-[#E8EAE5] shadow-xs">
              <table className="w-full text-left border-collapse bg-white">
                <thead>
                  <tr className="bg-[#171916] text-white text-xs sm:text-sm font-display">
                    {data.scenarioMatrix.columns.map((col, i) => (
                      <th key={i} className="px-5 py-4 font-semibold">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EAE5] text-xs sm:text-sm text-[#383D36]">
                  {data.scenarioMatrix.rows.map((row, idx) => (
                    <tr key={idx} className={idx % 2 === 1 ? 'bg-[#FAFAF8]' : 'bg-white'}>
                      <td className="px-5 py-4 font-bold text-[#171916]">{row.scenario}</td>
                      <td className="px-5 py-4">{row.seoRisk}</td>
                      <td className="px-5 py-4 font-medium">{row.timeline}</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">{row.budget}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {data.contextualGuides && (
        <section className="py-12 sm:py-16 bg-[#FAFAF8] border-t border-[#E8EAE5]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-medium mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                <span>{data.contextualGuides.tag}</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#171916] tracking-tight mb-2">
                {data.contextualGuides.h2}
              </h2>
              <p className="text-sm sm:text-base text-[#525650]">{data.contextualGuides.subtitle}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.contextualGuides.links.map((item, idx) => (
                <a
                  key={idx}
                  href={item.url}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onNavigate(item.url);
                  }}
                  className="bg-white p-5 rounded-2xl border border-[#E8EAE5] hover:border-[#92CC64] transition-all flex flex-col justify-between group"
                >
                  <div>
                    <h3 className="font-display text-base font-bold text-[#171916] group-hover:text-[#276A3C] mb-1.5">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-3">{item.desc}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#276A3C]">
                    {item.anchor}
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =========================================================================
          SECTION 8: PRICING ANCHOR CARD (SEO-Standard with 3 Reassurance Pills)
          ========================================================================= */}
      <section 
        ref={pricingAnchorRef}
        className={`bg-[#FAFAF8] py-14 sm:py-20 border-y border-[#E8EAE5] relative overflow-hidden transition-all duration-700 ease-out ${
          pricingAnchorVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6 sm:translate-y-8'
        }`}
      >
        {/* Subtle Ambient Radial Glow */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#92CC64]/10 rounded-full blur-[140px] pointer-events-none"
          aria-hidden="true"
        />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="rounded-3xl border border-[#92CC64]/40 bg-gradient-to-br from-[#92CC64]/10 via-white to-white p-7 sm:p-10 lg:p-12 shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            {/* Left Pitch & Trust Pillars */}
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-medium mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                <span>{data.pricingAnchor.tag}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171916] tracking-tight mb-3 font-display">
                {data.pricingAnchor.h2}
              </h2>
              <p className="text-sm text-[#525650] leading-relaxed mb-6 font-sans">
                {data.pricingAnchor.desc}
              </p>

              {/* 3 Executive Reassurance Pills */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E8EAE5] text-xs font-semibold text-[#171916] shadow-2xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#276A3C]" />
                  <span>{isEn ? 'Fixed transparent scopes' : 'Grille tarifaire sans frais cachés'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E8EAE5] text-xs font-semibold text-[#171916] shadow-2xs">
                  <Calculator className="w-3.5 h-3.5 text-[#276A3C]" />
                  <span>{isEn ? 'Interactive cost estimator' : 'Simulateur budgétaire immédiat'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E8EAE5] text-xs font-semibold text-[#171916] shadow-2xs">
                  <Sparkles className="w-3.5 h-3.5 text-[#276A3C]" />
                  <span>{isEn ? 'Free 30-min scoping call' : 'Consultation offerte (30 min)'}</span>
                </span>
              </div>
            </div>

            {/* Right Action Stack */}
            <div className="w-full lg:w-auto shrink-0 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3.5 pt-4 lg:pt-0 border-t lg:border-t-0 border-[#E8EAE5]/80">
              <Button
                variant="primary"
                size="lg"
                withGlow={true}
                onClick={() => onNavigate(isEn ? '/en/pricing/#web' : '/pricing/#web')}
                icon={<ArrowRight className="w-4 h-4 text-[#171916]" />}
                iconPosition="right"
                iconAnimation="horizontal"
                className="w-full sm:w-auto shadow-md hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer justify-center"
              >
                {data.pricingAnchor.buttonText}
              </Button>

              <button
                type="button"
                onClick={() => onNavigate(isEn ? '/en/book-a-call/' : '/book-a-call/')}
                className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-[#276A3C] hover:text-[#171916] transition-colors py-1 px-2 cursor-pointer"
              >
                <span>{isEn ? 'Or schedule a 30-min scoping session' : 'Ou réserver un créneau de 30 min offert'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 9: FAQ ACCORDION (Canvas A: #FAFAF8)
          ========================================================================= */}
      <section 
        ref={faqRef}
        className={`py-16 sm:py-24 bg-[#FAFAF8] border-t border-[#E8EAE5] transition-all duration-700 ease-out ${
          faqVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6 sm:translate-y-8'
        }`}
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-xs uppercase tracking-wider font-bold text-[#276A3C]">
              {data.faq.tag}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#171916] tracking-tight mt-2 mb-4">
              {data.faq.h2}
            </h2>
            <p className="text-sm sm:text-base text-[#525650] leading-relaxed max-w-2xl mx-auto">
              {data.faq.subtitle}
            </p>
          </div>

          <div className="space-y-4">
            {data.faq.items.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div 
                  key={idx}
                  className="rounded-2xl border border-[#E8EAE5] bg-white overflow-hidden shadow-2xs transition-all"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 font-bold text-[#171916] text-sm sm:text-base hover:bg-[#FAFAF8] transition-colors cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <span>{item.q}</span>
                    <span className="w-8 h-8 rounded-full bg-[#FAFAF8] border border-[#E8EAE5] flex items-center justify-center shrink-0 text-[#276A3C]">
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 sm:px-6 sm:pb-6 text-xs sm:text-sm text-[#525650] leading-relaxed border-t border-[#E8EAE5] pt-4">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 10: FINAL CONVERSION CTA (Atmospheric Obsidian Card: #171B19)
          ========================================================================= */}
      <section 
        ref={ctaRef}
        className={`py-20 sm:py-28 bg-[#FAFAF8] transition-all duration-700 ease-out ${
          ctaVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6 sm:translate-y-8'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl bg-[#171B19] p-8 sm:p-14 lg:p-20 overflow-hidden shadow-2xl border border-[#2A2E28]">
            {/* Background Ambient Radial Glow */}
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-[#92CC64]/10 blur-3xl pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-[#276A3C]/15 blur-3xl pointer-events-none"></div>

            {/* Dotted Matrix Canvas Overlay */}
            <div 
              className="absolute inset-0 opacity-15 pointer-events-none"
              style={{
                backgroundImage: 'radial-gradient(circle, #92CC64 1px, transparent 1px)',
                backgroundSize: '28px 28px'
              }}
            ></div>

            {/* Content Container */}
            <div className="relative z-10 max-w-3xl">
              {data.finalCta.badge && (
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#242825] border border-[#333834] text-[#92CC64] text-xs font-semibold mb-6">
                  <span className="w-2 h-2 rounded-full bg-[#92CC64] animate-pulse"></span>
                  <span>{data.finalCta.badge}</span>
                </div>
              )}

              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-[1.15] mb-6">
                {data.finalCta.h2}
              </h2>

              <p className="text-sm sm:text-base lg:text-lg text-[#A6ACA2] leading-relaxed mb-10 max-w-2xl">
                {data.finalCta.desc}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-10">
                <Button
                  variant="primary"
                  size="lg"
                  withGlow={true}
                  onClick={() => onNavigate(isEn ? '/en/book-a-call/' : '/book-a-call/')}
                  icon={<ArrowRight className="w-4 h-4 text-[#171916]" />}
                  iconPosition="right"
                  iconAnimation="horizontal"
                  className="w-full sm:w-auto cursor-pointer justify-center"
                >
                  {data.finalCta.primaryButton}
                </Button>
                <Button
                  variant="darkSecondary"
                  size="lg"
                  onClick={() => onNavigate(isEn ? '/en/pricing/#web' : '/pricing/#web')}
                  className="w-full sm:w-auto cursor-pointer justify-center"
                >
                  {data.finalCta.secondaryButton}
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-xs text-[#A6ACA2] pt-6 border-t border-[#2A2E28]">
                {data.finalCta.guarantees.map((g, gIdx) => (
                  <span key={gIdx} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#92CC64]"></span>
                    <span>{g}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
