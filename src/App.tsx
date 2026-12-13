/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { TrustStrip } from './components/TrustStrip';
import { Footer } from './components/Footer';
import { PageLoader } from './components/PageLoader';
// WhatsApp widget (GSAP + Radix Tooltip + icon set) is loaded after the page is idle: it is not
// part of the first render, so it no longer weighs on the main bundle and the hydration work.
const WhatsAppWidget = React.lazy(() =>
  import('./components/whatsapp/WhatsAppWidget').then((m) => ({ default: m.WhatsAppWidget }))
);

import { Language, CONTENT } from './data/portfolioData';

// Code-split below-the-fold sections & subpages to protect Core Web Vitals
const ServicesSection = React.lazy(() =>
  import('./components/ServicesSection').then((m) => ({ default: m.ServicesSection }))
);
const CtaSection = React.lazy(() =>
  import('./components/CtaSection').then((m) => ({ default: m.CtaSection }))
);
const ProblemSection = React.lazy(() =>
  import('./components/ProblemSection').then((m) => ({ default: m.ProblemSection }))
);
const ResultsSection = React.lazy(() =>
  import('./components/ResultsSection').then((m) => ({ default: m.ResultsSection }))
);
const WhyWorkWithMe = React.lazy(() =>
  import('./components/WhyWorkWithMe').then((m) => ({ default: m.WhyWorkWithMe }))
);
const ProcessSection = React.lazy(() =>
  import('./components/ProcessSection').then((m) => ({ default: m.ProcessSection }))
);
const TestimonialsSection = React.lazy(() =>
  import('./components/TestimonialsSection').then((m) => ({ default: m.TestimonialsSection }))
);
const FaqSection = React.lazy(() =>
  import('./components/FaqSection').then((m) => ({ default: m.FaqSection }))
);
const ContactSection = React.lazy(() =>
  import('./components/ContactSection').then((m) => ({ default: m.ContactSection }))
);
const QuickAuditModal = React.lazy(() =>
  import('./components/QuickAuditModal').then((m) => ({ default: m.QuickAuditModal }))
);
const WebDevelopmentPage = React.lazy(() =>
  import('./pages/WebDevelopmentPage').then((m) => ({ default: m.WebDevelopmentPage }))
);
const CustomDevelopmentPage = React.lazy(() =>
  import('./pages/CustomDevelopmentPage').then((m) => ({ default: m.CustomDevelopmentPage }))
);
const EcommerceDevPage = React.lazy(() =>
  import('./pages/EcommerceDevPage').then((m) => ({ default: m.EcommerceDevPage }))
);
const WebApplicationsPage = React.lazy(() =>
  import('./pages/WebApplicationsPage').then((m) => ({ default: m.WebApplicationsPage }))
);
const MobileAppsPage = React.lazy(() =>
  import('./pages/MobileAppsPage').then((m) => ({ default: m.MobileAppsPage }))
);
const WordpressDevPage = React.lazy(() =>
  import('./pages/WordpressDevPage').then((m) => ({ default: m.WordpressDevPage }))
);
const UxUiDesignPage = React.lazy(() =>
  import('./pages/UxUiDesignPage').then((m) => ({ default: m.UxUiDesignPage }))
);
const MaintenancePerformancePage = React.lazy(() =>
  import('./pages/MaintenancePerformancePage').then((m) => ({ default: m.MaintenancePerformancePage }))
);
const WebsiteRedesignPage = React.lazy(() =>
  import('./pages/WebsiteRedesignPage').then((m) => ({ default: m.WebsiteRedesignPage }))
);
const SeoStrategyPage = React.lazy(() =>
  import('./pages/SeoStrategyPage').then((m) => ({ default: m.SeoStrategyPage }))
);
const LocalSeoPage = React.lazy(() =>
  import('./pages/LocalSeoPage').then((m) => ({ default: m.LocalSeoPage }))
);
const TechnicalSeoPage = React.lazy(() =>
  import('./pages/TechnicalSeoPage').then((m) => ({ default: m.TechnicalSeoPage }))
);
const SeoAuditPage = React.lazy(() =>
  import('./pages/SeoAuditPage').then((m) => ({ default: m.SeoAuditPage }))
);
const EcommerceSeoPage = React.lazy(() =>
  import('./pages/EcommerceSeoPage').then((m) => ({ default: m.EcommerceSeoPage }))
);
const InternationalSeoPage = React.lazy(() =>
  import('./pages/InternationalSeoPage').then((m) => ({ default: m.InternationalSeoPage }))
);
const KeywordResearchPage = React.lazy(() =>
  import('./pages/KeywordResearchPage').then((m) => ({ default: m.KeywordResearchPage }))
);
const GeoAiSearchPage = React.lazy(() =>
  import('./pages/GeoAiSearchPage').then((m) => ({ default: m.GeoAiSearchPage }))
);
const SeoMoroccoPage = React.lazy(() =>
  import('./pages/SeoMoroccoPage').then((m) => ({ default: m.SeoMoroccoPage }))
);
const ConsultingPricingPage = React.lazy(() =>
  import('./pages/ConsultingPricingPage').then((m) => ({ default: m.ConsultingPricingPage }))
);
const PricingPage = React.lazy(() =>
  import('./pages/PricingPage').then((m) => ({ default: m.PricingPage }))
);
const BookCallPage = React.lazy(() =>
  import('./pages/BookCallPage').then((m) => ({ default: m.BookCallPage }))
);
const NotFoundPage = React.lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

