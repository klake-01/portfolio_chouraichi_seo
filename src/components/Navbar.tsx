/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Menu, 
  X, 
  ChevronDown, 
  ArrowRight, 
  Search, 
  Activity, 
  ShoppingBag, 
  Globe2, 
  Code2, 
  Layout, 
  FileText, 
  Layers, 
  Smartphone, 
  ShieldCheck, 
  Gauge,
  Palette,
  Calculator 
} from 'lucide-react';
import { Language, LocaleContent } from '../data/portfolioData';
import { BrandLogo } from './BrandLogo';
import { Button } from './ui/Button';

interface NavbarProps {
  lang: Language;
  onToggleLang: (newLang: Language) => void;
  /** URL of this page in each language (crawlable switcher links). */
  langHrefs: Record<Language, string>;
  t: LocaleContent['nav'];
  onOpenContact: () => void;
  onNavigate?: (path: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  lang,
  onToggleLang,
  langHrefs,
  t,
  onOpenContact,
  onNavigate,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'seo' | 'web' | null>(null);
  const [mobileAccordion, setMobileAccordion] = useState<'seo' | 'web' | null>(null);

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isEn = lang === 'en';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleMouseEnter = (menu: 'seo' | 'web') => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setOpenDropdown(menu);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setOpenDropdown(null);
    }, 180);
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);

    if (onNavigate && (href.startsWith('/') || href.startsWith('#'))) {
      if (href.startsWith('#')) {
        // If on a subpage, navigate to root with hash
        const currentPath = window.location.pathname;
        if (currentPath !== '/' && currentPath !== '/fr/' && currentPath !== '/en/') {
          e.preventDefault();
          const target = (isEn ? '/en/' : '/') + href;
          onNavigate(target);
          return;
        }
      } else {
        e.preventDefault();
        onNavigate(href);
        return;
      }
    }
  };

  const seoPath = isEn ? '/en/seo/' : '/seo/';
  const localSeoPath = isEn ? '/en/seo/local-seo/' : '/seo/referencement-local/';
  const technicalSeoPath = isEn ? '/en/seo/technical-seo/' : '/seo/referencement-technique/';
  const seoAuditPath = isEn ? '/en/seo/seo-audit/' : '/seo/audit-seo/';
  const ecommerceSeoPath = isEn ? '/en/seo/ecommerce-seo/' : '/seo/seo-ecommerce/';
  const internationalSeoPath = isEn ? '/en/seo/international-seo/' : '/seo/seo-international/';
  const keywordResearchPath = isEn ? '/en/seo/keyword-research-content/' : '/seo/recherche-mots-cles-contenu/';
  const geoAiPath = isEn ? '/en/seo/geo-ai-search/' : '/seo/geo-recherche-ia/';
  const seoMoroccoPath = isEn ? '/en/seo/seo-morocco/' : '/seo/seo-maroc/';
  const blogPath = isEn ? '/en/blog/' : '/blog/';
  const homePath = isEn ? '/en/' : '/';
  const webDevPath = isEn ? '/en/web-development/' : '/web-development/';
  const customDevPath = isEn ? '/en/web-development/custom-development/' : '/web-development/custom-development/';
  const ecommerceDevPath = isEn ? '/en/web-development/ecommerce/' : '/web-development/ecommerce/';
  const webAppsPath = isEn ? '/en/web-development/web-applications/' : '/web-development/web-applications/';
  const mobileAppsPath = isEn ? '/en/web-development/mobile-apps/' : '/web-development/mobile-apps/';
  const wordpressDevPath = isEn ? '/en/web-development/wordpress/' : '/web-development/wordpress/';
  const uxUiDesignPath = isEn ? '/en/web-development/ux-ui-design/' : '/web-development/ux-ui-design/';
  const maintenancePath = isEn ? '/en/web-development/maintenance-performance/' : '/web-development/maintenance-performance/';
  const websiteRedesignPath = isEn ? '/en/web-development/website-redesign/' : '/web-development/website-redesign/';
  const devPricingPath = isEn ? '/en/pricing/#web' : '/pricing/#web';
  const pricingPath = isEn ? '/en/pricing/' : '/pricing/';
  const bookingPath = isEn ? '/en/book-a-call/' : '/book-a-call/';

  return (
    <>
      <header className="fixed top-2 sm:top-3 md:top-4 inset-x-0 z-50 pointer-events-none px-3 sm:px-6 transition-all duration-300">
      <div className="max-w-6xl mx-auto relative pointer-events-auto">
        <div
          className={`rounded-full transition-all duration-300 flex items-center justify-between gap-3 sm:gap-4 px-4 sm:px-6 py-2 sm:py-2.5 relative overflow-hidden ${
            isScrolled
              ? 'bg-[#FAFAF8]/95 backdrop-blur-xl border border-[#E8EAE5] shadow-[0_8px_32px_rgba(23,25,22,0.08),inset_0_1px_0_rgba(255,255,255,0.9)]'
              : 'bg-white/90 backdrop-blur-lg border border-[#E8EAE5]/90 shadow-[0_6px_24px_rgba(23,25,22,0.04),inset_0_1px_0_rgba(255,255,255,0.8)]'
          }`}
        >
          {/* Zone 1: YC Logo + Brand Wordmark */}
            <a
              href={homePath}
              onClick={(e) => handleLinkClick(e, homePath)}
              className="group flex items-center gap-3 shrink-0 py-0.5"
              aria-label={isEn ? 'Y.CHOURAICHI, Homepage' : 'Y.CHOURAICHI, Page d’accueil'}
            >
              <BrandLogo size={32} showWordmark={true} />
            </a>

            {/* Zone 2: Navigation with Rich Mega Menus (Desktop) */}
            <nav aria-label={isEn ? 'Main navigation' : 'Navigation principale'} className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#525650]">
              {/* Mega Menu 1: Services SEO */}
              <div
                className="relative"
                onMouseEnter={() => handleMouseEnter('seo')}
                onMouseLeave={handleMouseLeave}
              >
                <button
                  type="button"
                  onClick={() => setOpenDropdown(openDropdown === 'seo' ? null : 'seo')}
                  className={`flex items-center gap-1.5 py-2 transition-colors cursor-pointer select-none ${
                    openDropdown === 'seo' ? 'text-[#171916] font-semibold' : 'hover:text-[#171916]'
                  }`}
                  aria-expanded={openDropdown === 'seo'}
                >
                  <span>{isEn ? 'Services SEO' : 'Services SEO'}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      openDropdown === 'seo' ? 'rotate-180 text-[#3F7A1F]' : 'text-[#525650]'
                    }`}
                  />
                </button>
              </div>

              {/* Mega Menu 2: Développement Web */}
              <div
                className="relative"
                onMouseEnter={() => handleMouseEnter('web')}
                onMouseLeave={handleMouseLeave}
              >
                <button
                  type="button"
                  onClick={() => setOpenDropdown(openDropdown === 'web' ? null : 'web')}
                  className={`flex items-center gap-1.5 py-2 transition-colors cursor-pointer select-none ${
                    openDropdown === 'web' ? 'text-[#171916] font-semibold' : 'hover:text-[#171916]'
                  }`}
                  aria-expanded={openDropdown === 'web'}
                >
                  <span>{isEn ? 'Développement Web' : 'Développement Web'}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      openDropdown === 'web' ? 'rotate-180 text-[#3F7A1F]' : 'text-[#525650]'
                    }`}
                  />
                </button>
              </div>

              {/* Direct Link: Tarifs / Pricing */}
              <a
                href={pricingPath}
                onClick={(e) => handleLinkClick(e, pricingPath)}
                className="hover:text-[#171916] transition-colors whitespace-nowrap shrink-0 relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1.5px] after:bg-[#171916] hover:after:w-full after:transition-all after:duration-200"
              >
                {isEn ? 'Pricing' : 'Tarifs'}
              </a>

              {/* Direct Link: Réalisations */}
              <a
                href={homePath + '#results'}
                onClick={(e) => handleLinkClick(e, homePath + '#results')}
                className="hover:text-[#171916] transition-colors whitespace-nowrap shrink-0 relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1.5px] after:bg-[#171916] hover:after:w-full after:transition-all after:duration-200"
              >
                {t.results}
              </a>

              {/* Direct Link: Blog */}
              <a
                href={blogPath}
                onClick={(e) => handleLinkClick(e, blogPath)}
                className="hover:text-[#171916] transition-colors whitespace-nowrap shrink-0 relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1.5px] after:bg-[#171916] hover:after:w-full after:transition-all after:duration-200"
              >
                Blog
              </a>
            </nav>

            {/* Zone 3: Language Selector & Primary CTA Button */}
            <div className="flex items-center gap-3 shrink-0">
              {/* Language Selector */}
              <div className="flex items-center bg-[#F1F2EE] rounded-xl p-1 border border-[#E8EAE5] text-xs font-medium">
                <a
                  href={langHrefs.fr}
                  hrefLang="fr"
                  lang="fr"
                  onClick={(e) => {
                    e.preventDefault();
                    onToggleLang('fr');
                  }}
                  className={`px-2.5 py-1 rounded-lg transition-all duration-200 cursor-pointer ${
                    lang === 'fr'
                      ? 'bg-white text-[#171916] shadow-[0_1px_4px_rgba(23,25,22,0.08)] font-bold'
                      : 'text-[#525650] hover:text-[#171916] font-medium'
                  }`}
                  aria-label="FR (Français)"
                >
                  FR
                </a>
                <a
                  href={langHrefs.en}
                  hrefLang="en"
                  lang="en"
                  onClick={(e) => {
                    e.preventDefault();
                    onToggleLang('en');
                  }}
                  className={`px-2.5 py-1 rounded-lg transition-all duration-200 cursor-pointer ${
                    lang === 'en'
                      ? 'bg-white text-[#171916] shadow-[0_1px_4px_rgba(23,25,22,0.08)] font-bold'
                      : 'text-[#525650] hover:text-[#171916] font-medium'
                  }`}
                  aria-label="EN (English)"
                >
                  EN
                </a>
              </div>

              {/* Primary CTA (Button Component with Brand Green) */}
              <div className="hidden sm:block">
                <Button
                  variant="primary"
                  size="sm"
                  withGlow={true}
                  icon={<ArrowRight className="w-3.5 h-3.5 text-[#171916]" strokeWidth={2.4} />}
                  iconPosition="right"
                  iconAnimation="horizontal"
                  onClick={() => {
                    if (onNavigate) {
                      onNavigate(bookingPath);
                    } else {
                      window.location.href = bookingPath;
                    }
                  }}
                >
                  {t.ctaButton}
                </Button>
              </div>

              {/* Mobile Menu Trigger (Guaranteed 44x44px Touch Target) */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center p-2 text-[#171916] hover:bg-[#F1F2EE] rounded-lg transition-colors cursor-pointer"
                aria-label={mobileMenuOpen ? (isEn ? 'Close menu' : 'Fermer le menu') : (isEn ? 'Open menu' : 'Ouvrir le menu')}
                aria-controls="mobile-menu"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {/* Desktop Symmetrical Mega Menus (Container-Wide Alignment) */}
          {openDropdown === 'seo' && (
            <div
              onMouseEnter={() => handleMouseEnter('seo')}
              onMouseLeave={handleMouseLeave}
              className="hidden lg:block absolute top-full left-0 right-0 bg-white rounded-3xl border border-[#E8EAE5] shadow-[0_24px_60px_rgba(23,25,22,0.14)] p-8 pt-6 mt-3 z-50 animate-in fade-in slide-in-from-top-2 duration-200 before:content-[''] before:absolute before:-top-4 before:left-0 before:right-0 before:h-4"
            >
              {/* Header info */}
              <div className="pb-4 mb-5 border-b border-[#E8EAE5] flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-mono font-bold tracking-wider uppercase text-[#3F7A1F]">
                    {isEn ? 'STRATEGIC SEARCH ACQUISITION' : 'ACQUISITION ORGANIQUE STRATÉGIQUE'}
                  </span>
                  <h4 className="text-sm font-bold text-[#171916]">
                    {isEn
                      ? 'Organic search consulting, technical audits, and compounding Google growth'
                      : 'Stratégie de référencement, audits techniques et croissance Google pérenne'}
                  </h4>
                </div>
                <a
                  href={seoPath}
                  onClick={(e) => handleLinkClick(e, seoPath)}
                  className="text-xs font-semibold text-[#3F7A1F] hover:text-[#276A3C] transition-colors flex items-center gap-1 group/hub"
                >
                  <span>{isEn ? 'SEO Mother Hub' : 'Hub Stratégie SEO'}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/hub:translate-x-0.5" />
                </a>
              </div>

              {/* 3 Columns */}
              <div className="grid grid-cols-3 gap-8">
                {/* Column 1: Diagnostic & Technique */}
                <div>
                  <span className="text-[11px] font-mono font-semibold uppercase text-[#525650] block mb-3">
                    {isEn ? 'Audit & Engineering' : 'Audit & Technique'}
                  </span>
                  <div className="space-y-3">
                    <a
                      href={seoAuditPath}
                      onClick={(e) => handleLinkClick(e, seoAuditPath)}
                      className="group block p-2 rounded-xl hover:bg-[#F1F2EE]/60 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 mb-1">
                        <div className="w-8 h-8 rounded-xl bg-[#EBF6E4]/70 border border-[#C8E5B4]/60 p-1 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200">
                          <img
                            src="/pages_componente/icon-magnifying-glass.webp"
                            alt="" aria-hidden="true"
                            width={26}
                            height={26}
                            className="w-6 h-6 object-contain"
                            loading="lazy"
                          />
                        </div>
                        <span className="text-xs font-bold text-[#171916] group-hover:text-[#276A3C] transition-colors">
                          {isEn ? 'Comprehensive SEO Audit' : 'Audit SEO Complet'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#525650] leading-snug pl-10">
                        {isEn ? 'In-depth diagnostic of technical bottlenecks and opportunities' : 'Diagnostic exhaustif des freins techniques et opportunités'}
                      </p>
                    </a>

                    <a
                      href={technicalSeoPath}
                      onClick={(e) => handleLinkClick(e, technicalSeoPath)}
                      className="group block p-2 rounded-xl hover:bg-[#F1F2EE]/60 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 mb-1">
                        <div className="w-8 h-8 rounded-xl bg-[#EBF6E4]/70 border border-[#C8E5B4]/60 p-1 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200">
                          <img
                            src="/pages_componente/icon-speedometer-gauge.webp"
                            alt="" aria-hidden="true"
                            width={26}
                            height={26}
                            className="w-6 h-6 object-contain"
                            loading="lazy"
                          />
                        </div>
                        <span className="text-xs font-bold text-[#171916] group-hover:text-[#276A3C] transition-colors">
                          {isEn ? 'Technical SEO & Performance' : 'SEO Technique & Vitesse'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#525650] leading-snug pl-10">
                        {isEn ? 'Crawl budget, Core Web Vitals, and JS rendering' : 'Crawl budget, Core Web Vitals et rendu JavaScript'}
                      </p>
                    </a>

                    <a
                      href={keywordResearchPath}
                      onClick={(e) => handleLinkClick(e, keywordResearchPath)}
                      className="group block p-2 rounded-xl hover:bg-[#F1F2EE]/60 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 mb-1">
                        <div className="w-8 h-8 rounded-xl bg-[#EBF6E4]/70 border border-[#C8E5B4]/60 p-1 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200">
                          <img
                            src="/pages_componente/icon-document-edit.webp"
                            alt="" aria-hidden="true"
                            width={26}
                            height={26}
                            className="w-6 h-6 object-contain"
                            loading="lazy"
                          />
                        </div>
                        <span className="text-xs font-bold text-[#171916] group-hover:text-[#276A3C] transition-colors">
                          {isEn ? 'Keyword Intent & Content' : 'Mots Clés & Contenu'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#525650] leading-snug pl-10">
                        {isEn ? 'High buyer-intent clusters and topical authority silos' : 'Cartographie d’intention d’achat et cocons sémantiques'}
                      </p>
                    </a>
                  </div>
                </div>

                {/* Column 2: Commercial Markets */}
                <div>
                  <span className="text-[11px] font-mono font-semibold uppercase text-[#525650] block mb-3">
                    {isEn ? 'Market Specializations' : 'Spécialisations Marchés'}
                  </span>
                  <div className="space-y-3">
                    <a
                      href={localSeoPath}
                      onClick={(e) => handleLinkClick(e, localSeoPath)}
                      className="group block p-2 rounded-xl hover:bg-[#F1F2EE]/60 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 mb-1">
                        <div className="w-8 h-8 rounded-xl bg-[#EBF6E4]/70 border border-[#C8E5B4]/60 p-1 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200">
                          <img
                            src="/pages_componente/icon-map-pin.webp"
                            alt="" aria-hidden="true"
                            width={26}
                            height={26}
                            className="w-6 h-6 object-contain"
                            loading="lazy"
                          />
                        </div>
                        <span className="text-xs font-bold text-[#171916] group-hover:text-[#276A3C] transition-colors">
                          {isEn ? 'Local SEO in Morocco' : 'SEO Local au Maroc'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#525650] leading-snug pl-10">
                        {isEn ? 'Google Maps pack and regional buyer discovery' : 'Pack Google Maps et visibilité régionale de proximité'}
                      </p>
                    </a>

                    <a
                      href={ecommerceSeoPath}
                      onClick={(e) => handleLinkClick(e, ecommerceSeoPath)}
                      className="group block p-2 rounded-xl hover:bg-[#F1F2EE]/60 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 mb-1">
                        <div className="w-8 h-8 rounded-xl bg-[#EBF6E4]/70 border border-[#C8E5B4]/60 p-1 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200">
                          <img
                            src="/pages_componente/icon-shopping-cart.webp"
                            alt="" aria-hidden="true"
                            width={26}
                            height={26}
                            className="w-6 h-6 object-contain"
                            loading="lazy"
                          />
                        </div>
                        <span className="text-xs font-bold text-[#171916] group-hover:text-[#276A3C] transition-colors">
                          {isEn ? 'E-commerce SEO Growth' : 'SEO E-commerce'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#525650] leading-snug pl-10">
                        {isEn ? 'Faceted navigation, category hierarchy and Merchant schema' : 'Facettes, structure de catégories et balisage Merchant'}
                      </p>
                    </a>

                    <a
                      href={internationalSeoPath}
                      onClick={(e) => handleLinkClick(e, internationalSeoPath)}
                      className="group block p-2 rounded-xl hover:bg-[#F1F2EE]/60 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 mb-1">
                        <div className="w-8 h-8 rounded-xl bg-[#EBF6E4]/70 border border-[#C8E5B4]/60 p-1 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200">
                          <img
                            src="/pages_componente/icon-price-tag.webp"
                            alt="" aria-hidden="true"
                            width={26}
                            height={26}
                            className="w-6 h-6 object-contain"
                            loading="lazy"
                          />
                        </div>
                        <span className="text-xs font-bold text-[#171916] group-hover:text-[#276A3C] transition-colors">
                          {isEn ? 'International & Multilingual SEO' : 'SEO International & Multilingue'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#525650] leading-snug pl-10">
                        {isEn ? 'Reciprocal hreflang, subdirectories and global rankings' : 'Balisage hreflang, sous-dossiers et visibilité multi-pays'}
                      </p>
                    </a>
                  </div>
                </div>

                {/* Column 3: AI & Strategic Advisory */}
                <div>
                  <span className="text-[11px] font-mono font-semibold uppercase text-[#525650] block mb-3">
                    {isEn ? 'Innovation & Partnership' : 'Innovation & Conseil'}
                  </span>
                  <div className="space-y-3">
                    <a
                      href={geoAiPath}
                      onClick={(e) => handleLinkClick(e, geoAiPath)}
                      className="group block p-2 rounded-xl hover:bg-[#F1F2EE]/60 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 mb-1">
                        <div className="w-8 h-8 rounded-xl bg-[#EBF6E4]/70 border border-[#C8E5B4]/60 p-1 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200">
                          <img
                            src="/pages_componente/icon-ai-growth.webp"
                            alt="" aria-hidden="true"
                            width={26}
                            height={26}
                            className="w-6 h-6 object-contain"
                            loading="lazy"
                          />
                        </div>
                        <span className="text-xs font-bold text-[#171916] group-hover:text-[#276A3C] transition-colors">
                          {isEn ? 'GEO & AI Search Engine Visibility' : 'GEO & Référencement IA'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#525650] leading-snug pl-10">
                        {isEn ? 'Brand mentions in ChatGPT, Perplexity, and AI Overviews' : 'Citations de marque dans ChatGPT, Perplexity et AI Overviews'}
                      </p>
                    </a>

                    <a
                      href={seoPath}
                      onClick={(e) => handleLinkClick(e, seoPath)}
                      className="group block p-2 rounded-xl hover:bg-[#F1F2EE]/60 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 mb-1">
                        <div className="w-8 h-8 rounded-xl bg-[#EBF6E4]/70 border border-[#C8E5B4]/60 p-1 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200">
                          <img
                            src="/pages_componente/icon-shield-check.webp"
                            alt="" aria-hidden="true"
                            width={26}
                            height={26}
                            className="w-6 h-6 object-contain"
                            loading="lazy"
                          />
                        </div>
                        <span className="text-xs font-bold text-[#171916] group-hover:text-[#276A3C] transition-colors">
                          {isEn ? 'Direct Senior Consulting' : 'Accompagnement Senior Direct'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#525650] leading-snug pl-10">
                        {isEn ? 'Work directly with Yassine without agency delegation' : 'Collaboration directe sans intermédiaires ni délégation'}
                      </p>
                    </a>

                    {/* Quick Inquire Button inside Mega Menu */}
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenDropdown(null);
                          onOpenContact();
                        }}
                        className="w-full py-2.5 px-3 bg-[#EBF6E4] hover:bg-[#92CC64] text-[#171916] rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow"
                      >
                        <span>{isEn ? 'Request an SEO Audit Proposal' : 'Demander une analyse SEO'}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#171916]" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom CTA Bar */}
              <div className="mt-5 pt-3.5 border-t border-[#E8EAE5] flex items-center justify-between text-xs text-[#525650]">
                <span>
                  {isEn
                    ? 'All SEO strategies engineered for long term compound returns and zero penalty risk'
                    : 'Toutes nos interventions SEO sont conçues pour un retour sur investissement pérenne'}
                </span>
                <a
                  href={seoPath}
                  onClick={(e) => handleLinkClick(e, seoPath)}
                  className="font-bold text-[#171916] hover:text-[#3F7A1F] transition-colors flex items-center gap-1"
                >
                  <span>{isEn ? 'Explore comprehensive SEO services' : 'Explorer l’ensemble des prestations SEO'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {openDropdown === 'web' && (
            <div
              onMouseEnter={() => handleMouseEnter('web')}
              onMouseLeave={handleMouseLeave}
              className="hidden lg:block absolute top-full left-0 right-0 bg-white rounded-3xl border border-[#E8EAE5] shadow-[0_24px_60px_rgba(23,25,22,0.14)] p-8 pt-6 mt-3 z-50 animate-in fade-in slide-in-from-top-2 duration-200 before:content-[''] before:absolute before:-top-4 before:left-0 before:right-0 before:h-4"
            >
              {/* Header info */}
              <div className="pb-4 mb-5 border-b border-[#E8EAE5] flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-mono font-bold tracking-wider uppercase text-[#3F7A1F]">
                    {isEn ? 'HIGH PERFORMANCE WEB ENGINEERING' : 'INGÉNIERIE WEB HAUTE PERFORMANCE'}
                  </span>
                  <h4 className="text-sm font-bold text-[#171916]">
                    {isEn
                      ? 'Fast React showcase sites, modern e-commerce stores, and custom web applications'
                      : 'Conception de sites vitrines modernes, boutiques e-commerce et applications React'}
                  </h4>
                </div>
                <a
                  href={webDevPath}
                  onClick={(e) => handleLinkClick(e, webDevPath)}
                  className="text-xs font-semibold text-[#3F7A1F] hover:text-[#276A3C] transition-colors flex items-center gap-1 group/hub"
                >
                  <span>{isEn ? 'Explore Stack & Hub' : 'Hub & Technologies'}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/hub:translate-x-0.5" />
                </a>
              </div>

              {/* 3 Symmetrical Columns */}
              <div className="grid grid-cols-3 gap-8">
                {/* Column 1: Solutions Majeures */}
                <div>
                  <span className="text-[11px] font-mono font-semibold uppercase text-[#525650] block mb-3">
                    {isEn ? 'Core Solutions' : 'Solutions Majeures'}
                  </span>
                  <div className="space-y-3">
                    <a
                      href={customDevPath}
                      onClick={(e) => handleLinkClick(e, customDevPath)}
                      className="group block p-2 rounded-xl hover:bg-[#F1F2EE]/60 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 mb-1">
                        <div className="w-8 h-8 rounded-xl bg-[#EBF6E4]/70 border border-[#C8E5B4]/60 p-1 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200 text-[#3F7A1F]">
                          <Code2 className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-bold text-[#171916] group-hover:text-[#276A3C] transition-colors">
                          {isEn ? 'Custom Web Development' : 'Développement Sur Mesure'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#525650] leading-snug pl-10">
                        {isEn ? 'Bespoke software architecture tailored for unique business workflows' : 'Architecture logicielle métier sur mesure et évolutive'}
                      </p>
                    </a>

                    <a
                      href={ecommerceDevPath}
                      onClick={(e) => handleLinkClick(e, ecommerceDevPath)}
                      className="group block p-2 rounded-xl hover:bg-[#F1F2EE]/60 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 mb-1">
                        <div className="w-8 h-8 rounded-xl bg-[#EBF6E4]/70 border border-[#C8E5B4]/60 p-1 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200 text-[#3F7A1F]">
                          <ShoppingBag className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-bold text-[#171916] group-hover:text-[#276A3C] transition-colors">
                          {isEn ? 'E-Commerce Development' : 'Boutiques E-Commerce'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#525650] leading-snug pl-10">
                        {isEn ? 'High conversion stores, CMI & Stripe integration, sub-second loads' : 'Boutiques headless et WooCommerce avec paiement CMI et Stripe'}
                      </p>
                    </a>

                    <a
                      href={webAppsPath}
                      onClick={(e) => handleLinkClick(e, webAppsPath)}
                      className="group block p-2 rounded-xl hover:bg-[#F1F2EE]/60 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 mb-1">
                        <div className="w-8 h-8 rounded-xl bg-[#EBF6E4]/70 border border-[#C8E5B4]/60 p-1 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200 text-[#3F7A1F]">
                          <Layout className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-bold text-[#171916] group-hover:text-[#276A3C] transition-colors">
                          {isEn ? 'React Web Applications' : 'Applications Web React'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#525650] leading-snug pl-10">
                        {isEn ? 'Complex dashboards, SaaS portals, and state-driven web applications' : 'Dashboards SaaS, portails clients sécurisés et applications React 19'}
                      </p>
                    </a>
                  </div>
                </div>

                {/* Column 2: Évolution & Vitesse */}
                <div>
                  <span className="text-[11px] font-mono font-semibold uppercase text-[#525650] block mb-3">
                    {isEn ? 'Modernization & Speed' : 'Évolution & Performance'}
                  </span>
                  <div className="space-y-3">
                    <a
                      href={websiteRedesignPath}
                      onClick={(e) => handleLinkClick(e, websiteRedesignPath)}
                      className="group block p-2 rounded-xl hover:bg-[#F1F2EE]/60 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 mb-1">
                        <div className="w-8 h-8 rounded-xl bg-[#EBF6E4]/70 border border-[#C8E5B4]/60 p-1 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200 text-[#3F7A1F]">
                          <Layers className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-bold text-[#171916] group-hover:text-[#276A3C] transition-colors">
                          {isEn ? 'Website Redesign & Migration' : 'Refonte de Site Web Sécurisée'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#525650] leading-snug pl-10">
                        {isEn ? 'Modern stack migration with zero SEO traffic loss guarantee' : 'Modernisation visuelle et technique avec conservation 100% SEO'}
                      </p>
                    </a>

                    <a
                      href={wordpressDevPath}
                      onClick={(e) => handleLinkClick(e, wordpressDevPath)}
                      className="group block p-2 rounded-xl hover:bg-[#F1F2EE]/60 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 mb-1">
                        <div className="w-8 h-8 rounded-xl bg-[#EBF6E4]/70 border border-[#C8E5B4]/60 p-1 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200 text-[#3F7A1F]">
                          <Layout className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-bold text-[#171916] group-hover:text-[#276A3C] transition-colors">
                          {isEn ? 'Custom WordPress Development' : 'Développement WordPress'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#525650] leading-snug pl-10">
                        {isEn ? 'Zero bloat WordPress with bespoke Gutenberg themes & ACF' : 'Thèmes Gutenberg et ACF sur mesure, zéro extension superflue'}
                      </p>
                    </a>

                    <a
                      href={maintenancePath}
                      onClick={(e) => handleLinkClick(e, maintenancePath)}
                      className="group block p-2 rounded-xl hover:bg-[#F1F2EE]/60 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 mb-1">
                        <div className="w-8 h-8 rounded-xl bg-[#EBF6E4]/70 border border-[#C8E5B4]/60 p-1 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200 text-[#3F7A1F]">
                          <Gauge className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-bold text-[#171916] group-hover:text-[#276A3C] transition-colors">
                          {isEn ? 'Maintenance & Speed 90+' : 'Maintenance & Vitesse Web'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#525650] leading-snug pl-10">
                        {isEn ? '24/7 SLA monitoring, sub-second load times and Lighthouse 90+' : 'Surveillance continue 24/7 et garantie de score Lighthouse 90+'}
                      </p>
                    </a>
                  </div>
                </div>

                {/* Column 3: Cadrage & Tarification */}
                <div>
                  <span className="text-[11px] font-mono font-semibold uppercase text-[#525650] block mb-3">
                    {isEn ? 'Scoping & Pricing' : 'Cadrage & Tarification'}
                  </span>
                  <div className="space-y-3">
                    {/* Actionable Pricing Link Card */}
                    <a
                      href={pricingPath + '#web'}
                      onClick={(e) => handleLinkClick(e, pricingPath + '#web')}
                      className="group block p-3.5 rounded-2xl bg-[#FAFAF8] border border-[#E8EAE5] hover:border-[#7DB950]/50 hover:bg-[#EBF6E4]/30 transition-all duration-200 shadow-sm"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-[#92CC64] animate-pulse"></span>
                          <span className="text-xs font-bold text-[#171916] group-hover:text-[#276A3C] transition-colors">
                            {isEn ? 'Transparent Pricing & Estimator' : 'Grille Tarifaire & Forfaits'}
                          </span>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-[#3F7A1F] group-hover:translate-x-0.5 transition-transform" />
                      </div>
                      <p className="text-[11px] text-[#525650] leading-relaxed mb-2">
                        {isEn
                          ? 'Explore transparent fixed-price tiers and interactive simulator for web projects.'
                          : 'Consultez nos forfaits transparents et simulez votre devis en ligne sans engagement.'}
                      </p>
                      <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-[#EBF6E4] text-[#276A3C]">
                        {isEn ? 'MAD / EUR / USD / AED' : 'MAD / EUR / USD / AED'}
                      </span>
                    </a>

                    {/* Direct Consultation / Technical Scoping Card */}
                    <div className="p-3.5 rounded-2xl bg-[#FAFAF8] border border-[#E8EAE5]">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#92CC64]"></span>
                        <span className="text-xs font-bold text-[#171916]">
                          {isEn ? 'Technical Feasibility Review' : 'Cadrage Technique Sous 24h'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#525650] leading-relaxed">
                        {isEn
                          ? 'Direct discussion with senior engineering lead. Written scope and delivery roadmap.'
                          : 'Échange direct sans intermédiaire. Estimation du périmètre et feuille de route détaillée.'}
                      </p>
                    </div>

                    {/* Quick Inquire Button for Web */}
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenDropdown(null);
                          onOpenContact();
                        }}
                        className="w-full py-2.5 px-3 bg-[#EBF6E4] hover:bg-[#92CC64] text-[#171916] rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow"
                      >
                        <span>{isEn ? 'Request a Development Quote' : 'Demander un devis Développement'}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#171916]" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Discovery Bar */}
              <div className="mt-5 pt-3.5 border-t border-[#E8EAE5] flex items-center justify-between text-xs text-[#525650]">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-[#73786F]">
                    {isEn ? 'Also explore:' : 'Découvrir également :'}
                  </span>
                  <a
                    href={mobileAppsPath}
                    onClick={(e) => handleLinkClick(e, mobileAppsPath)}
                    className="font-semibold text-[#171916] hover:text-[#3F7A1F] transition-colors"
                  >
                    {isEn ? 'Mobile Apps (iOS & Android)' : 'Applications Mobiles'}
                  </a>
                  <span className="text-[#C8E5B4]">·</span>
                  <a
                    href={uxUiDesignPath}
                    onClick={(e) => handleLinkClick(e, uxUiDesignPath)}
                    className="font-semibold text-[#171916] hover:text-[#3F7A1F] transition-colors"
                  >
                    {isEn ? 'UX/UI Product Design' : 'Conception UX/UI'}
                  </a>
                </div>
                <a
                  href={webDevPath}
                  onClick={(e) => handleLinkClick(e, webDevPath)}
                  className="font-bold text-[#171916] hover:text-[#3F7A1F] transition-colors flex items-center gap-1"
                >
                  <span>{isEn ? 'Explore web development hub' : 'Explorer le hub création de site web'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Accessible Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <nav id="mobile-menu" aria-label={isEn ? 'Mobile navigation' : 'Navigation mobile'} className="fixed inset-0 z-40 bg-[#FAFAF8] pt-20 px-4 sm:px-6 pb-8 flex flex-col justify-between lg:hidden overflow-y-auto animate-in fade-in duration-200">
          <div className="flex flex-col gap-2 pt-4">
            {/* Mobile Accordion: Services SEO */}
            <div className="border-b border-[#E8EAE5] py-2">
              <button
                type="button"
                onClick={() => setMobileAccordion(mobileAccordion === 'seo' ? null : 'seo')}
                className="flex items-center justify-between w-full min-h-[44px] py-2 text-lg font-bold text-[#171916] cursor-pointer"
              >
                <span>{isEn ? 'Services SEO' : 'Services SEO'}</span>
                <ChevronDown
                  className={`w-5 h-5 transition-transform duration-200 ${
                    mobileAccordion === 'seo' ? 'rotate-180 text-[#3F7A1F]' : 'text-[#525650]'
                  }`}
                />
              </button>
              {mobileAccordion === 'seo' && (
                <div className="pl-1 pr-2 py-2 space-y-2 text-sm animate-in fade-in duration-150">
                  <a
                    href={seoPath}
                    onClick={(e) => handleLinkClick(e, seoPath)}
                    className="flex items-center gap-2.5 font-bold text-[#276A3C] py-1.5"
                  >
                    <img
                      src="/pages_componente/icon-shield-check.webp"
                      alt="" aria-hidden="true"
                      width={20}
                      height={20}
                      className="w-5 h-5 object-contain"
                    />
                    <span>{isEn ? 'Strategic SEO Mother Hub' : 'Hub Stratégie SEO Maroc'}</span>
                  </a>
                  <a
                    href={seoMoroccoPath}
                    onClick={(e) => handleLinkClick(e, seoMoroccoPath)}
                    className="flex items-center gap-2.5 text-[#525650] hover:text-[#171916] py-1 font-semibold"
                  >
                    <img
                      src="/pages_componente/icon-map-pin.webp"
                      alt="" aria-hidden="true"
                      width={18}
                      height={18}
                      className="w-4.5 h-4.5 object-contain"
                    />
                    <span>{isEn ? 'SEO Services in Morocco' : 'Référencement au Maroc'}</span>
                  </a>
                  <a
                    href={seoAuditPath}
                    onClick={(e) => handleLinkClick(e, seoAuditPath)}
                    className="flex items-center gap-2.5 text-[#525650] hover:text-[#171916] py-1"
                  >
                    <img
                      src="/pages_componente/icon-magnifying-glass.webp"
                      alt="" aria-hidden="true"
                      width={18}
                      height={18}
                      className="w-4.5 h-4.5 object-contain"
                    />
                    <span>{isEn ? 'Comprehensive SEO Audit' : 'Audit SEO Complet'}</span>
                  </a>
                  <a
                    href={technicalSeoPath}
                    onClick={(e) => handleLinkClick(e, technicalSeoPath)}
                    className="flex items-center gap-2.5 text-[#525650] hover:text-[#171916] py-1"
                  >
                    <img
                      src="/pages_componente/icon-speedometer-gauge.webp"
                      alt="" aria-hidden="true"
                      width={18}
                      height={18}
                      className="w-4.5 h-4.5 object-contain"
                    />
                    <span>{isEn ? 'Technical SEO & Performance' : 'SEO Technique & Vitesse'}</span>
                  </a>
                  <a
                    href={keywordResearchPath}
                    onClick={(e) => handleLinkClick(e, keywordResearchPath)}
                    className="flex items-center gap-2.5 text-[#525650] hover:text-[#171916] py-1"
                  >
                    <img
                      src="/pages_componente/icon-document-edit.webp"
                      alt="" aria-hidden="true"
                      width={18}
                      height={18}
                      className="w-4.5 h-4.5 object-contain"
                    />
                    <span>{isEn ? 'Keyword Intent & Content' : 'Mots Clés & Contenu'}</span>
                  </a>
                  <a
                    href={localSeoPath}
                    onClick={(e) => handleLinkClick(e, localSeoPath)}
                    className="flex items-center gap-2.5 text-[#525650] hover:text-[#171916] py-1"
                  >
                    <img
                      src="/pages_componente/icon-map-pin.webp"
                      alt="" aria-hidden="true"
                      width={18}
                      height={18}
                      className="w-4.5 h-4.5 object-contain"
                    />
                    <span>{isEn ? 'Local SEO & Google Maps' : 'SEO Local & Google Maps'}</span>
                  </a>
                  <a
                    href={ecommerceSeoPath}
                    onClick={(e) => handleLinkClick(e, ecommerceSeoPath)}
                    className="flex items-center gap-2.5 text-[#525650] hover:text-[#171916] py-1"
                  >
                    <img
                      src="/pages_componente/icon-shopping-cart.webp"
                      alt="" aria-hidden="true"
                      width={18}
                      height={18}
                      className="w-4.5 h-4.5 object-contain"
                    />
                    <span>{isEn ? 'E-Commerce SEO' : 'SEO E-commerce'}</span>
                  </a>
                  <a
                    href={geoAiPath}
                    onClick={(e) => handleLinkClick(e, geoAiPath)}
                    className="flex items-center gap-2.5 text-[#525650] hover:text-[#171916] py-1"
                  >
                    <img
                      src="/pages_componente/icon-ai-growth.webp"
                      alt="" aria-hidden="true"
                      width={18}
                      height={18}
                      className="w-4.5 h-4.5 object-contain"
                    />
                    <span>{isEn ? 'GEO & AI Search Engine Citations' : 'GEO & Référencement IA'}</span>
                  </a>
                  <a
                    href={internationalSeoPath}
                    onClick={(e) => handleLinkClick(e, internationalSeoPath)}
                    className="flex items-center gap-2.5 text-[#525650] hover:text-[#171916] py-1"
                  >
                    <img
                      src="/pages_componente/icon-map-pin.webp"
                      alt="" aria-hidden="true"
                      width={18}
                      height={18}
                      className="w-4.5 h-4.5 object-contain"
                    />
                    <span>{isEn ? 'International & Multilingual SEO' : 'SEO International & Multilingue'}</span>
                  </a>
                </div>
              )}
            </div>

            {/* Mobile Accordion: Développement Web */}
            <div className="border-b border-[#E8EAE5] py-2">
              <button
                type="button"
                onClick={() => setMobileAccordion(mobileAccordion === 'web' ? null : 'web')}
                className="flex items-center justify-between w-full min-h-[44px] py-2 text-lg font-bold text-[#171916] cursor-pointer"
              >
                <span>{isEn ? 'Développement Web' : 'Développement Web'}</span>
                <ChevronDown
                  className={`w-5 h-5 transition-transform duration-200 ${
                    mobileAccordion === 'web' ? 'rotate-180 text-[#3F7A1F]' : 'text-[#525650]'
                  }`}
                />
              </button>
              {mobileAccordion === 'web' && (
                <div className="pl-3 pr-2 py-2 space-y-2 text-sm animate-in fade-in duration-150">
                  <a
                    href={webDevPath}
                    onClick={(e) => handleLinkClick(e, webDevPath)}
                    className="block text-[#171916] font-semibold hover:text-[#3F7A1F] py-1"
                  >
                    {isEn ? 'Web Development Hub' : 'Hub Création de Site Web'}
                  </a>
                  <a
                    href={customDevPath}
                    onClick={(e) => handleLinkClick(e, customDevPath)}
                    className="block text-[#525650] hover:text-[#171916] py-1"
                  >
                    {isEn ? 'Custom Web Development' : 'Développement Sur Mesure'}
                  </a>
                  <a
                    href={ecommerceDevPath}
                    onClick={(e) => handleLinkClick(e, ecommerceDevPath)}
                    className="block text-[#525650] hover:text-[#171916] py-1"
                  >
                    {isEn ? 'E-Commerce Online Stores' : 'Boutiques E-Commerce'}
                  </a>
                  <a
                    href={webAppsPath}
                    onClick={(e) => handleLinkClick(e, webAppsPath)}
                    className="block text-[#525650] hover:text-[#171916] py-1"
                  >
                    {isEn ? 'React Web Applications' : 'Applications Web React'}
                  </a>
                  <a
                    href={websiteRedesignPath}
                    onClick={(e) => handleLinkClick(e, websiteRedesignPath)}
                    className="block text-[#525650] hover:text-[#171916] py-1"
                  >
                    {isEn ? 'Safe Website Redesign' : 'Refonte de Site Web Sécurisée'}
                  </a>
                  <a
                    href={wordpressDevPath}
                    onClick={(e) => handleLinkClick(e, wordpressDevPath)}
                    className="block text-[#525650] hover:text-[#171916] py-1"
                  >
                    {isEn ? 'Custom WordPress Development' : 'Développement WordPress'}
                  </a>
                  <a
                    href={maintenancePath}
                    onClick={(e) => handleLinkClick(e, maintenancePath)}
                    className="block text-[#525650] hover:text-[#171916] py-1"
                  >
                    {isEn ? 'Website Maintenance & Speed' : 'Maintenance & Vitesse Web'}
                  </a>
                  <a
                    href={pricingPath + '#web'}
                    onClick={(e) => handleLinkClick(e, pricingPath + '#web')}
                    className="block text-[#276A3C] font-semibold hover:text-[#3F7A1F] py-1 pt-1.5 border-t border-[#E8EAE5]"
                  >
                    {isEn ? 'Pricing & Cost Estimator' : 'Tarifs & Simulateur Web'}
                  </a>
                </div>
              )}
            </div>

            {/* Direct Links */}
            <a
              href={pricingPath}
              onClick={(e) => handleLinkClick(e, pricingPath)}
              className="text-lg font-bold text-[#171916] hover:text-[#3F7A1F] transition-colors py-3 border-b border-[#E8EAE5]"
            >
              {isEn ? 'Pricing & Packages' : 'Tarifs & Forfaits'}
            </a>

            <a
              href={homePath + '#results'}
              onClick={(e) => handleLinkClick(e, homePath + '#results')}
              className="text-lg font-bold text-[#171916] hover:text-[#3F7A1F] transition-colors py-3 border-b border-[#E8EAE5]"
            >
              {t.results}
            </a>

            <a
              href={blogPath}
              onClick={(e) => handleLinkClick(e, blogPath)}
              className="text-lg font-bold text-[#171916] hover:text-[#3F7A1F] transition-colors py-3 border-b border-[#E8EAE5] flex items-center justify-between"
            >
              <span>{isEn ? 'Blog & Technical Articles' : 'Blog & Analyses Stratégiques'}</span>
            </a>
          </div>

          {/* Bottom Actions */}
          <div className="flex flex-col gap-4 pt-6 border-t border-[#E8EAE5] mt-6">
            <div className="flex items-center justify-between text-xs text-[#525650]">
              <span>Choisir la langue / Select language :</span>
              <div className="flex items-center gap-1">
                <a
                  href={langHrefs.fr}
                  hrefLang="fr"
                  lang="fr"
                  onClick={(e) => {
                    e.preventDefault();
                    onToggleLang('fr');
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                    lang === 'fr' ? 'bg-[#171916] text-white' : 'bg-[#F1F2EE] text-[#171916]'
                  }`}
                >
                  Français
                </a>
                <a
                  href={langHrefs.en}
                  hrefLang="en"
                  lang="en"
                  onClick={(e) => {
                    e.preventDefault();
                    onToggleLang('en');
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                    lang === 'en' ? 'bg-[#171916] text-white' : 'bg-[#F1F2EE] text-[#171916]'
                  }`}
                >
                  English
                </a>
              </div>
            </div>

            <Button
              variant="primary"
              size="md"
              fullWidth
              withGlow={true}
              icon={<ArrowRight className="w-4 h-4 text-[#171916]" />}
              iconPosition="right"
              onClick={() => {
                setMobileMenuOpen(false);
                if (onNavigate) {
                  onNavigate(bookingPath);
                } else {
                  window.location.href = bookingPath;
                }
              }}
            >
              {t.ctaButton}
            </Button>
          </div>
        </nav>
      )}
    </>
  );
};
