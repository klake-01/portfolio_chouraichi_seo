/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ArrowRight, 
  CheckCircle2, 
  Search, 
  TrendingUp, 
  ShieldCheck, 
  Zap, 
  Code2, 
  BarChart3, 
  ChevronDown,
  Layers,
  MapPin,
  Check,
  Building2,
  AlertCircle,
  FileText,
  Gauge,
  Cpu,
  RefreshCw,
  Server,
  FileCode2,
  Terminal,
  Activity,
  Calculator,
  Sparkles
} from 'lucide-react';
import { Language } from '../data/portfolioData';
import { Button } from '../components/ui/Button';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { TechnicalSeoHeroVisual } from '../components/TechnicalSeoHeroVisual';

interface TechnicalSeoPageProps {
  lang: Language;
  onNavigate: (path: string) => void;
  onOpenContact: () => void;
}

export const TechnicalSeoPage: React.FC<TechnicalSeoPageProps> = ({
  lang,
  onNavigate,
  onOpenContact,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const isEn = lang === 'en';

  // Scroll Reveal triggers for choreographed entrance motion
  const { ref: statsRef } = useScrollReveal<HTMLDivElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: bottlenecksRef } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: deliverablesRef } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: methodologyRef } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: pricingAnchorRef } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: siblingsRef } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: faqRef } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: ctaRef } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const bookingPath = isEn ? '/en/book-a-call/' : '/book-a-call/';
  const pricingPath = isEn ? '/en/pricing/' : '/pricing/';

  const content = {
    h1: isEn 
      ? 'Technical SEO Consultant : Crawl Architecture, JS Rendering & Core Web Vitals'
      : 'SEO Technique au Maroc : Core Web Vitals, Crawl, Indexation & Architecture Web',
    heroSubtitle: isEn
      ? 'Independent technical SEO consultant and full-stack software engineer: server log audits, React/Next.js SSR & prerendering, Core Web Vitals optimization, Schema.org @graph, and production-ready pull requests that unlock Googlebot indexation.'
      : 'Je suis Yassine CHOURAICHI, ingénieur SEO technique et développeur web au Maroc. J’interviens directement dans votre code source pour éliminer les erreurs d’indexation, accélérer vos Core Web Vitals sur mobile 4G, optimiser votre crawl budget et livrer un sprint technique complet en 2 semaines.',
    ctaPrimary: isEn ? 'Request a Technical Audit' : 'Demander un audit technique',
    ctaSecondary: isEn ? 'Explore Our 4-Phase Method' : 'Découvrir notre méthode 4 phases',
    
    // Core KPIs
    stats: [
      { 
        value: '98/100', 
        label: isEn ? 'Average Core Web Vitals Score' : 'Score Moyen Core Web Vitals',
        sub: isEn ? 'Measured across audited client production codebases' : 'Constaté sur les plateformes web optimisées en production',
        badge: isEn ? 'Performance Telemetry' : 'Télémétrie Lighthouse'
      },
      { 
        value: '-68%', 
        label: isEn ? 'Server Response Time (TTFB)' : 'Réduction du Temps de Réponse Serveur',
        sub: isEn ? 'Faster server response for accelerated Googlebot exploration' : 'Diminution mesurée du TTFB favorisant l’exploration de Googlebot',
        badge: isEn ? 'Server Latency' : 'Temps d’Accès Serveur'
      },
      { 
        value: '100%', 
        label: isEn ? 'Priority Indexation Hygiene' : 'Indexation des Pages Prioritaires',
        sub: isEn ? 'Zero crawl waste with clean canonical and sitemap architecture' : 'Élimination totale du gaspillage de crawl et des erreurs 4xx',
        badge: isEn ? 'Index Coverage' : 'Couverture Googlebot'
      },
    ],

    // Bottlenecks
    bottlenecksTag: isEn ? 'TECHNICAL BOTTLENECKS & CRAWL FRICTION' : 'DIAGNOSTIC DES ANOMALIES TECHNIQUES',
    bottlenecksTitle: isEn 
      ? 'Critical Technical Debt That Silently Cripples Your Rankings' 
      : 'Les Freins Techniques Réels qui Bloquent Votre Indexation sur Google',
    bottlenecksDesc: isEn
      ? 'Complex web applications often suffer from hidden architectural flaws. Even exceptional content remains invisible if search engine bots hit technical walls during rendering.'
      : 'Les plateformes web modernes accumulent souvent une dette technique invisible. Même le contenu le plus pertinent reste ignoré si les robots Google rencontrent des blocages d’exploration lors du rendu.',
    bottlenecks: [
      {
        num: '01',
        icon: RefreshCw,
        title: isEn ? 'Crawl Budget Exhaustion & Redirect Chains' : 'Gaspillage du Crawl Budget & Boucles de Redirection',
        desc: isEn
          ? 'Endless redirect loops, faceted search URL proliferation, and orphan pages drain Googlebot exploration quotas before priority money pages are discovered.'
          : 'Des chaînes de redirections superflues, la prolifération d’URLs à facettes et des pages orphelines épuisent le quota de passage de Googlebot avant qu’il n’atteigne vos pages commerciales clés.',
        impact: isEn ? 'Delayed indexation and dropped search positions on high-value offerings' : 'Retard d’indexation critique et perte de visibilité sur vos offres prioritaires'
      },
      {
        num: '02',
        icon: Cpu,
        title: isEn ? 'JavaScript Rendering & Hydration Failures' : 'Rendu JavaScript Défaillant & Contenu Non Indexé',
        desc: isEn
          ? 'Client-side rendered React, Vue, or Angular applications often deliver empty HTML shells to web crawlers, causing complete omission of vital metadata and body copy.'
          : 'Les applications rendues côté client livrent souvent un code HTML vide aux moteurs de recherche, empêchant l’analyse du contenu sémantique et des liens internes essentiels.',
        impact: isEn ? 'Zero keyword rankings due to deferred secondary rendering queues' : 'Invisibilité complète des pages dynamiques dans les résultats de recherche'
      },
      {
        num: '03',
        icon: Gauge,
        title: isEn ? 'Core Web Vitals Latency (LCP, INP, CLS)' : 'Dégradation des Core Web Vitals & Lenteurs Mobiles',
        desc: isEn
          ? 'Bloated third-party scripts, uncompressed media assets, and cumulative layout shifts hurt user experience and fail Google page experience standards.'
          : 'Des scripts tiers non optimisés, des polices non compressées et des décalages d’affichage brutaux pénalisent les Core Web Vitals et dégradent l’expérience sur smartphone.',
        impact: isEn ? 'Algorithmic penalties on mobile search and higher bounce rates' : 'Perte de positions face aux sites concurrents plus véloces et fuite des prospects'
      },
      {
        num: '04',
        icon: FileCode2,
        title: isEn ? 'Canonical Confusion & Missing Structured Data' : 'Erreurs Canoniques & Balisage Schema.org Absent',
        desc: isEn
          ? 'Conflicting rel=canonical directives, improper hreflang parameters, and absent JSON-LD schema leave search algorithms guessing your content hierarchy.'
          : 'Des balises canoniques contradictoires, des paramètres multilingues mal configurés et l’absence de balisage Schema.org désorientent les algorithmes d’indexation.',
        impact: isEn ? 'Severe internal cannibalization and loss of rich search snippets' : 'Cannibalisation interne des URLs et absence de résultats enrichis sur Google'
      }
    ],

    // Deliverables
    deliverablesTag: isEn ? 'ENGINEERING SCOPE & TACTICAL DELIVERABLES' : 'PÉRIMÈTRE D’INTERVENTION TECHNIQUE',
    deliverablesTitle: isEn 
      ? 'Comprehensive Technical SEO Architecture & Implementation' 
      : 'Livrables Opérationnels et Interventions au Code',
    deliverablesSubtitle: isEn
      ? 'Every technical SEO engagement provides concrete code-level modifications, server configuration files, and verified performance improvements.'
      : 'Chaque accompagnement technique se traduit par des interventions concrètes dans votre code source, des optimisations serveur et des gains de performance mesurés.',
    deliverables: [
      {
        num: '01',
        icon: Server,
        title: isEn ? 'Server Log Analysis & Crawl Optimization' : 'Audit des Logs Serveur & Crawl Budget',
        desc: isEn
          ? 'Forensic analysis of web server access logs to uncover exact Googlebot visit frequency, response code distributions, and wasted bot resources.'
          : 'Analyse méthodique des journaux d’accès serveur pour identifier la fréquence de visite réelle de Googlebot, les codes HTTP 4xx/5xx et les gisements d’économie.',
        bullets: isEn
          ? ['Raw server access log parsing', 'Crawl budget allocation blueprint', 'Orphan page re-integration']
          : ['Analyse approfondie des fichiers logs', 'Plan de rationalisation du crawl budget', 'Réintégration des pages orphelines stratégiques']
      },
      {
        num: '02',
        icon: Cpu,
        title: isEn ? 'JavaScript SEO & SSR Architecture' : 'Rendu JavaScript & Optimisation SSR',
        desc: isEn
          ? 'Resolving hydration gaps in React, Next.js, and Vite environments to ensure instant rendering of critical HTML tags for search engine bots.'
          : 'Résolution des freins de rendu dans vos environnements React, Next.js ou Vite afin de garantir la livraison d’un HTML complet dès la première requête.',
        bullets: isEn
          ? ['DOM rendering parity audits', 'Static HTML generation fixes', 'Dynamic rendering safeguards']
          : ['Vérification de la parité DOM et HTML', 'Génération statique et pré-rendu serveur', 'Optimisation du lazy-loading des médias']
      },
      {
        num: '03',
        icon: Gauge,
        title: isEn ? 'Core Web Vitals Engineering (LCP, INP, CLS)' : 'Ingénierie Core Web Vitals & Vitesse',
        desc: isEn
          ? 'Targeted code refactoring to achieve sub-second LCP, sub-50ms INP response, and zero visual layout shifts on mobile viewports.'
          : 'Refonte ciblée du chargement des ressources critiques pour atteindre un LCP inférieur à 1,5 seconde, un INP immédiat et une stabilité visuelle totale.',
        bullets: isEn
          ? ['Critical CSS inlining & tree-shaking', 'Next-gen WebP/AVIF media optimization', 'Font preloading & layout stabilization']
          : ['Purge et minification du CSS critique', 'Compression WebP/AVIF et redimensionnement', 'Préchargement des polices et stabilisation CLS']
      },
      {
        num: '04',
        icon: FileCode2,
        title: isEn ? 'Advanced Schema.org JSON-LD Implementation' : 'Balisage Sémantique Schema.org Avancé',
        desc: isEn
          ? 'Direct implementation of structured data linking organizational entities, authors, technical services, FAQs, and breadcrumb lists.'
          : 'Intégration directe de données structurées JSON-LD reliant l’entité professionnelle, les offres de services, les FAQ et les filsd’ariane.',
        bullets: isEn
          ? ['Organization & Person graph validation', 'Rich search snippet qualification', 'Automated Schema code injection']
          : ['Graphe complet Organization et Person', 'Éligibilité aux résultats enrichis Google', 'Validation 100% sans avertissement']
      },
      {
        num: '05',
        icon: Terminal,
        title: isEn ? 'Robots.txt & Dynamic XML Sitemap Architecture' : 'Robots.txt & Architecture Sitemaps XML',
        desc: isEn
          ? 'Crafting precision crawl directives in robots.txt and building auto-updating XML sitemaps partitioned by language and content silo.'
          : 'Élaboration de directives fines dans robots.txt et mise en place de sitemaps XML segmentés par langue et par thématique avec mise à jour automatisée.',
        bullets: isEn
          ? ['Crawl waste blocking rules', 'Multi-locale sitemap index files', 'Search Console submission telemetry']
          : ['Blocage des paramètres et facettes inutiles', 'Index de sitemaps bilingues partitionnés', 'Vérification continue des statuts d’exploration']
      },
      {
        num: '06',
        icon: ShieldCheck,
        title: isEn ? 'Canonical Hygiene & HTTP Header Security' : 'Hygiène Canonique & Sécurité HTTP',
        desc: isEn
          ? 'Resolving duplicate content variants across trailing slashes, HTTP/HTTPS, www/non-www, and implementing enterprise security headers.'
          : 'Résolution des doublons techniques liés aux slashs de fin, aux variantes HTTP/HTTPS et déploiement d’en-têtes HTTP de sécurité performants.',
        bullets: isEn
          ? ['Self-referencing canonical alignment', 'HSTS, CSP & security header setup', '301 redirect map consolidation']
          : ['Uniformisation stricte des URLs canoniques', 'Sécurisation HSTS et conformité SSL', 'Nettoyage des boucles de redirection']
      }
    ],

    // Four-Phase Method
    methodTag: isEn ? 'OPERATIONAL FRAMEWORK' : 'MÉTHODOLOGIE TECHNIQUE EN 4 PHASES',
    methodTitle: isEn ? 'Our 4-Phase Technical SEO Deployment Engine' : 'Une Méthode Éprouvée en Quatre Phases',
    methodSubtitle: isEn
      ? 'A systematic engineering framework to audit, diagnose, fix, and scale your search engine architecture.'
      : 'Un protocole rigoureux d’ingénierie web pour auditer, corriger, valider et pérenniser votre infrastructure sur Google.',
    phases: [
      {
        num: '01',
        title: isEn ? 'Deep Crawl & Log Diagnostic' : 'Diagnostic Approfondi & Analyse de Logs',
        desc: isEn
          ? 'Complete forensic audit of server logs, Google Search Console coverage reports, HTTP status codes, and JavaScript rendering bottlenecks.'
          : 'Extraction et analyse détaillée de vos journaux serveur, des rapports de couverture Search Console et détection des anomalies de rendu JavaScript.',
        deliverable: isEn ? 'Comprehensive technical audit blueprint' : 'Rapport d’audit technique exhaustif'
      },
      {
        num: '02',
        title: isEn ? 'Prioritization & Architecture Plan' : 'Priorisation & Plan d’Architecture',
        desc: isEn
          ? 'Classification of technical fixes based on commercial impact and developer effort to eliminate highest-cost crawl obstacles first.'
          : 'Hiérarchisation des interventions selon la matrice impact et effort pour éliminer immédiatement les blocages d’exploration les plus coûteux.',
        deliverable: isEn ? 'Prioritized engineering sprint backlog' : 'Feuille de route technique actionnable'
      },
      {
        num: '03',
        title: isEn ? 'Direct Code Execution & Refactoring' : 'Intervention au Code & Déploiement',
        desc: isEn
          ? 'Direct implementation of performance optimizations, Schema.org markup, Core Web Vitals fixes, and server configuration files.'
          : 'Intégration directe dans le code source des optimisations de vitesse, du balisage Schema.org, des Core Web Vitals et des fichiers serveur.',
        deliverable: isEn ? 'Production code refactor and verified fixes' : 'Déploiement en production des correctifs'
      },
      {
        num: '04',
        title: isEn ? 'Verification & Continuous Telemetry' : 'Validation & Surveillance Télémétrique',
        desc: isEn
          ? 'Post-deployment crawl verification, Search Console error monitoring, Lighthouse automated regression tests, and index growth tracking.'
          : 'Contrôle post-déploiement du passage de Googlebot, surveillance des erreurs Search Console et tests automatisés de non-régression.',
        deliverable: isEn ? 'Verified indexation telemetry dashboard' : 'Tableau de bord de suivi d’indexation'
      }
    ],

    // Sibling Links
    siblingsTag: isEn ? 'EXPLORE COMPLEMENTARY DISCIPLINES' : 'SERVICES COMPLÉMENTAIRES',
    siblingsTitle: isEn ? 'Interconnected Services in the SEO Silo' : 'Découvrez Nos Autres Prestations Stratégiques',
    siblingsSubtitle: isEn
      ? 'Technical SEO works best when combined with intent-driven content, regional visibility, and bespoke web development.'
      : 'Le SEO technique déploie son plein potentiel lorsqu’il s’articule avec des audits complets, le référencement local et un développement web optimisé.',
    siblings: [
      {
        icon: Search,
        title: isEn ? 'Comprehensive SEO Audit' : 'Audit SEO Complet',
        desc: isEn ? 'Exhaustive evaluation of technical, semantic, and competitor signals' : 'Diagnostic approfondi de vos opportunités sémantiques et techniques',
        url: isEn ? '/en/seo/seo-audit/' : '/seo/audit-seo/'
      },
      {
        icon: MapPin,
        title: isEn ? 'Local SEO & Google Maps' : 'SEO Local & Google Maps',
        desc: isEn ? 'Dominate the Google Map Pack and capture high-intent nearby customers' : 'Optimisation de fiche Google Business et présence dans le Pack Local',
        url: isEn ? '/en/seo/local-seo/' : '/seo/referencement-local/'
      },
      {
        icon: Code2,
        title: isEn ? 'Bespoke Web Development' : 'Développement Web sur Mesure',
        desc: isEn ? 'High-speed React, Vite, and modern TypeScript web engineering' : 'Conception de sites vitrines et applications web rapides en React',
        url: isEn ? '/en/web-development/custom-development/' : '/web-development/custom-development/'
      },
      {
        icon: BarChart3,
        title: isEn ? 'Strategic SEO Mother Hub' : 'Hub Stratégie SEO',
        desc: isEn ? 'Explore our foundational organic search acquisition framework' : 'Découvrez notre vision globale de l’acquisition organique pérenne',
        url: isEn ? '/en/seo/' : '/seo/'
      }
    ],

    // FAQ
    faqTag: isEn ? 'TECHNICAL QUESTIONS & EXPERT ANSWERS' : 'QUESTIONS FRÉQUENTES',
    faqTitle: isEn ? 'Frequently Asked Technical SEO Questions' : 'Réponses aux Interrogations Techniques Majeures',
    faq: [
      {
        q: isEn ? 'How quickly does Google respond to technical SEO fixes?' : 'Quels sont les délais pour constater les effets des correctifs techniques ?',
        a: isEn 
          ? 'Googlebot typically registers technical changes such as robots.txt updates, canonical fixes, and sitemap revisions within a few days to two weeks. Full indexation recovery, crawl budget reallocation, and positive ranking momentum typically mature over 4 to 8 weeks as search algorithms re-crawl and re-evaluate your page templates.'
          : 'Googlebot enregistre généralement les modifications de robots.txt, les corrections canoniques et les nouveaux sitemaps en quelques jours à deux semaines. La réévaluation complète des gabarits de pages, la redistribution du crawl budget et la progression dans les classements se consolident sur un cycle de 4 à 8 semaines.'
      },
      {
        q: isEn ? 'Can you optimize modern JavaScript frameworks like React, Next.js, and Vite?' : 'Pouvez-vous intervenir sur des frameworks JavaScript comme React, Next.js ou Vite ?',
        a: isEn
          ? 'Yes. As a full-stack web developer and SEO specialist, I work directly in frontend repositories. I resolve client-side rendering bottlenecks, configure static site generation (SSG) or server-side rendering (SSR), eliminate hydration delays, and verify DOM rendering parity with Googlebot inspection tools.'
          : 'Absolument. En tant que développeur web et consultant SEO, j’interviens directement dans votre code source. Je résous les écueils de rendu côté client, mets en œuvre la génération statique (SSG) ou le rendu serveur (SSR), élimine les blocages d’hydratation et vérifie la conformité du code avec les outils Googlebot.'
      },
      {
        q: isEn ? 'How do Core Web Vitals directly influence organic rankings?' : 'En quoi les Core Web Vitals influencent-ils concrètement le référencement ?',
        a: isEn
          ? 'Google utilizes Core Web Vitals (Largest Contentful Paint, Interaction to Next Paint, Cumulative Layout Shift) as an official Page Experience ranking signal. Sites providing sub-second load times and zero unexpected layout movement receive ranking advantages in competitive SERPs, along with reduced bounce rates and higher conversion rates.'
          : 'Les Core Web Vitals (LCP, INP, CLS) constituent un signal officiel de classement Google (Page Experience). Les plateformes affichant des temps de chargement inférieurs à 1,5 seconde et une stabilité visuelle exemplaire bénéficient d’un avantage algorithmique face aux sites concurrents plus lents, tout en réduisant le taux de rebond des visiteurs.'
      },
      {
        q: isEn ? 'Do you deliver theoretical recommendations or actual code implementations?' : 'Fournissez-vous de simples recommandations ou des correctifs directement dans le code ?',
        a: isEn
          ? 'Unlike traditional agencies that only provide static PDF audits, I deliver direct code patches, Pull Requests (PRs), and configuration files (robots.txt, .htaccess, nginx, sitemaps, and Schema.org scripts). You can collaborate directly with a senior engineer who solves issues end-to-end.'
          : 'Contrairement aux agences traditionnelles qui se contentent de livrer des audits au format PDF, je produis directement des correctifs dans votre code source, des pull requests et des fichiers de configuration optimisés (robots.txt, en-têtes serveur, sitemaps et scripts Schema.org) prêts à être déployés.'
      },
      {
        q: isEn ? 'How do you prevent organic traffic drops during site updates or migrations?' : 'Comment évitez-vous les pertes de trafic lors de refontes ou de migrations de site ?',
        a: isEn
          ? 'I deploy strict migration safeguards: 1-to-1 redirect mapping, canonical preservation, pre-launch staging crawl comparisons, metadata transfer verification, and real-time Search Console 404 monitoring. This structured protocol ensures zero loss of accumulated search equity.'
          : 'Je mets en œuvre un protocole strict de sécurisation : plan de redirection 301 sans rupture, préservation des balises canoniques, audit comparatif pré et post-lancement, et surveillance en temps réel des erreurs d’exploration. Cette démarche protège l’autorité accumulée de votre domaine.'
      }
    ],

    // Final CTA Box
    ctaBoxTag: isEn ? 'DIRECT SENIOR TECHNICAL COLLABORATION' : 'INTERVENTION TECHNIQUE DIRECTE',
    ctaBoxTitle: isEn ? 'Ready to Eliminate Technical Debt and Accelerate Google Indexation?' : 'Prêt à Éliminer Vos Blocages Techniques et Accélérer Votre Indexation ?',
    ctaBoxDesc: isEn
      ? 'Partner directly with a senior SEO engineer to inspect your codebase, resolve crawl bottlenecks, and build an ultra-fast foundation that ranks.'
      : 'Collaborez directement avec un consultant développeur pour auditer votre code, éliminer vos freins d’indexation et bâtir une infrastructure ultra-rapide sur Google.',
    ctaBoxButton: isEn ? 'Request a Technical SEO Audit' : 'Demander un audit technique préalable'
  };

  const breadcrumbs = [
    { label: isEn ? 'Home' : 'Accueil', path: isEn ? '/en/' : '/' },
    { label: isEn ? 'SEO Strategy Hub' : 'Hub Stratégie SEO', path: isEn ? '/en/seo/' : '/seo/' },
    { label: isEn ? 'Technical SEO Services' : 'SEO Technique Maroc', path: isEn ? '/en/seo/technical-seo/' : '/seo/referencement-technique/' }
  ];

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#171916] selection:bg-[#92CC64]/30 selection:text-[#171916]">
      {/* 1. Accessible Breadcrumbs */}
      <nav aria-label={isEn ? 'Breadcrumbs' : 'Fil d’ariane'} className="max-w-6xl mx-auto px-6 sm:px-8 pt-2 sm:pt-3 pb-1 text-xs text-[#525650]">
        <ol className="flex items-center gap-2 flex-wrap">
          {breadcrumbs.map((crumb, idx) => (
            <li key={idx} className="flex items-center gap-2">
              {idx > 0 && <span className="text-[#6E736B]" aria-hidden="true">/</span>}
              {idx === breadcrumbs.length - 1 ? (
                <span className="font-semibold text-[#171916]" aria-current="page">
                  {crumb.label}
                </span>
              ) : (
                <a
                  href={crumb.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(crumb.path);
                  }}
                  className="hover:text-[#171916] transition-colors cursor-pointer"
                >
                  {crumb.label}
                </a>
              )}
            </li>
          ))}
        </ol>
      </nav>

      {/* 2. Hero Section: Technical SEO with Core Web Vitals Visualizer */}
      <section className="relative pt-2 sm:pt-3 md:pt-4 pb-16 md:pb-24 overflow-hidden">
        {/* Subtle Ambient Radial Glow */}
        <div 
          className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-[#92CC64]/10 rounded-full blur-[140px] pointer-events-none" 
          aria-hidden="true" 
        />

        <div className="max-w-6xl mx-auto px-6 sm:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Value Proposition & Dual Action Buttons */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              {/* Hero category badge permanently eradicated */}

              {/* H1 Headline */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#171916] tracking-tight leading-[1.12] mb-5">
                {isEn ? (
                  <>
                    <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">
                      Technical SEO Consultant
                    </span>{' '}
                    : Crawl Architecture, JS Rendering &amp;{' '}
                    <span className="relative inline-block sm:whitespace-nowrap">
                      <span className="relative z-10 text-[#171916]">Core Web Vitals.</span>
                      <svg
                        className="absolute -bottom-2 left-0 w-full h-3 text-[#92CC64] pointer-events-none overflow-visible"
                        viewBox="0 0 260 14"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                      >
                        <path
                          d="M3 9.5 C 55 3.5, 145 2.5, 255 7.5 C 190 10.5, 95 11.5, 35 11"
                          stroke="#92CC64"
                          strokeWidth="3.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </>
                ) : (
                  <>
                    <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">
                      SEO Technique au Maroc
                    </span>{' '}
                    : Core Web Vitals, Crawl &amp;{' '}
                    <span className="relative inline-block sm:whitespace-nowrap">
                      <span className="relative z-10 text-[#171916]">Indexation Google.</span>
                      <svg
                        className="absolute -bottom-2 left-0 w-full h-3 text-[#92CC64] pointer-events-none overflow-visible"
                        viewBox="0 0 260 14"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                      >
                        <path
                          d="M3 9.5 C 55 3.5, 145 2.5, 255 7.5 C 190 10.5, 95 11.5, 35 11"
                          stroke="#92CC64"
                          strokeWidth="3.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </>
                )}
              </h1>

              {/* Subtitle */}
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed mb-8 max-w-xl">
                {content.heroSubtitle}
              </p>

              {/* Dual Action Buttons (Responsive Wrapping & Balanced Sizing) */}
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5 mb-10 w-full sm:w-auto">
                <Button
                  variant="primary"
                  size="lg"
                  withGlow={true}
                  href={bookingPath}
                  icon={<ArrowRight className="w-4 h-4 text-[#171916]" strokeWidth={2.4} />}
                  iconPosition="right"
                  iconAnimation="horizontal"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(bookingPath);
                  }}
                  className="w-full sm:w-auto shrink-0 shadow-sm hover:shadow"
                >
                  {content.ctaPrimary}
                </Button>

                <Button
                  variant="secondary"
                  size="lg"
                  href={pricingPath}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(pricingPath);
                  }}
                  icon={<ArrowRight className="w-4 h-4 text-[#171916]" strokeWidth={2.4} />}
                iconPosition="right"
                iconAnimation="horizontal"
                  className="w-full sm:w-auto shrink-0 border-[#D5D8D0] hover:border-[#171916] text-[#171916]"
                >
                  {isEn ? 'Explore Technical Pricing' : 'Consulter les tarifs techniques'}
                </Button>
              </div>

              {/* 3 Executive Trust Pillars */}
              <div className="pt-6 border-t border-[#E8EAE5] grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-left">
                <div>
                  <span className="block text-xs font-bold text-[#171916]">
                    {isEn ? 'Direct Code Execution' : 'Intervention au Code'}
                  </span>
                  <span className="text-[11px] text-[#525650]">
                    {isEn ? 'React, TS & Next.js' : 'React, TS & frameworks'}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-[#171916]">
                    {isEn ? 'Sub-Second Vitals' : 'Core Web Vitals'}
                  </span>
                  <span className="text-[11px] text-[#525650]">
                    {isEn ? 'Lighthouse 90+ standard' : 'Score 90+ garanti'}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-[#171916]">
                    {isEn ? 'Clean Indexation' : 'Zéro Erreurs 4xx/5xx'}
                  </span>
                  <span className="text-[11px] text-[#525650]">
                    {isEn ? 'Crawl budget rationalized' : 'Crawl budget optimisé'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: 3D Web Performance Audit Visual with Ambient Glassy Blobs & GPU Tilt */}
            <div className="lg:col-span-6 flex items-center justify-center lg:justify-end w-full">
              <TechnicalSeoHeroVisual lang={lang} />
            </div>
          </div>
        </div>

        {/* 3. Proof Stats Grid (Clean Minimalist Radix / Shadcn Style) */}
        <div ref={statsRef} className="relative mt-12 lg:mt-16 pt-10 border-t border-[#E8EAE5]">
          <div className="max-w-6xl mx-auto px-6 sm:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
              {content.stats.map((stat, idx) => {
                const StatIcon = idx === 0 ? Gauge : idx === 1 ? Zap : ShieldCheck;
                return (
                  <div 
                    key={idx} 
                    className="bg-white p-6 sm:p-7 rounded-2xl border border-[#E8EAE5] shadow-xs hover:border-[#C8E5B4] hover:shadow-[0_8px_30px_rgba(23,25,22,0.04)] transition-all duration-200 flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F1F2EE] text-[#525650] text-xs font-mono font-medium border border-[#E8EAE5]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                          {stat.badge}
                        </span>
                        <StatIcon className="w-4 h-4 text-[#70756D] group-hover:text-[#276A3C] transition-colors" />
                      </div>

                      <div className="font-display font-extrabold text-3xl sm:text-4xl text-[#171916] tracking-tight mb-2">
                        {stat.value}
                      </div>
                      
                      <div className="font-semibold text-sm sm:text-base text-[#171916] mb-1.5 leading-snug group-hover:text-[#276A3C] transition-colors">
                        {stat.label}
                      </div>
                    </div>

                    <div className="text-xs text-[#525650] leading-relaxed pt-3 mt-3 border-t border-[#E8EAE5]">
                      {stat.sub}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Client Bottlenecks Section: Rich Diagnostics & Contrast */}
      <section ref={bottlenecksRef} className="bg-white py-16 md:py-24 border-y border-[#E8EAE5] relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 sm:px-8 relative z-10">
          <div className="max-w-2xl mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-medium tracking-wide mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
              <span>{content.bottlenecksTag}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-4">
              {content.bottlenecksTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
              {content.bottlenecksDesc}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {content.bottlenecks.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div 
                  key={idx} 
                  className="p-6 sm:p-7 rounded-2xl bg-[#FAFAF8] border border-[#E8EAE5] hover:border-[#D4D7CE] transition-all duration-200 flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-mono text-xs font-semibold text-[#70756D]">
                        {item.num}
                      </span>
                      <div className="w-8 h-8 rounded-lg bg-white border border-[#E8EAE5] text-[#525650] flex items-center justify-center group-hover:text-[#171916] transition-colors">
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-[#171916] mb-2 group-hover:text-[#276A3C] transition-colors">
                      {item.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-4">
                      {item.desc}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E8EAE5] text-xs font-medium text-[#276A3C] flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950] shrink-0" />
                    <span>{item.impact}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Scope & Tactical Deliverables */}
      <section ref={siblingsRef} className="py-16 md:py-24 max-w-6xl mx-auto px-6 sm:px-8 relative">
        <div className="max-w-2xl mb-12 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-medium tracking-wide mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
            <span>{content.deliverablesTag}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-4">
            {content.deliverablesTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
            {content.deliverablesSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
          {content.deliverables.map((item, idx) => {
            const IconComponent = item.icon;
            return (
              <div 
                key={idx} 
                className="bg-white p-6 sm:p-7 rounded-2xl border border-[#E8EAE5] shadow-xs hover:border-[#C8E5B4] hover:shadow-[0_8px_30px_rgba(23,25,22,0.04)] transition-all duration-200 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-9 h-9 rounded-lg bg-[#F1F2EE] border border-[#E8EAE5] text-[#171916] flex items-center justify-center group-hover:bg-[#EBF6E4] group-hover:text-[#276A3C] group-hover:border-[#C8E5B4] transition-colors">
                      <IconComponent className="w-4.5 h-4.5" />
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#70756D]">
                      {item.num}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-[#171916] mb-2 group-hover:text-[#276A3C] transition-colors">
                    {item.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-5">
                    {item.desc}
                  </p>
                </div>

                {/* Concrete Deliverable Bulletpoints */}
                <div className="pt-3.5 border-t border-[#E8EAE5] space-y-1.5">
                  {item.bullets.map((b, bIdx) => (
                    <div key={bIdx} className="flex items-center gap-2 text-xs text-[#171916] font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#3F7A1F] shrink-0" />
                      <span>{b}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Four-Phase Methodology: Clean Obsidian Stepper Architecture */}
      <section id="methodologie" ref={methodologyRef} className="bg-[#171B19] text-white py-20 md:py-28 relative overflow-hidden">
        {/* Subtle Ambient Obsidian Light */}
        <div
          className="absolute top-1/4 left-1/3 w-[500px] h-[350px] bg-[#92CC64]/10 rounded-full blur-[140px] pointer-events-none"
          aria-hidden="true"
        />

        {/* Ambient Subtle Dotted Canvas Grid */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.08]"
          style={{
            backgroundImage: `radial-gradient(rgba(244, 250, 240, 0.8) 0.75px, transparent 0.75px)`,
            backgroundSize: '32px 32px',
          }}
          aria-hidden="true"
        />

        <div className="max-w-6xl mx-auto px-6 sm:px-8 relative z-10">
          <div className="max-w-2xl mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[#92CC64] text-xs font-mono font-medium tracking-wide mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#92CC64]" />
              <span>{content.methodTag}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight mb-4">
              {content.methodTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#9CA39B] leading-relaxed">
              {content.methodSubtitle}
            </p>
          </div>

          {/* Stepper Pipeline Grid (No background line cutting cards) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {content.phases.map((phase, idx) => (
              <div 
                key={idx} 
                className="bg-[#1C201D] border border-white/10 hover:border-[#92CC64]/50 p-6 sm:p-7 rounded-2xl transition-all duration-200 group flex flex-col justify-between"
              >
                <div>
                  {/* Clean Minimalist Phase Step Badge */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-[#92CC64] font-mono text-xs font-semibold">
                      Phase {phase.num}
                    </span>
                    <span className="text-[11px] font-mono text-white/65">0{idx + 1}/04</span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-white mb-2 group-hover:text-[#92CC64] transition-colors leading-snug">
                    {phase.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#9CA39B] leading-relaxed mb-6">
                    {phase.desc}
                  </p>
                </div>

                {/* Step Deliverable */}
                <div className="pt-3.5 border-t border-white/10 flex items-center gap-2 text-xs text-[#92CC64] font-medium">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>{phase.deliverable}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6b. Technical SEO Investment Transparency Anchor (Enhanced UI / UX & Magnetic Animations) */}
      <section ref={pricingAnchorRef} className="py-12 md:py-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="relative rounded-3xl overflow-hidden border border-[#D5E8CB] hover:border-[#92CC64] bg-gradient-to-br from-[#FAFAF8] via-white to-[#F2F8EE] p-8 sm:p-10 md:p-12 shadow-[0_12px_40px_rgba(39,106,60,0.06)] hover:shadow-[0_20px_50px_rgba(39,106,60,0.12)] transition-all duration-300 group">
          {/* Subtle Ambient Radial Lighting Flares */}
          <div className="absolute -top-24 -right-24 w-80 h-80 bg-[#92CC64]/15 rounded-full blur-3xl pointer-events-none group-hover:scale-125 group-hover:bg-[#92CC64]/25 transition-all duration-500" />
          <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-[#276A3C]/5 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-3xl">
              {/* Header Badges: Category Pill + Standout Entry Price Tag */}
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-[11px] font-mono font-bold uppercase tracking-wider shadow-2xs">
                  <span className="w-2 h-2 rounded-full bg-[#7DB950] animate-pulse" />
                  <span>
                    {isEn ? 'Technical Audit Investment & Deliverables' : 'Investissement & Livrables d’Audit Technique'}
                  </span>
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#171916] text-white shadow-xs">
                  <span className="text-[10px] font-mono text-[#92CC64] uppercase font-bold tracking-wider">
                    {isEn ? 'From' : 'Dès'}
                  </span>
                  <span className="font-display font-extrabold text-sm sm:text-base text-white">
                    {isEn ? '$150 · 150 €' : '1 500 DH'}
                  </span>
                </div>
              </div>

              {/* Headline */}
              <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-[#171916] tracking-tight mb-3">
                {isEn ? 'Predictable Engineering Costs Starting from 1,500 DH' : 'Des Prestations Techniques Transparentes dès 1 500 DH'}
              </h3>

              {/* Contextual Copy with Internal Anchor Link */}
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed mb-6">
                {isEn ? (
                  <>
                    From an express 25-checkpoint health check to full-scale JavaScript rendering audits, explore our clear{' '}
                    <a
                      href={pricingPath}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(pricingPath);
                      }}
                      className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] decoration-2 transition-colors cursor-pointer"
                    >
                      technical SEO consulting costs
                    </a>{' '}
                    or calculate an indicative estimate before reserving your strategy call.
                  </>
                ) : (
                  <>
                    Du diagnostic express en 25 points aux audits d’indexation de gros volumes, découvrez le{' '}
                    <a
                      href={pricingPath}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(pricingPath);
                      }}
                      className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] decoration-2 transition-colors cursor-pointer"
                    >
                      budget d’un audit technique SEO
                    </a>{' '}
                    ou estimez votre investissement selon la complexité de votre CMS.
                  </>
                )}
              </p>

              {/* 3 Executive Micro Reassurance Pills */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 border border-[#E8EAE5] text-xs font-semibold text-[#171916] shadow-2xs group-hover:border-[#C8E5B4] transition-colors">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#276A3C]" />
                  <span>{isEn ? 'Fixed transparent scopes' : 'Grille tarifaire sans frais cachés'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 border border-[#E8EAE5] text-xs font-semibold text-[#171916] shadow-2xs group-hover:border-[#C8E5B4] transition-colors">
                  <Calculator className="w-3.5 h-3.5 text-[#276A3C]" />
                  <span>{isEn ? 'Interactive cost estimator' : 'Simulateur budgétaire immédiat'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 border border-[#E8EAE5] text-xs font-semibold text-[#171916] shadow-2xs group-hover:border-[#C8E5B4] transition-colors">
                  <Sparkles className="w-3.5 h-3.5 text-[#276A3C]" />
                  <span>{isEn ? 'Free 30-min strategy audit' : 'Consultation offerte (30 min)'}</span>
                </span>
              </div>
            </div>

            {/* Right Action Stack: High-Contrast CTA Button & Direct Consultation Link */}
            <div className="w-full lg:w-auto shrink-0 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3.5 pt-4 lg:pt-0 border-t lg:border-t-0 border-[#E8EAE5]/80">
              <Button
                variant="primary"
                size="lg"
                withGlow={true}
                href={pricingPath}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(pricingPath);
                }}
                icon={<ArrowRight className="w-4 h-4 text-[#171916]" />}
                iconPosition="right"
                iconAnimation="horizontal"
                className="w-full sm:w-auto shadow-md hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer justify-center"
              >
                {isEn ? 'Explore Pricing & Packages' : 'Consulter les Tarifs & Estimer'}
              </Button>

              <a
                href={bookingPath}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(bookingPath);
                }}
                className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-[#276A3C] hover:text-[#171916] transition-colors group/book py-1 px-2 cursor-pointer"
              >
                <span>{isEn ? 'Or book a 30-min consultation' : 'Ou réserver un créneau de 30 min offert'}</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/book:translate-x-0.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 6B. FR SERP Depth: Top 6 Technical Errors Table, CWV Thresholds & 2-Week Engineer Sprint */}
      {!isEn && (
        <section className="py-16 md:py-24 max-w-6xl mx-auto px-6 sm:px-8 space-y-20">
          {/* Block 1: Top 6 Technical SEO Errors in Morocco */}
          <div>
            <div className="max-w-3xl mb-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-bold uppercase tracking-wider mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                <span>DIAGNOSTIC TERRAIN MAROC</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-4">
                Les 6 Erreurs Techniques SEO les Plus Fréquentes au Maroc (et Comment les Corriger)
              </h2>
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                Sur plus de 80 % des sites marocains audités (WordPress, Shopify, PrestaShop ou React/Next.js), ce ne sont pas les backlinks qui bloquent la progression, mais ces 6 anomalies techniques récurrentes dans Google Search Console :
              </p>
            </div>

            <div className="overflow-x-auto rounded-3xl border border-[#E8EAE5] bg-white shadow-[0_6px_28px_rgba(23,25,22,0.04)]">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="bg-[#F6F8F4] border-b border-[#E8EAE5]">
                    <th className="py-4 px-5 text-xs font-mono font-bold uppercase tracking-wider text-[#525650]">Erreur Technique</th>
                    <th className="py-4 px-5 text-xs font-mono font-bold uppercase tracking-wider text-[#525650]">Symptôme Search Console</th>
                    <th className="py-4 px-5 text-xs font-mono font-bold uppercase tracking-wider text-[#276A3C] bg-[#EBF6E4]/60">Correctif Ingénieur</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EAE5] text-xs sm:text-sm">
                  <tr>
                    <td className="py-4 px-5 font-bold text-[#171916]">1. Balises Canonical cassées ou contradictoires</td>
                    <td className="py-4 px-5 text-[#525650]">« Page en double sans URL canonique sélectionnée »</td>
                    <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Self-canonical absolu HTTPS sur chaque URL propre + nettoyage des paramètres</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-5 font-bold text-[#171916]">2. Chaînes de redirections 301 / HTTP mixte</td>
                    <td className="py-4 px-5 text-[#525650]">URLs http:// et https:// concurrentes, perte de PageRank</td>
                    <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Redirection 301 directe en 1 saut au niveau serveur (Nginx/Cloudflare) + HSTS</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-5 font-bold text-[#171916]">3. Rendu JavaScript client (SPA vide)</td>
                    <td className="py-4 px-5 text-[#525650]">« Explorée, actuellement non indexée » sur pages React/Vue</td>
                    <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Pré-rendu statique (SSG) ou SSR livrant titres, textes et liens dès le HTML brut</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-5 font-bold text-[#171916]">4. Core Web Vitals dégradés sur mobile 4G</td>
                    <td className="py-4 px-5 text-[#525650]">LCP &gt; 4 s, CLS instable, TTFB serveur &gt; 1 000 ms</td>
                    <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Compression WebP/AVIF, cache serveur/CDN, purge JS tiers et CSS critique</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-5 font-bold text-[#171916]">5. Gaspillage de Crawl Budget (facettes / filtres)</td>
                    <td className="py-4 px-5 text-[#525650]">Milliers d’URLs ?sort= ou ?filter= indexées inutilement</td>
                    <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Règles robots.txt chirurgicales, noindex ciblé et sitemap XML strictement propre</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-5 font-bold text-[#171916]">6. Données structurées JSON-LD absentes ou invalides</td>
                    <td className="py-4 px-5 text-[#525650]">Zéro extrait enrichi ni citation dans Google AI Overviews</td>
                    <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Graphe Schema.org unifié (Organization, Service, Product, FAQPage, BreadcrumbList)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Block 2: Core Web Vitals Thresholds & 4G Mobile Context */}
          <div>
            <div className="max-w-3xl mb-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-bold uppercase tracking-wider mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                <span>SEUILS OFFICIELS GOOGLE &amp; MOBILE 4G</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-4">
                Core Web Vitals (LCP, INP, CLS), Mobile 4G &amp; Rendu JavaScript
              </h2>
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                Au Maroc, plus de 75 % des recherches Google s’effectuent sur smartphone en connexion 4G. Atteindre les seuils verts officiels de Google (Page Experience) réduit directement votre taux de rebond et renforce vos positions face aux sites vitrines surchargés.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  metric: 'LCP < 2,5 s',
                  title: 'Largest Contentful Paint',
                  desc: 'Temps d’affichage de l’élément principal au-dessus de la ligne de flottaison. Optimisé par préchargement de l’image héros WebP, réduction du TTFB serveur et suppression des scripts bloquants.'
                },
                {
                  metric: 'INP < 200 ms',
                  title: 'Interaction to Next Paint',
                  desc: 'Réactivité réelle de la page aux clics et interactions mobiles. Améliorée en découpant les tâches JavaScript longues et en différant les trackers marketing non critiques.'
                },
                {
                  metric: 'CLS < 0,1',
                  title: 'Cumulative Layout Shift',
                  desc: 'Stabilité visuelle pendant le chargement. Garantie par des dimensions explicites width/height sur chaque image, le préchargement des polices et la réservation d’espace dynamique.'
                }
              ].map((cwv) => (
                <div key={cwv.metric} className="rounded-3xl bg-white border border-[#E8EAE5] p-6 sm:p-7 shadow-[0_4px_18px_rgba(23,25,22,0.03)]">
                  <span className="inline-block font-mono font-extrabold text-sm text-[#276A3C] bg-[#EBF6E4] px-3 py-1 rounded-xl mb-3">
                    {cwv.metric}
                  </span>
                  <h3 className="font-display font-bold text-lg text-[#171916] mb-2">{cwv.title}</h3>
                  <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">{cwv.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Block 3: 2-Week Technical SEO Optimization Sprint & Contextual Silo Links */}
          <div className="rounded-3xl bg-[#F6F8F4] border border-[#DDE7D6] p-7 sm:p-10">
            <div className="max-w-3xl mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-bold uppercase tracking-wider mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                <span>SPRINT INGÉNIEUR 2 SEMAINES</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-4">
                Sprint d’Optimisation SEO Technique en 2 Semaines &amp; Tarifs au Maroc
              </h2>
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                Parce que je suis à la fois consultant SEO et développeur Full-Stack, nous éliminons l’aller-retour stérile entre agence marketing et prestataire technique. Les interventions techniques démarrent dès <strong>1 500 DH</strong> (diagnostic ciblé) jusqu’au sprint complet en 2 semaines (voir tous les{' '}
                <a
                  href="/seo/tarifs-consultant-seo/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/seo/tarifs-consultant-seo/');
                  }}
                  className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64]"
                >
                  tarifs SEO au Maroc
                </a>
                ).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
              <div className="p-6 rounded-2xl bg-white border border-[#E8EAE5]">
                <span className="text-xs font-mono font-bold text-[#276A3C] uppercase tracking-wider">SEMAINE 1 · DIAGNOSTIC &amp; PLAN</span>
                <h3 className="font-bold text-base sm:text-lg text-[#171916] mt-1 mb-2">Crawl Exhaustif, Logs Serveur &amp; Priorisation</h3>
                <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">
                  Extraction Screaming Frog, analyse des statuts Google Search Console, vérification des balises canonicals et hreflang, mesure réelle des Core Web Vitals et classement des correctifs par impact ROI.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-white border border-[#E8EAE5]">
                <span className="text-xs font-mono font-bold text-[#276A3C] uppercase tracking-wider">SEMAINE 2 · CODE &amp; VALIDATION GSC</span>
                <h3 className="font-bold text-base sm:text-lg text-[#171916] mt-1 mb-2">Correctifs en Production, Schema &amp; Recrawl</h3>
                <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">
                  Déploiement direct dans votre code (React, Next.js, WordPress ou Shopify), compression médias, balisage JSON-LD, nettoyage sitemap/robots.txt et validation finale dans Search Console.
                </p>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">
              Ressources techniques liées : consultez notre guide complet sur la{' '}
              <a
                href="/blog/balise-canonical/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/blog/balise-canonical/');
                }}
                className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64]"
              >
                balise canonique et le duplicate content
              </a>
              , notre prestation d’
              <a
                href="/seo/audit-seo/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/seo/audit-seo/');
                }}
                className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64]"
              >
                audit &amp; analyse SEO au Maroc
              </a>{' '}
              ou notre accompagnement en{' '}
              <a
                href="/seo/seo-international/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/seo/seo-international/');
                }}
                className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64]"
              >
                référencement international et hreflang
              </a>
              .
            </p>
          </div>
        </section>
      )}

      {/* 6.75 EN Technical SEO Engineering Sections (6 Bottlenecks Matrix, Independent vs Agency, 2-Week Sprint) */}
      {isEn && (
        <>
          <section className="py-16 md:py-20 bg-white border-t border-[#E8EAE5]">
            <div className="max-w-6xl mx-auto px-6 sm:px-8">
              <div className="max-w-3xl mb-10">
                <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                  PRODUCTION ENGINEERING MATRIX
                </span>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-3">
                  6 High-Impact Technical SEO Bottlenecks We Fix in Production Code
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Every technical SEO intervention maps a verified Google Search Console symptom directly to its server or frontend root cause and ships a tested pull request to production.
                </p>
              </div>

              <div className="overflow-x-auto rounded-3xl border border-[#E8EAE5] bg-white shadow-[0_6px_28px_rgba(23,25,22,0.03)]">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#171916] text-white">
                      <th className="px-5 py-4 font-bold">Search Console Symptom</th>
                      <th className="px-5 py-4 font-bold">Engineering Root Cause</th>
                      <th className="px-5 py-4 font-bold text-[#92CC64]">Direct Production Fix</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EAE5] text-[#383D36]">
                    <tr>
                      <td className="px-5 py-4 font-bold text-[#171916]">Discovered — Currently Not Indexed</td>
                      <td className="px-5 py-4">Client-side React/SPA shell or thin crawl budget wasted on faceted parameters</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">SSR / build-time static prerendering + robots.txt &amp; parameter pruning</td>
                    </tr>
                    <tr className="bg-[#FAFAF8]">
                      <td className="px-5 py-4 font-bold text-[#171916]">Duplicate, Google Chose Different Canonical</td>
                      <td className="px-5 py-4">Trailing-slash conflicts, HTTP/www duplicates, or mismatched rel=canonical</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">Single-hop 301 Nginx/edge normalization + strict self-referencing canonicals</td>
                    </tr>
                    <tr>
                      <td className="px-5 py-4 font-bold text-[#171916]">Poor Mobile Core Web Vitals (LCP / INP / CLS)</td>
                      <td className="px-5 py-4">Uncompressed hero assets, render-blocking JS bundles, and layout-shifting fonts</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">AVIF/WebP preload, code-splitting, LCP &lt; 2.5s, INP &lt; 200ms, CLS &lt; 0.1</td>
                    </tr>
                    <tr className="bg-[#FAFAF8]">
                      <td className="px-5 py-4 font-bold text-[#171916]">Crawl Budget Exhaustion on Large Catalogs</td>
                      <td className="px-5 py-4">Infinite filter combinations, orphan URLs, and 4xx/5xx chains in server logs</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">Server log segmentation, clean XML sitemaps &amp; faceted indexation rules</td>
                    </tr>
                    <tr>
                      <td className="px-5 py-4 font-bold text-[#171916]">Wrong Country / Language Ranking</td>
                      <td className="px-5 py-4">Non-reciprocal hreflang annotations or missing x-default fallback tags</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">Automated reciprocal hreflang matrix validated in CI before deploy</td>
                    </tr>
                    <tr className="bg-[#FAFAF8]">
                      <td className="px-5 py-4 font-bold text-[#171916]">Zero Rich Snippets or AI Overview Citations</td>
                      <td className="px-5 py-4">Disconnected or invalid JSON-LD schemas lacking entity @id graphs</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">Connected Schema.org @graph (Service, FAQPage, BreadcrumbList, Offer)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section className="py-16 md:py-20 bg-[#FAFAF8] border-t border-[#E8EAE5]">
            <div className="max-w-6xl mx-auto px-6 sm:px-8">
              <div className="max-w-3xl mb-10">
                <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                  DIRECT ENGINEER DELIVERY
                </span>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-3">
                  Independent Technical SEO Consultant vs. Traditional Agency Delivery
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Most technical SEO audits fail in translation between a non-technical agency and an overloaded product engineering team. Working directly with an independent technical SEO engineer closes that gap permanently.
                </p>
              </div>

              <div className="overflow-x-auto rounded-3xl border border-[#E8EAE5] bg-white shadow-[0_6px_28px_rgba(23,25,22,0.03)]">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#171916] text-white">
                      <th className="px-5 py-4 font-bold">Dimension</th>
                      <th className="px-5 py-4 font-bold text-[#92CC64]">Independent Technical SEO Engineer</th>
                      <th className="px-5 py-4 font-bold">Traditional Agency Technical Team</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EAE5] text-[#383D36]">
                    <tr>
                      <td className="px-5 py-4 font-bold text-[#171916]">Deliverable Format</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">Git pull requests, Nginx configs &amp; automated CI SEO gates</td>
                      <td className="px-5 py-4">100-page static PDF audit that stalls in Jira</td>
                    </tr>
                    <tr className="bg-[#FAFAF8]">
                      <td className="px-5 py-4 font-bold text-[#171916]">Modern JS &amp; Framework Fluency</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">Native React, Next.js, Vite, TypeScript, Node &amp; headless CMS</td>
                      <td className="px-5 py-4">Generic WordPress plugin checklists applied blindly</td>
                    </tr>
                    <tr>
                      <td className="px-5 py-4 font-bold text-[#171916]">Accountability &amp; Speed</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">Direct senior access; P0 fixes shipped in days, not quarters</td>
                      <td className="px-5 py-4">Account manager relay adding weeks of latency</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section className="py-16 md:py-20 bg-white border-t border-[#E8EAE5]">
            <div className="max-w-6xl mx-auto px-6 sm:px-8">
              <div className="max-w-3xl mb-10">
                <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                  2-WEEK EXECUTION SPRINT
                </span>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-3">
                  2-Week Technical SEO Optimization Sprint &amp; Connected Disciplines
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  A structured two-week engineering sprint designed to resolve high-severity indexation, rendering, and speed debt with verifiable Google Search Console telemetry.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="p-6 sm:p-7 rounded-3xl bg-[#FAFAF8] border border-[#E8EAE5]">
                  <span className="text-xs font-mono font-bold text-[#276A3C] uppercase tracking-wider">WEEK 1 · LOGS, CRAWL &amp; PARITY AUDIT</span>
                  <h3 className="font-bold text-base sm:text-lg text-[#171916] mt-1.5 mb-2">Full Crawl Diagnostics &amp; P0 Prioritization</h3>
                  <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">
                    Screaming Frog &amp; server log inspection, raw HTML vs. rendered DOM parity verification, canonical/hreflang validation, Core Web Vitals profiling, and ROI-ranked engineering specification.
                  </p>
                </div>
                <div className="p-6 sm:p-7 rounded-3xl bg-[#FAFAF8] border border-[#E8EAE5]">
                  <span className="text-xs font-mono font-bold text-[#276A3C] uppercase tracking-wider">WEEK 2 · PRODUCTION PRS &amp; GSC QA</span>
                  <h3 className="font-bold text-base sm:text-lg text-[#171916] mt-1.5 mb-2">Code Deployment, Schema @graph &amp; Recrawl Validation</h3>
                  <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">
                    Direct pull requests shipped to staging and production, automated pre-deploy SEO verification gates, clean XML sitemap submission, and live Google Search Console indexation confirmation.
                  </p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">
                Connected English SEO disciplines:{' '}
                <a
                  href="/en/seo/seo-audit/"
                  onClick={(e) => { e.preventDefault(); onNavigate('/en/seo/seo-audit/'); }}
                  className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] cursor-pointer"
                >
                  Forensic SEO Audit Services
                </a>
                ,{' '}
                <a
                  href="/en/seo/consulting-pricing/"
                  onClick={(e) => { e.preventDefault(); onNavigate('/en/seo/consulting-pricing/'); }}
                  className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] cursor-pointer"
                >
                  Monthly SEO Consulting &amp; Pricing
                </a>
                ,{' '}
                <a
                  href="/en/seo/keyword-research-content/"
                  onClick={(e) => { e.preventDefault(); onNavigate('/en/seo/keyword-research-content/'); }}
                  className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] cursor-pointer"
                >
                  Keyword Research &amp; Site Analysis
                </a>
                ,{' '}
                <a
                  href="/en/seo/geo-ai-search/"
                  onClick={(e) => { e.preventDefault(); onNavigate('/en/seo/geo-ai-search/'); }}
                  className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] cursor-pointer"
                >
                  GEO &amp; AI Search Optimization
                </a>
                ,{' '}
                <a
                  href="/en/seo/international-seo/"
                  onClick={(e) => { e.preventDefault(); onNavigate('/en/seo/international-seo/'); }}
                  className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] cursor-pointer"
                >
                  International &amp; Multilingual SEO
                </a>
                ,{' '}
                <a
                  href="/en/seo/ecommerce-seo/"
                  onClick={(e) => { e.preventDefault(); onNavigate('/en/seo/ecommerce-seo/'); }}
                  className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] cursor-pointer"
                >
                  E-Commerce Technical SEO
                </a>
                , and our{' '}
                <a
                  href="/en/seo/"
                  onClick={(e) => { e.preventDefault(); onNavigate('/en/seo/'); }}
                  className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] cursor-pointer"
                >
                  SEO Strategy Hub
                </a>
                .
              </p>
            </div>
          </section>
        </>
      )}

      {/* 7. Strategic Sibling Links: High-Engagement Previews */}
      <section ref={siblingsRef} className="py-16 md:py-24 max-w-6xl mx-auto px-6 sm:px-8 relative">
        <div className="max-w-2xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-medium tracking-wide mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
            <span>{content.siblingsTag}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-4">
            {content.siblingsTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
            {content.siblingsSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {content.siblings.map((sib, idx) => {
            const Icon = sib.icon;
            return (
              <a 
                key={idx} 
                href={sib.url}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(sib.url);
                }}
                className="bg-white p-7 sm:p-8 rounded-3xl border border-[#E8EAE5] hover:border-[#92CC64] shadow-[0_4px_20px_rgba(23,25,22,0.03)] hover:shadow-[0_16px_40px_rgba(146,204,100,0.15)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group cursor-pointer relative overflow-hidden"
              >
                {/* Top highlight line */}
                <div 
                  className="absolute top-0 left-0 right-0 h-1 bg-transparent group-hover:bg-[#92CC64] transition-colors duration-300" 
                  aria-hidden="true"
                />

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] flex items-center justify-center group-hover:bg-[#92CC64] group-hover:text-[#171916] transition-colors duration-200 shadow-xs">
                      <Icon className="w-5 h-5" />
                    </div>
                    <ArrowRight className="w-5 h-5 text-[#92CC64] transition-transform duration-200 group-hover:translate-x-1.5" />
                  </div>

                  <h3 className="text-lg font-bold text-[#171916] mb-2 group-hover:text-[#276A3C] transition-colors">
                    {sib.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-6">
                    {sib.desc}
                  </p>
                </div>

                <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F1F2EE] group-hover:bg-[#92CC64] text-[#171916] font-bold text-xs transition-all duration-200 self-start shadow-xs group-hover:shadow-[0_4px_12px_rgba(146,204,100,0.25)]">
                  <span>{isEn ? 'Explore this service' : 'Consulter cette prestation'}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* 8. Frequently Asked Questions Accordion */}
      <section ref={faqRef} className="bg-white py-16 md:py-24 border-t border-[#E8EAE5]">
        <div className="max-w-4xl mx-auto px-6 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-medium tracking-wide mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
              <span>{content.faqTag}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-4">
              {content.faqTitle}
            </h2>
          </div>

          <div className="space-y-3">
            {content.faq.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div 
                  key={idx}
                  className="rounded-2xl border border-[#E8EAE5] bg-[#FAFAF8] overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <span className="font-bold text-sm sm:text-base text-[#171916] leading-snug">
                      {item.q}
                    </span>
                    <ChevronDown className={`w-4 h-4 text-[#70756D] shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#276A3C]' : ''}`} />
                  </button>
                    <div hidden={!isOpen} className="px-5 sm:px-6 pb-6 pt-1 text-xs sm:text-sm text-[#525650] leading-relaxed border-t border-[#E8EAE5]">
                      {item.a}
                    </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. Final Conversion CTA Section: Obsidian Magnetic Container */}
      {/* 9. Final CTA Conversion Box: Revitalized Magnetic Centerpiece (Responsive Mobile Optimization) */}
      <section ref={ctaRef} className="py-16 md:py-24 max-w-6xl mx-auto px-4 sm:px-6 md:px-8 w-full">
        <div className="bg-[#171B19] rounded-3xl p-6 sm:p-12 md:p-16 text-center text-white relative overflow-hidden shadow-[0_24px_60px_rgba(23,25,22,0.25)] border border-white/10">
          {/* Subtle Ambient Glow */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-[#92CC64]/10 rounded-full blur-[100px] pointer-events-none"
            aria-hidden="true"
          />

          {/* Corner Light Flares */}
          <div
            className="absolute -top-24 -right-24 w-72 h-72 bg-[#92CC64]/20 rounded-full blur-3xl pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-24 -left-24 w-72 h-72 bg-[#7DB950]/16 rounded-full blur-3xl pointer-events-none"
            aria-hidden="true"
          />

          {/* Dotted Matrix Canvas Overlay */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.14]"
            style={{
              backgroundImage: `radial-gradient(#FAFAF8 0.75px, transparent 0.75px)`,
              backgroundSize: '28px 28px',
            }}
            aria-hidden="true"
          />

          <div className="max-w-2xl mx-auto relative z-10">
            {/* Minimalist Status Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[#92CC64] text-xs font-mono font-medium tracking-wide mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#92CC64]" />
              <span>{content.ctaBoxTag}</span>
            </div>

            {/* High Impact Clean Title */}
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight text-white mb-4 sm:mb-5 leading-[1.18] sm:leading-[1.14]">
              {isEn ? (
                <>
                  Ready to Eliminate Technical Debt and{' '}
                  <span className="text-[#92CC64]">
                    Accelerate Google Indexation
                  </span>{' '}
                  on Your Platform?
                </>
              ) : (
                <>
                  Prêt à Éliminer Vos Blocages Techniques et{' '}
                  <span className="text-[#92CC64]">
                    Accélérer Votre Indexation
                  </span>{' '}
                  sur Google ?
                </>
              )}
            </h2>

            <p className="text-sm sm:text-base md:text-lg text-[#C5C9C0] leading-relaxed mb-8 sm:mb-9 max-w-xl mx-auto px-2">
              {content.ctaBoxDesc}
            </p>

            {/* Conversion Button with Responsive Padding & Safe Mobile Wrapping */}
            <div className="w-full flex flex-col items-center">
              <Button
                variant="primary"
                size="lg"
                withGlow={true}
                withShimmer={false}
                href={bookingPath}
                icon={<ArrowRight className="w-4 h-4 text-[#171916] shrink-0" strokeWidth={2.4} />}
                iconPosition="right"
                iconAnimation="horizontal"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(bookingPath);
                }}
                className="w-full sm:w-auto max-w-full text-xs sm:text-sm md:text-[15px] px-4 sm:px-7 h-auto min-h-[48px] sm:h-14 py-3 sm:py-0 whitespace-normal sm:whitespace-nowrap text-center leading-snug shadow-[0_4px_24px_rgba(146,204,100,0.25)]"
              >
                {isEn ? (
                  <>
                    <span className="hidden sm:inline">Book Free 30-Min Technical Call</span>
                    <span className="sm:hidden">Book Free 30-Min Call</span>
                  </>
                ) : (
                  <>
                    <span className="hidden sm:inline">Réserver votre consultation technique (30 min offertes)</span>
                    <span className="sm:hidden">Réserver votre consultation (30 min)</span>
                  </>
                )}
              </Button>

              <div className="mt-3.5 sm:mt-4 px-2 w-full">
                <a
                  href={pricingPath}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(pricingPath);
                  }}
                  className="inline-block text-xs text-[#92CC64] hover:text-white underline underline-offset-4 transition-colors cursor-pointer text-center max-w-full leading-relaxed"
                >
                  {isEn ? (
                    <>
                      <span className="hidden sm:inline">Or review our transparent pricing tiers (from $150)</span>
                      <span className="sm:hidden">Consulter les forfaits et tarifs (dès $150)</span>
                    </>
                  ) : (
                    <>
                      <span className="hidden sm:inline">Ou consulter les forfaits et tarifs détaillés (dès 1 500 DH)</span>
                      <span className="sm:hidden">Consulter les forfaits et tarifs (dès 1 500&nbsp;DH)</span>
                    </>
                  )}
                </a>
              </div>
            </div>

            {/* 3 Executive Reassurance Guarantees: Responsive Stack on Mobile */}
            <div className="mt-8 sm:mt-10 pt-6 sm:pt-8 border-t border-white/10 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-2.5 sm:gap-6 text-xs text-white/75 pb-2 sm:pb-0">
              <span className="flex items-center gap-1.5 text-center sm:text-left justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#92CC64] shrink-0" />
                <span>{isEn ? 'Direct Senior Engineering Collaboration' : 'Échange direct sans intermédiaire commercial'}</span>
              </span>
              <span aria-hidden="true" className="text-white/30 hidden sm:inline">·</span>
              <span className="flex items-center gap-1.5 text-center sm:text-left justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#92CC64] shrink-0" />
                <span>{isEn ? 'Preliminary Crawl & Log Diagnostic' : 'Diagnostic préliminaire de logs serveur'}</span>
              </span>
              <span aria-hidden="true" className="text-white/30 hidden sm:inline">·</span>
              <span className="flex items-center gap-1.5 text-center sm:text-left justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#92CC64] shrink-0" />
                <span>{isEn ? 'Actionable Code Backlog' : 'Feuille de route technique directement applicable'}</span>
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

