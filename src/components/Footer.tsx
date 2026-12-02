/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowUp, Mail, MapPin, ArrowRight } from 'lucide-react';
import { Language, LocaleContent } from '../data/portfolioData';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  lang: Language;
  onToggleLang: (newLang: Language) => void;
  /** URL of this page in each language (crawlable switcher links). */
  langHrefs: Record<Language, string>;
  t: LocaleContent['footer'];
  nav: LocaleContent['nav'];
  onNavigate?: (path: string) => void;
  onOpenAuditModal?: () => void;
  onOpenCookiePreferences?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  lang,
  onToggleLang,
  langHrefs,
  t,
  nav,
  onNavigate,
  onOpenAuditModal,
  onOpenCookiePreferences,
}) => {
  const isEn = lang === 'en';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (onNavigate && (href.startsWith('/') || href.startsWith('#'))) {
      if (href.startsWith('#')) {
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
  const seoMoroccoPath = isEn ? '/en/seo/seo-morocco/' : '/seo/seo-maroc/';
  const localSeoPath = isEn ? '/en/seo/local-seo/' : '/seo/referencement-local/';
  const technicalSeoPath = isEn ? '/en/seo/technical-seo/' : '/seo/referencement-technique/';
  const seoAuditPath = isEn ? '/en/seo/seo-audit/' : '/seo/audit-seo/';
  const ecommerceSeoPath = isEn ? '/en/seo/ecommerce-seo/' : '/seo/seo-ecommerce/';
  const geoAiPath = isEn ? '/en/seo/geo-ai-search/' : '/seo/geo-recherche-ia/';
  const keywordResearchPath = isEn ? '/en/seo/keyword-research-content/' : '/seo/recherche-mots-cles-contenu/';
  const internationalSeoPath = isEn ? '/en/seo/international-seo/' : '/seo/seo-international/';
  const consultingPricingPath = isEn ? '/en/seo/consulting-pricing/' : '/seo/tarifs-consultant-seo/';
  const blogPath = isEn ? '/en/blog/' : '/blog/';
  const homePath = isEn ? '/en/' : '/';
  const privacyPath = isEn ? '/en/privacy-policy/' : '/privacy-policy/';
  const cookiePath = isEn ? '/en/cookie-policy/' : '/cookie-policy/';
  const termsPath = isEn ? '/en/terms-and-conditions/' : '/terms-and-conditions/';
  const legalPath = isEn ? '/en/legal-notice/' : '/legal-notice/';
  const accessibilityPath = isEn ? '/en/accessibility/' : '/accessibility/';
  const privacyRequestsPath = isEn ? '/en/privacy-requests/' : '/privacy-requests/';
  const disclaimerPath = isEn ? '/en/disclaimer/' : '/disclaimer/';
  const pricingPath = isEn ? '/en/pricing/' : '/pricing/';
  const bookingPath = isEn ? '/en/book-a-call/' : '/book-a-call/';
  const webDevPath = isEn ? '/en/web-development/' : '/web-development/';
  const customDevPath = isEn ? '/en/web-development/custom-development/' : '/web-development/custom-development/';
  const ecommerceDevPath = isEn ? '/en/web-development/ecommerce/' : '/web-development/ecommerce/';
  const webAppsPath = isEn ? '/en/web-development/web-applications/' : '/web-development/web-applications/';
  const mobileAppsPath = isEn ? '/en/web-development/mobile-apps/' : '/web-development/mobile-apps/';
  const wordpressDevPath = isEn ? '/en/web-development/wordpress/' : '/web-development/wordpress/';
  const uxUiDesignPath = isEn ? '/en/web-development/ux-ui-design/' : '/web-development/ux-ui-design/';
  const maintenancePath = isEn ? '/en/web-development/maintenance-performance/' : '/web-development/maintenance-performance/';
  const websiteRedesignPath = isEn ? '/en/web-development/website-redesign/' : '/web-development/website-redesign/';

  return (
    <footer className="bg-[#171916] text-[#FAFAF8] pt-16 pb-12 border-t border-white/10 selection:bg-[#92CC64] selection:text-[#171916]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Clean 5-Column Navigation Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 pb-12 border-b border-white/10">
          {/* Column 1: Brand Identity & Direct Contact Channels (4 cols on lg) */}
          <div className="lg:col-span-4 flex flex-col justify-between pr-0 lg:pr-6">
            <div>
              <div className="mb-4">
                <BrandLogo size={36} theme="dark" showWordmark={true} />
              </div>
              <p className="text-xs text-[#9CA39B] leading-relaxed mb-6 max-w-sm">
                {isEn
                  ? 'Independent SEO consultant and web developer. Helping ambitious brands turn Google search visibility into a dependable commercial acquisition channel.'
                  : 'Consultant SEO indépendant et développeur web. J’accompagne les entreprises pour transformer leur visibilité sur Google en opportunités d’affaires qualifiées et durables.'}
              </p>

              {/* Direct Contact Channels */}
              <div className="space-y-2.5 text-xs text-[#9CA39B]">
                <div className="flex items-center gap-2.5">
                  <Mail className="w-3.5 h-3.5 text-[#92CC64] shrink-0" />
                  <span
                    dangerouslySetInnerHTML={{
                      __html:
                        '<!--email_off--><a href="mailto:chouraichi116@gmail.com" class="hover:text-white transition-colors font-medium">chouraichi116@gmail.com</a><!--/email_off-->',
                    }}
                  />
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-3.5 h-3.5 flex items-center justify-center text-[#25D366] shrink-0 font-bold text-xs">✆</span>
                  <a
                    href="https://wa.me/212681345765"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors font-medium"
                    title={isEn ? 'Direct WhatsApp line' : 'Ligne WhatsApp directe'}
                  >
                    +212&nbsp;681&nbsp;345&nbsp;765 (WhatsApp)
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-3.5 h-3.5 text-[#92CC64] shrink-0" />
                  <span>Casablanca, Maroc · International (Remote)</span>
                </div>
              </div>
            </div>

            <div className="pt-6 text-xs text-[#9CA39B]/80 font-mono">
              www.yassinechouraichi.com
            </div>
          </div>

          {/* Column 2: Services SEO Money Pages (2 cols on lg) */}
          <div className="lg:col-span-2">
            <p className="text-xs font-mono uppercase tracking-wider text-white font-bold mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#92CC64]" />
              <span>{isEn ? 'SEO Services' : 'Services SEO'}</span>
            </p>
            <ul className="space-y-2.5 text-xs text-[#9CA39B]">
              <li>
                <a
                  href={seoPath}
                  onClick={(e) => handleLinkClick(e, seoPath)}
                  className="hover:text-white transition-colors font-semibold text-[#92CC64] flex items-center gap-1"
                >
                  <span>{isEn ? 'SEO Strategy Hub' : 'Hub Stratégie SEO'}</span>
                  <ArrowRight className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a
                  href={seoMoroccoPath}
                  onClick={(e) => handleLinkClick(e, seoMoroccoPath)}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'SEO Services in Morocco' : 'Référencement au Maroc'}
                </a>
              </li>
              <li>
                <a
                  href={seoAuditPath}
                  onClick={(e) => handleLinkClick(e, seoAuditPath)}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'Comprehensive SEO Audit' : 'Audit SEO au Maroc'}
                </a>
              </li>
              <li>
                <a
                  href={technicalSeoPath}
                  onClick={(e) => handleLinkClick(e, technicalSeoPath)}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'Technical SEO & Speed' : 'SEO Technique & Vitesse'}
                </a>
              </li>
              <li>
                <a
                  href={localSeoPath}
                  onClick={(e) => handleLinkClick(e, localSeoPath)}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'Local SEO & Maps' : 'SEO Local & Google Maps'}
                </a>
              </li>
              <li>
                <a
                  href={ecommerceSeoPath}
                  onClick={(e) => handleLinkClick(e, ecommerceSeoPath)}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'E-commerce SEO Growth' : 'SEO E-commerce'}
                </a>
              </li>
              <li>
                <a
                  href={geoAiPath}
                  onClick={(e) => handleLinkClick(e, geoAiPath)}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'GEO & AI Search Citations' : 'GEO & Référencement IA'}
                </a>
              </li>
              <li>
                <a
                  href={keywordResearchPath}
                  onClick={(e) => handleLinkClick(e, keywordResearchPath)}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'Keyword Intent Architecture' : 'Recherche de Mots Clés'}
                </a>
              </li>
              <li>
                <a
                  href={internationalSeoPath}
                  onClick={(e) => handleLinkClick(e, internationalSeoPath)}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'International & Multilingual SEO' : 'SEO International & Multilingue'}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Web Development Money Pages (2 cols on lg) */}
          <div className="lg:col-span-2">
            <p className="text-xs font-mono uppercase tracking-wider text-white font-bold mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#92CC64]" />
              <span>{isEn ? 'Web Development' : 'Développement Web'}</span>
            </p>
            <ul className="space-y-2.5 text-xs text-[#9CA39B]">
              <li>
                <a
                  href={webDevPath}
                  onClick={(e) => handleLinkClick(e, webDevPath)}
                  className="hover:text-white transition-colors font-semibold text-[#92CC64] flex items-center gap-1"
                >
                  <span>{isEn ? 'Web Development Hub' : 'Hub Création de Site Web'}</span>
                  <ArrowRight className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a
                  href={customDevPath}
                  onClick={(e) => handleLinkClick(e, customDevPath)}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'Custom Web Development' : 'Développement Sur Mesure'}
                </a>
              </li>
              <li>
                <a
                  href={ecommerceDevPath}
                  onClick={(e) => handleLinkClick(e, ecommerceDevPath)}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'E-Commerce Online Stores' : 'Création E-Commerce Maroc'}
                </a>
              </li>
              <li>
                <a
                  href={webAppsPath}
                  onClick={(e) => handleLinkClick(e, webAppsPath)}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'React Web Apps & SaaS' : 'Applications Web React'}
                </a>
              </li>
              <li>
                <a
                  href={mobileAppsPath}
                  onClick={(e) => handleLinkClick(e, mobileAppsPath)}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'Mobile App Development' : 'Applications Mobiles iOS & Android'}
                </a>
              </li>
              <li>
                <a
                  href={wordpressDevPath}
                  onClick={(e) => handleLinkClick(e, wordpressDevPath)}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'Custom WordPress Development' : 'Développement WordPress'}
                </a>
              </li>
              <li>
                <a
                  href={uxUiDesignPath}
                  onClick={(e) => handleLinkClick(e, uxUiDesignPath)}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'UX/UI Product Design' : 'Conception UX/UI Design'}
                </a>
              </li>
              <li>
                <a
                  href={maintenancePath}
                  onClick={(e) => handleLinkClick(e, maintenancePath)}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'Website Maintenance & Speed' : 'Maintenance & Vitesse Web'}
                </a>
              </li>
              <li>
                <a
                  href={websiteRedesignPath}
                  onClick={(e) => handleLinkClick(e, websiteRedesignPath)}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'Safe Website Redesign' : 'Refonte de Site Web Sécurisée'}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Methodology & Proof (2 cols on lg) */}
          <div className="lg:col-span-2">
            <p className="text-xs font-mono uppercase tracking-wider text-white font-bold mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#92CC64]" />
              <span>{isEn ? 'Process & Pricing' : 'Méthode & Tarifs'}</span>
            </p>
            <ul className="space-y-2.5 text-xs text-[#9CA39B]">
              <li>
                <a
                  href={homePath + '#process'}
                  onClick={(e) => handleLinkClick(e, homePath + '#process')}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? '4-Phase Methodology' : 'Méthode en Quatre Phases'}
                </a>
              </li>
              <li>
                <a
                  href={homePath + '#results'}
                  onClick={(e) => handleLinkClick(e, homePath + '#results')}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'Verified Case Studies' : 'Études de Cas & Résultats'}
                </a>
              </li>
              <li>
                <a
                  href={blogPath}
                  onClick={(e) => handleLinkClick(e, blogPath)}
                  className="hover:text-white transition-colors block font-semibold text-[#92CC64]"
                >
                  {isEn ? 'SEO & Web Blog' : 'Blog & Articles SEO'}
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/212681345765"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#92CC64] transition-colors text-left text-xs text-[#9CA39B] flex items-center gap-1.5 cursor-pointer"
                  title={isEn ? 'Direct WhatsApp Contact (+212 681 345 765)' : 'Contact direct WhatsApp (06 81 34 57 65)'}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#25D366]" />
                  <span>{isEn ? 'WhatsApp: +212 681 345 765' : 'WhatsApp : 06 81 34 57 65'}</span>
                </a>
              </li>
              <li>
                <a
                  href={pricingPath}
                  onClick={(e) => handleLinkClick(e, pricingPath)}
                  className="hover:text-white transition-colors block text-[#92CC64] font-semibold"
                >
                  {isEn ? 'All Pricing & Packages' : 'Grille Tarifaire Complète'}
                </a>
              </li>
              <li>
                <a
                  href={consultingPricingPath}
                  onClick={(e) => handleLinkClick(e, consultingPricingPath)}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'SEO Consultant Rates' : 'Tarifs Consultant SEO'}
                </a>
              </li>
              <li>
                <a
                  href={pricingPath + '#web'}
                  onClick={(e) => handleLinkClick(e, pricingPath + '#web')}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'Web Development Estimator' : 'Simulateur de Devis Web'}
                </a>
              </li>
              <li>
                <a
                  href={bookingPath}
                  onClick={(e) => handleLinkClick(e, bookingPath)}
                  className="hover:text-white transition-colors block text-[#92CC64] font-semibold"
                >
                  {isEn ? 'Book Free 30-Min Call' : 'Réserver un Appel (30 min)'}
                </a>
              </li>
              <li>
                <a
                  href={homePath + '#about'}
                  onClick={(e) => handleLinkClick(e, homePath + '#about')}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'About Yassine Chouraichi' : 'À Propos de Yassine'}
                </a>
              </li>
              <li>
                <a
                  href={homePath + '#contact'}
                  onClick={(e) => handleLinkClick(e, homePath + '#contact')}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'Direct Consultation Request' : 'Demande d’accompagnement'}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 5: Compliance & Legal (2 cols on lg) */}
          <div className="lg:col-span-2">
            <p className="text-xs font-mono uppercase tracking-wider text-white font-bold mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#92CC64]" />
              <span>{isEn ? 'Legal & Privacy' : 'Légal & Conformité'}</span>
            </p>
            <ul className="space-y-2.5 text-xs text-[#9CA39B]">
              <li>
                <a
                  href={privacyPath}
                  onClick={(e) => handleLinkClick(e, privacyPath)}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'Privacy Policy' : 'Politique de Confidentialité'}
                </a>
              </li>
              <li>
                <a
                  href={cookiePath}
                  onClick={(e) => handleLinkClick(e, cookiePath)}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'Cookie Policy' : 'Politique des Cookies'}
                </a>
              </li>
              <li>
                <a
                  href={termsPath}
                  onClick={(e) => handleLinkClick(e, termsPath)}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'Terms & Conditions' : 'Conditions Générales'}
                </a>
              </li>
              <li>
                <a
                  href={legalPath}
                  onClick={(e) => handleLinkClick(e, legalPath)}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'Legal Notice' : 'Mentions Légales'}
                </a>
              </li>
              <li>
                <a
                  href={accessibilityPath}
                  onClick={(e) => handleLinkClick(e, accessibilityPath)}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'Accessibility' : 'Accessibilité (WCAG)'}
                </a>
              </li>
              <li>
                <a
                  href={disclaimerPath}
                  onClick={(e) => handleLinkClick(e, disclaimerPath)}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'Disclaimer' : 'Avertissement Légal'}
                </a>
              </li>
              <li>
                <a
                  href={privacyRequestsPath}
                  onClick={(e) => handleLinkClick(e, privacyRequestsPath)}
                  className="hover:text-white transition-colors block"
                >
                  {isEn ? 'Privacy Rights' : 'Exercice des Droits'}
                </a>
              </li>
              {onOpenCookiePreferences && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenCookiePreferences}
                    className="hover:text-[#92CC64] text-xs text-[#9CA39B] transition-colors text-left font-medium flex items-center gap-1.5 pt-1"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#92CC64]" />
                    <span>{isEn ? 'Cookie Settings' : 'Paramètres des cookies'}</span>
                  </button>
                </li>
              )}
            </ul>

            {/* Language Switcher in Footer Column */}
            <div className="pt-5 mt-4 border-t border-white/10">
              <span className="block text-[11px] text-[#9CA39B] mb-2">
                {isEn ? 'Select language:' : 'Changer de langue :'}
              </span>
              <div className="flex items-center gap-2 text-xs">
                <a
                  href={langHrefs.fr}
                  hrefLang="fr"
                  lang="fr"
                  onClick={(e) => {
                    e.preventDefault();
                    onToggleLang('fr');
                  }}
                  className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                    lang === 'fr'
                      ? 'bg-[#92CC64] text-[#171916] font-bold'
                      : 'bg-white/10 text-white/80 hover:text-white'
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
                  className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                    lang === 'en'
                      ? 'bg-[#92CC64] text-[#171916] font-bold'
                      : 'bg-white/10 text-white/80 hover:text-white'
                  }`}
                >
                  English
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright, Legal Links Strip & Scroll to Top */}
        <div className="pt-8 flex flex-col lg:flex-row items-center justify-between gap-4 text-xs text-[#9CA39B]">
          <div className="flex items-center gap-3 flex-wrap">
            <span>© {new Date().getFullYear()} Yassine CHOURAICHI. {t.copyright}</span>
            <span aria-hidden="true" className="text-white/20">·</span>
            <span className="font-mono text-white/70">www.yassinechouraichi.com</span>
          </div>

          <div className="flex items-center gap-3 flex-wrap text-[11px] text-[#9CA39B]/80">
            <a href={legalPath} onClick={(e) => handleLinkClick(e, legalPath)} className="hover:text-white transition-colors">
              {isEn ? 'Legal Notice' : 'Mentions légales'}
            </a>
            <span aria-hidden="true">·</span>
            <a href={privacyPath} onClick={(e) => handleLinkClick(e, privacyPath)} className="hover:text-white transition-colors">
              {isEn ? 'Privacy' : 'Confidentialité'}
            </a>
            <span aria-hidden="true">·</span>
            <a href={cookiePath} onClick={(e) => handleLinkClick(e, cookiePath)} className="hover:text-white transition-colors">
              Cookies
            </a>
            <span aria-hidden="true">·</span>
            <a href={termsPath} onClick={(e) => handleLinkClick(e, termsPath)} className="hover:text-white transition-colors">
              {isEn ? 'Terms' : 'CGV'}
            </a>
            <span aria-hidden="true">·</span>
            <a href={accessibilityPath} onClick={(e) => handleLinkClick(e, accessibilityPath)} className="hover:text-white transition-colors">
              {isEn ? 'Accessibility' : 'Accessibilité'}
            </a>
            {onOpenCookiePreferences && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenCookiePreferences}
                  className="hover:text-[#92CC64] transition-colors underline cursor-pointer"
                >
                  {isEn ? 'Cookie Settings' : 'Paramètres cookies'}
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="flex items-center gap-1.5 text-xs text-[#9CA39B] hover:text-[#92CC64] transition-colors py-1 cursor-pointer shrink-0"
            aria-label={t.backToTop}
          >
            <span>{t.backToTop}</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