// Lazy-loaded Compliance and Legal Pages
const PrivacyPolicyPage = React.lazy(() =>
  import('./pages/legal/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const CookiePolicyPage = React.lazy(() =>
  import('./pages/legal/CookiePolicyPage').then((m) => ({ default: m.CookiePolicyPage }))
);
const TermsPage = React.lazy(() =>
  import('./pages/legal/TermsPage').then((m) => ({ default: m.TermsPage }))
);
const LegalNoticePage = React.lazy(() =>
  import('./pages/legal/LegalNoticePage').then((m) => ({ default: m.LegalNoticePage }))
);
const AccessibilityPage = React.lazy(() =>
  import('./pages/legal/AccessibilityPage').then((m) => ({ default: m.AccessibilityPage }))
);
const PrivacyRequestsPage = React.lazy(() =>
  import('./pages/legal/PrivacyRequestsPage').then((m) => ({ default: m.PrivacyRequestsPage }))
);
const DisclaimerPage = React.lazy(() =>
  import('./pages/legal/DisclaimerPage').then((m) => ({ default: m.DisclaimerPage }))
);
const AdminDashboardPage = React.lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const SignInvoicePage = React.lazy(() =>
  import('./pages/SignInvoicePage').then((m) => ({ default: m.SignInvoicePage }))
);
const BlogHubPage = React.lazy(() =>
  import('./pages/BlogHubPage').then((m) => ({ default: m.BlogHubPage }))
);
const BlogArticlePage = React.lazy(() =>
  import('./pages/BlogArticlePage').then((m) => ({ default: m.BlogArticlePage }))
);

import { CookieConsentBanner } from './components/compliance/CookieConsentBanner';
const CookiePreferencesModal = React.lazy(() =>
  import('./components/compliance/CookiePreferencesModal').then((m) => ({ default: m.CookiePreferencesModal }))
);
import { initGoogleConsentModeDefaults } from './services/consentManager';

// Run default consent mode before scripts load
if (typeof window !== 'undefined') {
  initGoogleConsentModeDefaults();
}

import { RouteType, RouteInfo, parseRoute, getTargetLangUrl } from './router/routeParser';
import { updateClientMeta } from './router/routeMeta';
import { initVisitorSession, recordPageView } from './utils/visitorTracker';
import { initAnalytics, trackPageView } from './analytics/analytics';
import { installAutoCapture } from './analytics/autoCapture';
import { pageTypeFor } from './analytics/pageTypes';

export default function App() {
  const [routeInfo, setRouteInfo] = useState<RouteInfo>(parseRoute);
  const [preselectedService, setPreselectedService] = useState<string>('');
  const [isAuditModalOpen, setIsAuditModalOpen] = useState<boolean>(false);
  const [isCookiePreferencesOpen, setIsCookiePreferencesOpen] = useState<boolean>(false);
  // false on the server and on the first client render (no hydration mismatch), true once idle.
  const [showDeferredWidgets, setShowDeferredWidgets] = useState<boolean>(false);

  const lang = routeInfo.lang;
  const currentRoute = routeInfo.route;
  const currentSlug = routeInfo.slug;
  const isStandalonePortal = currentRoute === 'admin-dashboard' || currentRoute === 'sign-invoice';

  // Initialize visitor attribution session on initial mount
  useEffect(() => {
    // Mounted on the first interaction, or ~4 s after load when idle: the widget (GSAP + Radix) is
    // never needed for the first render, and loading it early competed with hydration on mobile.
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const events = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const show = () => {
      setShowDeferredWidgets(true);
      events.forEach((e) => window.removeEventListener(e, show));
      if (timer) clearTimeout(timer);
    };
    events.forEach((e) => window.addEventListener(e, show, { passive: true, once: true }));
    const start = () => {
      timer = setTimeout(() => {
        if (w.requestIdleCallback) w.requestIdleCallback(show, { timeout: 2000 });
        else show();
      }, 4000);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      events.forEach((e) => window.removeEventListener(e, show));
      window.removeEventListener('load', start);
      if (timer) clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    initVisitorSession();
    // Consent-gated: nothing is tracked or recorded until the visitor accepts analytics cookies.
    initAnalytics({ autoCapture: installAutoCapture });
  }, []);

  // Sync browser back/forward buttons (popstate)
  useEffect(() => {
    const onPopState = () => {
      setRouteInfo(parseRoute());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Sync document language, title, and canonical/hreflang context
  useEffect(() => {
    updateClientMeta(currentRoute, lang);
    recordPageView(window.location.pathname);
    import('./data/schemas/routeSchemas').then((m) => {
      m.updateJsonLd(currentRoute, lang);
    });
  }, [lang, currentRoute]);

  // One page_view per displayed URL (slug included: article → article navigation counts).
  useEffect(() => {
    if (isStandalonePortal) return;
    trackPageView({
      path: window.location.pathname,
      pageType: pageTypeFor(currentRoute),
      language: lang,
      title: document.title,
      canonical: document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href
    });
  }, [lang, currentRoute, currentSlug]);

  const navigateTo = (targetPath: string) => {
    if (typeof window === 'undefined') return;

    if (targetPath.includes('#')) {
      const [pathPart, hashPart] = targetPath.split('#');
      const destPath = pathPart || window.location.pathname;

      if (window.location.pathname !== destPath) {
        window.history.pushState(null, '', targetPath);
        setRouteInfo(parseRoute());
      } else {
        window.history.pushState(null, '', targetPath);
      }

      // Smooth scroll to target anchor
      setTimeout(() => {
        const el = document.getElementById(hashPart);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 50);
      return;
    }

    window.history.pushState(null, '', targetPath);
    setRouteInfo(parseRoute());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleLang = (newLang: Language) => {
    if (newLang === lang) return;
    const target = getTargetLangUrl(currentRoute, newLang);
    window.history.pushState(null, '', target);
    setRouteInfo(parseRoute());
  };

  const t = CONTENT[lang];

  const scrollToContact = (service?: string) => {
    if (service) {
      setPreselectedService(service);
    }

    if (currentRoute !== 'home') {
      navigateTo((lang === 'en' ? '/en/' : '/') + '#contact');
      return;
    }

    const contactElem = document.getElementById('contact');
    if (contactElem) {
      contactElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToResults = () => {
    if (currentRoute !== 'home') {
      navigateTo((lang === 'en' ? '/en/' : '/') + '#results');
      return;
    }
    const resultsElem = document.getElementById('results');
    if (resultsElem) {
      resultsElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToServices = () => {
    if (currentRoute !== 'home') {
      navigateTo((lang === 'en' ? '/en/' : '/') + '#services');
      return;
    }
    const servicesElem = document.getElementById('services');
    if (servicesElem) {
      servicesElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleAuditInquire = (_domain: string, _notes: string) => {
    scrollToContact();
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#171916] selection:bg-[#92CC64]/40 selection:text-[#171916] flex flex-col font-sans">
      {/* Branded Page Loader with Official YC Logo */}
      <PageLoader minDuration={0} />

      {/* Section 01: Top Navigation Bar with Mega Menus & Language Selector */}
      {!isStandalonePortal && (
        <Navbar
          lang={lang}
          onToggleLang={handleToggleLang}
          langHrefs={{
            fr: getTargetLangUrl(currentRoute, 'fr').split('#')[0],
            en: getTargetLangUrl(currentRoute, 'en').split('#')[0]
          }}
          t={t.nav}
          onOpenContact={() => scrollToContact()}
          onNavigate={navigateTo}
        />
      )}

      {/* Main Content Area based on Client Route with Compact Header Clearance */}
      <main className={isStandalonePortal ? 'flex-1' : 'flex-1 pt-16 sm:pt-20'}>
        {currentRoute === 'web-development' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <WebDevelopmentPage
              lang={lang}
              onNavigate={navigateTo}
              onOpenContact={() => scrollToContact()}
            />
          </React.Suspense>
        ) : currentRoute === 'web-dev-custom' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <CustomDevelopmentPage
              lang={lang}
              onNavigate={navigateTo}
              onOpenContact={() => scrollToContact()}
            />
          </React.Suspense>
        ) : currentRoute === 'web-dev-ecommerce' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <EcommerceDevPage
              lang={lang}
              onNavigate={navigateTo}
              onOpenContact={() => scrollToContact()}
            />
          </React.Suspense>
        ) : currentRoute === 'web-dev-web-applications' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <WebApplicationsPage
              lang={lang}
              onNavigate={navigateTo}
              onOpenContact={() => scrollToContact()}
            />
          </React.Suspense>
        ) : currentRoute === 'web-dev-mobile-apps' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <MobileAppsPage
              lang={lang}
              onNavigate={navigateTo}
              onOpenContact={() => scrollToContact()}
            />
          </React.Suspense>
        ) : currentRoute === 'web-dev-wordpress' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <WordpressDevPage
              lang={lang}
              onNavigate={navigateTo}
              onOpenContact={() => scrollToContact()}
            />
          </React.Suspense>
        ) : currentRoute === 'web-dev-ux-ui-design' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <UxUiDesignPage
              lang={lang}
              onNavigate={navigateTo}
              onOpenContact={() => scrollToContact()}
            />
          </React.Suspense>
        ) : currentRoute === 'web-dev-maintenance-performance' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <MaintenancePerformancePage
              lang={lang}
              onNavigate={navigateTo}
              onOpenContact={() => scrollToContact()}
            />
          </React.Suspense>
        ) : currentRoute === 'web-dev-website-redesign' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <WebsiteRedesignPage
              lang={lang}
              onNavigate={navigateTo}
              onOpenContact={() => scrollToContact()}
            />
          </React.Suspense>
        ) : currentRoute === 'web-dev-pricing' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <PricingPage
              lang={lang}
              onNavigate={navigateTo}
            />
          </React.Suspense>
        ) : currentRoute === 'seo' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <SeoStrategyPage
              lang={lang}
              onNavigate={navigateTo}
              onOpenContact={() => scrollToContact()}
            />
          </React.Suspense>
        ) : currentRoute === 'local-seo' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <LocalSeoPage
              lang={lang}
              onNavigate={navigateTo}
              onOpenContact={() => scrollToContact()}
            />
          </React.Suspense>
        ) : currentRoute === 'technical-seo' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <TechnicalSeoPage
              lang={lang}
              onNavigate={navigateTo}
              onOpenContact={() => scrollToContact()}
            />
          </React.Suspense>
        ) : currentRoute === 'seo-audit' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <SeoAuditPage
              lang={lang}
              onNavigate={navigateTo}
              onOpenContact={() => scrollToContact()}
            />
          </React.Suspense>
        ) : currentRoute === 'ecommerce-seo' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <EcommerceSeoPage
              lang={lang}
              onNavigate={navigateTo}
              onOpenContact={() => scrollToContact()}
            />
          </React.Suspense>
        ) : currentRoute === 'international-seo' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <InternationalSeoPage
              lang={lang}
              onNavigate={navigateTo}
              onOpenContact={() => scrollToContact()}
            />
          </React.Suspense>
        ) : currentRoute === 'keyword-research-content' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <KeywordResearchPage
              lang={lang}
              onNavigate={navigateTo}
              onOpenContact={() => scrollToContact()}
            />
          </React.Suspense>
        ) : currentRoute === 'geo-ai-search' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <GeoAiSearchPage
              lang={lang}
              onNavigate={navigateTo}
              onOpenContact={() => scrollToContact()}
            />
          </React.Suspense>
        ) : currentRoute === 'seo-maroc' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <SeoMoroccoPage
              lang={lang}
              onNavigate={navigateTo}
              onOpenContact={() => scrollToContact()}
            />
          </React.Suspense>
        ) : currentRoute === 'consulting-pricing' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <ConsultingPricingPage
              lang={lang}
              onNavigate={navigateTo}
              onOpenContact={() => scrollToContact()}
            />
          </React.Suspense>
        ) : currentRoute === 'pricing' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <PricingPage
              lang={lang}
              onNavigate={navigateTo}
            />
          </React.Suspense>
        ) : currentRoute === 'book-a-call' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <BookCallPage
              lang={lang}
              onNavigate={navigateTo}
            />
          </React.Suspense>
        ) : currentRoute === 'privacy-policy' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <PrivacyPolicyPage
              lang={lang}
              onOpenCookiePreferences={() => setIsCookiePreferencesOpen(true)}
            />
          </React.Suspense>
        ) : currentRoute === 'cookie-policy' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <CookiePolicyPage
              lang={lang}
              onOpenCookiePreferences={() => setIsCookiePreferencesOpen(true)}
            />
          </React.Suspense>
        ) : currentRoute === 'terms' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <TermsPage
              lang={lang}
              onOpenCookiePreferences={() => setIsCookiePreferencesOpen(true)}
            />
          </React.Suspense>
        ) : currentRoute === 'legal-notice' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <LegalNoticePage
              lang={lang}
              onOpenCookiePreferences={() => setIsCookiePreferencesOpen(true)}
            />
          </React.Suspense>
        ) : currentRoute === 'accessibility' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <AccessibilityPage
              lang={lang}
              onOpenCookiePreferences={() => setIsCookiePreferencesOpen(true)}
            />
          </React.Suspense>
        ) : currentRoute === 'privacy-requests' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <PrivacyRequestsPage
              lang={lang}
              onOpenCookiePreferences={() => setIsCookiePreferencesOpen(true)}
            />
          </React.Suspense>
        ) : currentRoute === 'disclaimer' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <DisclaimerPage
              lang={lang}
              onOpenCookiePreferences={() => setIsCookiePreferencesOpen(true)}
            />
          </React.Suspense>
        ) : currentRoute === 'admin-dashboard' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <AdminDashboardPage onNavigate={navigateTo} />
          </React.Suspense>
        ) : currentRoute === 'sign-invoice' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <SignInvoicePage token={currentSlug || ''} />
          </React.Suspense>
        ) : currentRoute === 'blog' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <BlogHubPage
              lang={lang}
              onNavigate={navigateTo}
            />
          </React.Suspense>
        ) : currentRoute === 'blog-article' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <BlogArticlePage
              slug={currentSlug || ''}
              lang={lang}
              onNavigate={navigateTo}
            />
          </React.Suspense>
        ) : currentRoute === '404' ? (
          <React.Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
            <NotFoundPage
              lang={lang}
              onNavigate={navigateTo}
              isBlogComingSoon={false}
            />
          </React.Suspense>
        ) : (
          /* Homepage: 11 Strategic Sections */
          <>
            {/* Section 1: Hero with SEO Growth Performance Visualizer */}
            <Hero
              lang={lang}
              t={t.hero}
              onOpenContact={() => scrollToContact()}
              onExploreWork={scrollToResults}
            />

            {/* Section 2: Trust Strip */}
            <TrustStrip t={t.trustStrip} lang={lang} />

            {/* Section 3: Client Problems & Thesis Banner */}
            <React.Suspense fallback={null}>
              <ProblemSection
                t={t.problems}
                onOpenContact={() => scrollToContact()}
              />
            </React.Suspense>

            {/* Section 4: Services */}
            <React.Suspense fallback={null}>
              <ServicesSection
                t={t.services}
                onSelectService={(serviceTitle) => scrollToContact(serviceTitle)}
                lang={lang}
                onNavigate={navigateTo}
              />
            </React.Suspense>

            {/* Below-the-fold content wrapped in Suspense with zero layout shift */}
            <React.Suspense fallback={null}>
              {/* Section 5: Results & Case Studies */}
              <ResultsSection t={t.results} />

              {/* Section 6: Why Work With Me */}
              <WhyWorkWithMe t={t.whyWork} lang={lang} />

              {/* Section 7: Process */}
              <ProcessSection t={t.process} />

              {/* Section 8: Testimonials & Partnership Standards */}
              <TestimonialsSection t={t.testimonials} />

              {/* Section 9: FAQ Accordion */}
              <FaqSection t={t.faq} />
            </React.Suspense>

            {/* Section 10: Final CTA (Dark Section) & Lead Capture Contact Form */}
            <React.Suspense fallback={null}>
              <CtaSection
                t={t.cta}
                onOpenContact={() => scrollToContact()}
                onExploreServices={scrollToServices}
              />
            </React.Suspense>

            <React.Suspense fallback={null}>
              <ContactSection
                t={t.contact}
                lang={lang}
                onNavigate={navigateTo}
                preselectedService={preselectedService}
              />
            </React.Suspense>
          </>
        )}
      </main>

      {/* Floating Quick Health Audit Button, Footer & Compliance Modals (Excluded on Admin & Signing Portals) */}
      {!isStandalonePortal && (
        <>
          {/* Floating WhatsApp Contact Widget (Available on all public pages, mounted once idle) */}
          {showDeferredWidgets && (
            <React.Suspense fallback={null}>
              <WhatsAppWidget lang={lang} />
            </React.Suspense>
          )}

          {/* Quick Audit Interactive Modal (Deferred & Lazy Loaded) */}
          {isAuditModalOpen && (
            <React.Suspense fallback={null}>
              <QuickAuditModal
                t={t.auditModal}
                isOpen={isAuditModalOpen}
                onClose={() => setIsAuditModalOpen(false)}
                onInquire={handleAuditInquire}
              />
            </React.Suspense>
          )}

          {/* Section 11: 5-Column Full Architecture Footer */}
          <Footer
            lang={lang}
            onToggleLang={handleToggleLang}
            langHrefs={{
              fr: getTargetLangUrl(currentRoute, 'fr').split('#')[0],
              en: getTargetLangUrl(currentRoute, 'en').split('#')[0]
            }}
            t={t.footer}
            nav={t.nav}
            onNavigate={navigateTo}
            onOpenAuditModal={() => setIsAuditModalOpen(true)}
            onOpenCookiePreferences={() => setIsCookiePreferencesOpen(true)}
          />

          {/* International Compliance: Cookie Consent Banner */}
          <CookieConsentBanner
            onOpenPreferences={() => setIsCookiePreferencesOpen(true)}
            lang={lang}
          />

          {/* International Compliance: Granular Cookie Preference Center Modal */}
          {isCookiePreferencesOpen && (
            <React.Suspense fallback={null}>
              <CookiePreferencesModal
                isOpen={isCookiePreferencesOpen}
                onClose={() => setIsCookiePreferencesOpen(false)}
                lang={lang}
              />
            </React.Suspense>
          )}
        </>
      )}
    </div>
  );
}
