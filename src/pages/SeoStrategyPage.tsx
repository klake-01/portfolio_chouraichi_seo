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
  HelpCircle, 
  ChevronDown,
  Layers,
  FileCheck2,
  Workflow,
  ExternalLink,
  EyeOff,
  AlertTriangle,
  UserX,
  TrendingDown,
  Gauge,
  Compass,
  Check,
  Calculator,
  Sparkles
} from 'lucide-react';
import { Language } from '../data/portfolioData';
import { Button } from '../components/ui/Button';
import { SeoHeroVisual } from '../components/SeoHeroVisual';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface SeoStrategyPageProps {
  lang: Language;
  onNavigate: (path: string) => void;
  onOpenContact: () => void;
}

export const SeoStrategyPage: React.FC<SeoStrategyPageProps> = ({
  lang,
  onNavigate,
  onOpenContact,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

    const isEn = lang === 'en';
  const bookingPath = isEn ? '/en/book-a-call/' : '/book-a-call/';
  const pricingPath = isEn ? '/en/pricing/' : '/pricing/';

  // Scroll Reveal triggers for choreographed entrance motion
  const { ref: statsRef, isVisible: statsVisible } = useScrollReveal<HTMLDivElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: bottlenecksRef, isVisible: bottlenecksVisible } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: deliverablesRef, isVisible: deliverablesVisible } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: methodologyRef, isVisible: methodologyVisible } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: pricingAnchorRef, isVisible: pricingAnchorVisible } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: siblingsRef, isVisible: siblingsVisible } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: faqRef, isVisible: faqVisible } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: ctaRef, isVisible: ctaVisible } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });

  const content = {
    h1: isEn 
      ? 'Scale your organic search visibility and capture qualified international demand.'
      : 'Expert SEO au Maroc : Améliorez Durablement Votre Référencement sur Google',
    heroSubtitle: isEn
      ? 'I am Yassine CHOURAICHI, an independent SEO consultant and web developer. I partner with growth-focused businesses, SaaS companies, and international brands to transform organic search presence into a compounding commercial revenue pipeline.'
      : 'Améliorez votre référencement naturel au Maroc avec Yassine CHOURAICHI, expert SEO et ingénieur web. Audit forensique, SEO technique, local, e-commerce, GEO/IA et accompagnement orienté ROI sur Google.ma.',
    ctaPrimary: isEn ? 'Schedule a Strategic Consultation' : 'Discutons de votre stratégie SEO',
    ctaSecondary: isEn ? 'Explore Our 4-Phase Method' : 'Découvrir notre méthode 4 phases',
    
    // Core KPIs
    stats: [
      { 
        value: '+184%', 
        label: isEn ? 'Average Organic Traffic Growth' : 'Croissance Moyenne du Trafic Organique',
        sub: isEn ? 'Measured across 9 months of active consulting' : 'Constatée sur 9 mois d’accompagnement continu',
        badge: isEn ? 'Search Console Benchmark' : 'Search Console Audité'
      },
      { 
        value: '+76%', 
        label: isEn ? 'Increase in Qualified Client Inquiries' : 'Hausse des Demandes Commerciales Qualifiées',
        sub: isEn ? 'High-intent commercial and transactional queries' : 'Formulaires de devis et prises de contact directes',
        badge: isEn ? 'Qualified Inbound Leads' : 'Demandes Commerciales'
      },
      { 
        value: '98/100', 
        label: isEn ? 'Google Core Web Vitals Performance' : 'Score de Performance Core Web Vitals',
        sub: isEn ? 'Instant mobile load and zero layout shift' : 'Affichage instantané sans blocage d’indexation',
        badge: isEn ? 'Lighthouse & CWV Score' : 'Lighthouse 95+ Garanti'
      },
    ],

    // Bottlenecks
    bottlenecksTag: isEn ? 'OBSTACLES & DIAGNOSTIC' : 'DIAGNOSTIC DES BLOCAGES',
    bottlenecksTitle: isEn ? 'Common Bottlenecks Holding Back Your Search Growth' : 'Les Freins Réels qui Bloquent Votre Visibilité sur Google',
    bottlenecksDesc: isEn
      ? 'Many ambitious brands invest substantial capital into digital presence yet remain invisible to qualified buyers.'
      : 'De nombreuses entreprises investissent des ressources importantes sans jamais capter le trafic qualifié de leur secteur.',
    bottlenecks: [
      {
        num: '01',
        icon: EyeOff,
        title: isEn ? 'Invisible on Commercial Intent Queries' : 'Invisibilité sur les Requêtes Commerciales Clés',
        desc: isEn
          ? 'Your pages rank for low value informational terms while competitors capture buyers actively searching to hire or purchase.'
          : 'Votre site apparaît sur des termes génériques sans intention d’achat pendant que vos concurrents captent les clients prêts à commander.',
        impact: isEn ? 'Loss of high-margin commercial inquiries to faster competitors' : 'Perte directe de clients qualifiés au profit de concurrents mieux positionnés'
      },
      {
        num: '02',
        icon: AlertTriangle,
        title: isEn ? 'Technical Debt & Crawl Traps' : 'Dette Technique et Blocages d’Indexation',
        desc: isEn
          ? 'Slow load speeds, bloated JavaScript frameworks, and poor internal linking prevent search engine bots from discovering critical pages.'
          : 'Des lenteurs techniques, un rendu JavaScript mal géré et un gaspillage du budget d’exploration freinent l’indexation de vos pages prioritaires.',
        impact: isEn ? 'Crawl budget waste and indexation delays on high value URLs' : 'Gaspillage du crawl budget et retards d’indexation sur vos pages rentables'
      },
      {
        num: '03',
        icon: UserX,
        title: isEn ? 'Agency Overhead & Junior Delegation' : 'Omission d’Agence et Manque d’Exécution Directe',
        desc: isEn
          ? 'Traditional agencies hand off accounts to junior staff, delivering theoretical PDF tickets with zero direct engineering execution.'
          : 'Les agences traditionnelles sous-traitent souvent l’exécution à des profils juniors sans compétences pour intervenir directement dans le code source.',
        impact: isEn ? 'Theoretical audits left unresolved without code implementation' : 'Recommandations théoriques non implémentées et inertie technique'
      },
      {
        num: '04',
        icon: TrendingDown,
        title: isEn ? 'Traffic Without Business Inbound Pipeline' : 'Trafic de Vanité Sans Retombées Commerciales',
        desc: isEn
          ? 'High impression counts that fail to translate into demos, consultation requests, or measurable commercial revenue.'
          : 'Des courbes de trafic artificielles qui ne génèrent ni appels téléphoniques ni demandes de devis ni croissance du chiffre d’affaires.',
        impact: isEn ? 'Zero commercial pipeline from unqualified non-transactional traffic' : 'Trafic sans conversion et absence de retombées économiques concrètes'
      }
    ],

    // Deliverables
    deliverablesTag: isEn ? 'ENGINEERING SCOPE' : 'FEUILLE DE ROUTE OPÉRATIONNELLE',
    deliverablesTitle: isEn ? 'Comprehensive Service Architecture & Deliverables' : 'Périmètre d’Intervention et Livrables Concrets',
    deliverablesSubtitle: isEn
      ? 'Every engagement is structured around concrete, measurable technical and semantic milestones.'
      : 'Chaque collaboration repose sur une feuille de route rigoureuse avec des livrables opérationnels précis.',
    deliverables: [
      {
        icon: Search,
        num: '01',
        title: isEn ? 'Forensic SEO Diagnostic & Technical Audit' : 'Audit Approfondi et Diagnostic des Freins',
        desc: isEn
          ? 'Complete investigation of crawl logs, canonical hygiene, indexation coverage, and Core Web Vitals to uncover root causes.'
          : 'Analyse chirurgicale de votre écosystème : crawl des robots, indexabilité, vitesse d’affichage et cartographie de la concurrence.',
        bullets: isEn
          ? ['Actionable technical report', 'Crawl budget map']
          : ['Rapport d’audit actionnable', 'Cartographie du crawl budget']
      },
      {
        icon: TrendingUp,
        num: '02',
        title: isEn ? 'Intent-Driven Keyword & Topic Architecture' : 'Recherche de Mots-Clés et Ciblage Intentionnel',
        desc: isEn
          ? 'Systematic mapping of commercial, transactional, and informational queries into cohesive topical authority clusters.'
          : 'Sélection des requêtes prioritaires à fort taux de conversion et structuration de cocons sémantiques interconnectés.',
        bullets: isEn
          ? ['Transactional query matrix', 'Semantic topical clusters']
          : ['Matrice de requêtes d’achat', 'Architecture de cocons sémantiques']
      },
      {
        icon: Code2,
        num: '03',
        title: isEn ? 'Direct Frontend & Schema.org Implementation' : 'Optimisation Technique et Balisage Schema.org',
        desc: isEn
          ? 'Code-level implementation of JSON-LD structured data, responsive layout tuning, and render-blocking script elimination.'
          : 'Intégration directe des données structurées, accélération du rendu JavaScript et suppression des éléments bloquants.',
        bullets: isEn
          ? ['JSON-LD structured data', 'JavaScript render optimization']
          : ['Balisage JSON-LD Schema.org', 'Fluidité Core Web Vitals']
      },
      {
        icon: Layers,
        num: '04',
        title: isEn ? 'Topical Authority Content Engineering' : 'Stratégie de Contenus et Autorité Thématique',
        desc: isEn
          ? 'Authoritative content specifications satisfying user intent comprehensively without thin or keyword-stuffed copy.'
          : 'Création de pages d’atterrissage à forte valeur ajoutée répondant précisément aux interrogations des décideurs de votre secteur.',
        bullets: isEn
          ? ['High intent landing pages', 'E-E-A-T editorial standards']
          : ['Pages piliers haute conversion', 'Normes éditoriales E-E-A-T']
      },
      {
        icon: BarChart3,
        num: '05',
        title: isEn ? 'Pipeline Analytics & Transparent KPI Reporting' : 'Suivi Personnalisé et Mesure des Conversions',
        desc: isEn
          ? 'Custom Google Search Console and analytics dashboards tracking organic revenue, lead volume, and ranking milestones.'
          : 'Tableaux de bord clairs basés sur Google Search Console et analytics pour mesurer l’impact réel sur vos objectifs commerciaux.',
        bullets: isEn
          ? ['Search Console telemetry', 'Monthly business reviews']
          : ['Télémétrie Search Console', 'Points réguliers de conversion']
      },
      {
        icon: ShieldCheck,
        num: '06',
        title: isEn ? 'Algorithmic Safe White-Hat Governance' : 'Pérennité et Conformité Algorithmique Google',
        desc: isEn
          ? 'Strict adherence to Google Search Essentials and E-E-A-T guidelines to ensure rankings withstand algorithmic shifts.'
          : 'Application stricte des directives officielles pour consolider vos acquis et protéger votre investissement dans la durée.',
        bullets: isEn
          ? ['Google guidelines compliance', 'Zero penalty protection']
          : ['Directives Google officielles', 'Sécurisation pérenne des acquis']
      }
    ],

    // Methodology
    methodTag: isEn ? 'STRUCTURED EXECUTION' : 'MÉTHODOLOGIE OPÉRATIONNELLE',
    methodTitle: isEn ? 'Our 4-Phase Operational Methodology' : 'Une Méthode Éprouvée en Quatre Phases',
    methodSubtitle: isEn
      ? 'A structured engineering process designed for predictable organic search results.'
      : 'Un déroulement méthodique pour aligner chaque action technique sur vos priorités d’entreprise.',
    phases: [
      {
        num: '01',
        title: isEn ? 'Discovery & Deep Diagnostic' : 'Découverte et Diagnostic',
        desc: isEn
          ? 'We analyze your commercial goals, target audience, profit margins, and conduct an exhaustive audit of your current digital assets.'
          : 'Compréhension de votre modèle économique, étude des marges prioritaires et audit complet des blocages techniques de votre site.',
        deliverable: isEn ? 'Technical audit & Bottleneck map' : 'Audit technique & Cartographie des freins'
      },
      {
        num: '02',
        title: isEn ? 'Strategy & Prioritized Roadmap' : 'Stratégie et Plan d’Action Priorisé',
        desc: isEn
          ? 'We formulate a high impact roadmap categorized by immediate commercial return, architectural fixes, and content expansion.'
          : 'Élaboration d’une feuille de route ordonnée selon l’impact commercial et la complexité technique pour générer des gains rapides.',
        deliverable: isEn ? 'Prioritized quarterly roadmap' : 'Feuille de route trimestrielle priorisée'
      },
      {
        num: '03',
        title: isEn ? 'Technical Execution & Deployment' : 'Déploiement et Optimisations Techniques',
        desc: isEn
          ? 'Hands-on implementation of on-page enhancements, structured data, Core Web Vitals acceleration, and semantic content updates.'
          : 'Intervention directe dans le code, balisage Schema.org, refactorisation du maillage interne et publication des pages prioritaires.',
        deliverable: isEn ? 'Direct code updates & Content rollout' : 'Intervention code & Déploiement contenus'
      },
      {
        num: '04',
        title: isEn ? 'Continuous Iteration & Growth' : 'Mesure et Amélioration Continue',
        desc: isEn
          ? 'Ongoing performance monitoring, crawl analysis, algorithm adaptation, and conversion rate optimization to scale revenue.'
          : 'Analyse hebdomadaire des positions, adaptation aux mises à jour Google et optimisation continue du taux de conversion des visiteurs.',
        deliverable: isEn ? 'Weekly telemetry & Continuous tuning' : 'Télémétrie Search Console & Ajustements'
      }
    ],

    // Sibling services
    siblingsTag: isEn ? 'COMPLEMENTARY SERVICES' : 'SYNERGIES STRATÉGIQUES',
    siblingsTitle: isEn ? 'Explore Related Specialized Capabilities' : 'Expertises Complémentaires Liées',
    siblingsSubtitle: isEn
      ? 'Discover specialized services engineered to reinforce your digital search and software foundation.'
      : 'Consultez nos prestations ciblées pour approfondir chaque volet de votre écosystème web.',
    siblings: [
      {
        icon: Search,
        title: isEn ? 'Comprehensive SEO Audit' : 'Audit SEO au Maroc',
        url: isEn ? '/en/seo/seo-audit/' : '/seo/audit-seo/',
        desc: isEn ? 'In-depth technical, semantic, and competitive evaluation with an actionable roadmap.' : 'Diagnostic complet de vos positions Google, de la technique et des opportunités inexploitées.'
      },
      {
        icon: Zap,
        title: isEn ? 'Technical SEO & Performance' : 'SEO Technique et Performance Web',
        url: isEn ? '/en/seo/technical-seo/' : '/seo/referencement-technique/',
        desc: isEn ? 'Crawl budget optimization, JavaScript rendering solutions, and Core Web Vitals 90+ speeds.' : 'Résolution des freins d’indexation, optimisation du crawl Googlebot et vitesse d’affichage.'
      },
      {
        icon: Code2,
        title: isEn ? 'Bespoke Web Development' : 'Développement Web sur Mesure',
        url: isEn ? '/en/web-development/custom-development/' : '/web-development/custom-development/',
        desc: isEn ? 'Modern React and TypeScript web engineering crafted with zero runtime bloat and native speed.' : 'Conception de plateformes web réactives et rapides en React et TypeScript adaptées à vos besoins.'
      },
      {
        icon: BarChart3,
        title: isEn ? 'SEO Retainers & Pricing' : 'Tarifs et Forfaits d’Accompagnement',
        url: isEn ? '/en/pricing/' : '/pricing/',
        desc: isEn ? 'Transparent consulting packages structured for measurable return on investment.' : 'Grille tarifaire claire et forfaits dimensionnés pour votre retour sur investissement.'
      }
    ],

    // FAQs
    faqTag: isEn ? 'FREQUENT QUESTIONS' : 'FOIRE AUX QUESTIONS',
    faqTitle: isEn ? 'Frequently Asked Questions' : 'Questions Fréquentes sur l’Accompagnement SEO',
    faqs: [
      {
        q: isEn ? 'What is the expected timeframe for measurable SEO impact?' : 'Quels sont les délais pour constater des résultats mesurables ?',
        a: isEn 
          ? 'Technical indexation enhancements and crawl improvements typically register within 4 to 8 weeks. Substantial organic traffic growth and qualified commercial inquiries generally accelerate between months 3 and 6 as topical authority compounds.'
          : 'Les premières améliorations sur l’indexation et le passage des robots se manifestent généralement entre 4 et 8 semaines. Une progression solide du trafic organique et des demandes qualifiées s’établit entre 3 et 6 mois à mesure que l’autorité thématique s’installe.'
      },
      {
        q: isEn ? 'How does your consulting differ from a traditional agency?' : 'En quoi votre approche diffère-t-elle de celle d’une agence classique ?',
        a: isEn
          ? 'You work directly with a senior specialist who combines high-level search strategy with full-stack frontend engineering capabilities. There are no account managers, no junior delegation, and zero generic automated report decks.'
          : 'Vous collaborez directement avec un spécialiste senior qui maîtrise à la fois la stratégie SEO et le développement informatique. Aucun intermédiaire, aucune sous-traitance à des juniors et des actions concrètes directement déployées.'
      },
      {
        q: isEn ? 'Do you guarantee number one rankings on Google?' : 'Garantissez-vous la première position sur Google ?',
        a: isEn
          ? 'No ethical SEO professional guarantees specific ranking positions, as Google search algorithms remain external and dynamic. We guarantee proven engineering methods, data-informed execution, and full compliance with search quality guidelines.'
          : 'Aucun professionnel sérieux ne peut garantir une première place sur Google car les algorithmes demeurent la propriété exclusive du moteur de recherche. En revanche, nous garantissons une rigueur technique absolue et une méthodologie éprouvée axée sur votre rentabilité.'
      },
      {
        q: isEn ? 'Can you optimize modern JavaScript frameworks like React and Vite?' : 'Pouvez-vous optimiser des sites conçus avec React et Vite ?',
        a: isEn
          ? 'Yes. As a software developer, I specialize in resolving client-side rendering bottlenecks, configuring static pre-rendering pipelines, and ensuring Googlebot effortlessly accesses your content without hydration latency.'
          : 'Absolument. En tant que développeur web, j’interviens directement pour résoudre les problématiques de rendu côté client, configurer le pré-rendu statique et garantir une indexation parfaite sans temps d’attente pour les robots.'
      },
      {
        q: isEn ? 'What deliverables do I receive during the engagement?' : 'Quels livrables sont fournis durant l’accompagnement ?',
        a: isEn
          ? 'You receive comprehensive audit documentation, keyword mapping matrices, direct code updates or specifications, content briefs, and monthly conversion analytics reviews.'
          : 'Vous disposez d’audits techniques complets, de plans de mot-clés détaillés, d’interventions directes dans votre code, de recommandations éditoriales et d’un tableau de bord de suivi régulier orienté conversions.'
      }
    ],

    // Final CTA
    ctaBoxTag: isEn ? 'DIRECT SENIOR STRATEGY AUDIT' : 'CONSULTATION STRATÉGIQUE DIRECTE',
    ctaBoxDesc: isEn
      ? 'Schedule a direct strategic consultation with Yassine Chouraichi. We will analyze your current performance and identify the highest impact opportunities.'
      : 'Échangeons directement sur votre projet avec Yassine Chouraichi. Nous analyserons votre visibilité actuelle et identifierons vos opportunités de croissance les plus rentables.',
    ctaBoxButton: isEn ? 'Schedule a Discovery Session' : 'Demander un diagnostic personnalisé'
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#171916] flex flex-col font-sans">
      {/* 1. Breadcrumb Navigation */}
      <nav 
        aria-label="Fil d'ariane" 
        className="max-w-6xl mx-auto w-full px-6 sm:px-8 py-1.5 sm:py-2 text-xs text-[#525650]"
      >
        <ol className="flex items-center gap-2 flex-wrap">
          <li>
            <a 
              href={isEn ? '/en/' : '/'} 
              onClick={(e) => { e.preventDefault(); onNavigate(isEn ? '/en/' : '/'); }} 
              className="hover:text-[#171916] transition-colors cursor-pointer"
            >
              {isEn ? 'Home' : 'Accueil'}
            </a>
          </li>
          <li aria-hidden="true" className="text-[#6E736B]">/</li>
          <li>
            <span className="text-[#276A3C] font-semibold">
              {isEn ? 'Services SEO' : 'Expertise SEO & Stratégie'}
            </span>
          </li>
        </ol>
      </nav>

      {/* 2. Hero Section: High Impact 2-Column Responsive Layout */}
      <section className="relative px-4 sm:px-6 lg:px-8 pt-2 pb-12 md:pt-4 md:pb-16 max-w-7xl mx-auto w-full overflow-hidden lg:overflow-visible">
        {/* Background Subtle Ambient Glow */}
        <div
          className="absolute top-1/3 right-1/4 w-[540px] h-[540px] bg-[#92CC64]/12 rounded-full blur-3xl pointer-events-none -z-10"
          aria-hidden="true"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Heading with Word Coloring & High-Conversion Actions */}
          <div className="lg:col-span-6 flex flex-col items-start">
            {/* Visual pill badge removed for clean executive presence */}

            {/* High Impact Colored Title */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[3.1rem] font-extrabold tracking-tight text-[#171916] leading-[1.12] mb-5 text-balance">
              {isEn ? (
                <>
                  Scale your{' '}
                  <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">
                    organic search visibility
                  </span>{' '}
                  and capture{' '}
                  <span className="relative inline-block sm:whitespace-nowrap">
                    <span className="relative z-10 text-[#171916]">qualified international demand.</span>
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
                  Expert SEO au Maroc :{' '}
                  <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">
                    Améliorez Durablement
                  </span>{' '}
                  Votre{' '}
                  <span className="relative inline-block sm:whitespace-nowrap">
                    <span className="relative z-10 text-[#171916]">Référencement sur Google.</span>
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

            <p className="text-base sm:text-lg text-[#525650] leading-relaxed mb-7 max-w-xl">
              {content.heroSubtitle}
            </p>

            {/* Conversion Actions with Optimized Secondary Button (Responsive Wrapping) */}
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5 w-full sm:w-auto mb-7">
              <Button
                variant="primary"
                size="lg"
                withGlow={true}
                icon={<ArrowRight className="w-4 h-4 text-[#171916]" strokeWidth={2.4} />}
                iconPosition="right"
                iconAnimation="horizontal"
                href={bookingPath}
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
                {isEn ? 'Explore Pricing & Packages' : 'Consulter les tarifs et forfaits'}
              </Button>
            </div>

            {/* 3 Executive Trust Micro Indicators */}
            <div className="pt-4 border-t border-[#E8EAE5] w-full grid grid-cols-3 gap-3 text-left">
              <div>
                <span className="block text-xs font-bold text-[#171916]">
                  {isEn ? 'Direct Senior Expert' : 'Expert Senior Direct'}
                </span>
                <span className="text-[11px] text-[#525650]">
                  {isEn ? 'Zero junior delegation' : 'Sans sous-traitance'}
                </span>
              </div>
              <div>
                <span className="block text-xs font-bold text-[#171916]">
                  {isEn ? 'Code-Level Changes' : 'Intervention au Code'}
                </span>
                <span className="text-[11px] text-[#525650]">
                  {isEn ? 'React, TS & Core Vitals' : 'React, TS & Web Vitals'}
                </span>
              </div>
              <div>
                <span className="block text-xs font-bold text-[#171916]">
                  {isEn ? 'Compounding ROI' : 'Rentabilité Pérenne'}
                </span>
                <span className="text-[11px] text-[#525650]">
                  {isEn ? 'Measured business pipelines' : 'Trafic transactionnel'}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: 3D SEO Analytics Visual with Ambient Green Blobs & Motion */}
          <div className="lg:col-span-6 flex items-center justify-center lg:justify-end w-full">
            <SeoHeroVisual lang={lang} />
          </div>
        </div>

        {/* 3. Proof Stats Grid (Clean Minimalist Radix / Shadcn Style) */}
        <div ref={statsRef} className="relative mt-12 lg:mt-16 pt-10 border-t border-[#E8EAE5]">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
            {content.stats.map((stat, idx) => {
              const StatIcon = idx === 0 ? TrendingUp : idx === 1 ? BarChart3 : Gauge;
              return (
                <div 
                  key={idx}
                  style={{ transitionDelay: `${idx * 80}ms` }}
                  className={`bg-white p-6 sm:p-7 rounded-2xl border border-[#E8EAE5] shadow-xs hover:border-[#92CC64] hover:-translate-y-1.5 hover:shadow-[0_16px_36px_rgba(23,25,22,0.06)] transition-all duration-300 flex flex-col justify-between group ${
                    statsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F1F2EE] text-[#525650] text-xs font-mono font-medium border border-[#E8EAE5] group-hover:border-[#C8E5B4] group-hover:bg-[#EBF6E4] group-hover:text-[#276A3C] transition-colors">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                        {stat.badge}
                      </span>
                      <div className="w-8 h-8 rounded-lg bg-[#F7F8F5] border border-[#E8EAE5] flex items-center justify-center group-hover:border-[#C8E5B4] group-hover:bg-[#EBF6E4] transition-colors">
                        <StatIcon className="w-4 h-4 text-[#70756D] group-hover:text-[#276A3C] transition-colors" />
                      </div>
                    </div>

                    <div className="font-display font-extrabold text-3xl sm:text-4xl text-[#171916] tracking-tight mb-2 tabular-nums">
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
      </section>

      {/* 4. Client Bottlenecks Section: Rich Diagnostics & Contrast */}
      <section ref={bottlenecksRef} className="bg-white py-16 md:py-24 border-y border-[#E8EAE5] relative overflow-hidden">
        {/* Subtle Ambient Dot Grid */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.25]"
          style={{
            backgroundImage: `radial-gradient(#171916 0.75px, transparent 0.75px)`,
            backgroundSize: '32px 32px',
          }}
          aria-hidden="true"
        />

        {/* Ambient mint glow */}
        <div
          className="absolute top-1/4 right-10 w-96 h-96 bg-[#92CC64]/10 rounded-full blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="max-w-6xl mx-auto px-6 sm:px-8 relative z-10">
          <div className={`max-w-2xl mb-12 transition-all duration-700 ease-out ${
            bottlenecksVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-bold uppercase tracking-wider mb-4 shadow-xs">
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
                  style={{ transitionDelay: `${idx * 90}ms` }}
                  className={`p-6 sm:p-7 rounded-2xl bg-[#FAFAF8] border border-[#E8EAE5] hover:border-[#92CC64] hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(23,25,22,0.05)] transition-all duration-300 flex flex-col justify-between group ${
                    bottlenecksVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-mono text-xs font-bold text-[#276A3C] bg-[#EBF6E4] px-2.5 py-1 rounded-md border border-[#C8E5B4]">
                        {item.num}
                      </span>
                      <div className="w-8 h-8 rounded-lg bg-white border border-[#E8EAE5] text-[#525650] flex items-center justify-center group-hover:border-[#92CC64] group-hover:text-[#171916] transition-colors shadow-2xs">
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

      {/* 5. Deliverables Section: 6 High-Value Engineering Deliverables */}
      <section ref={deliverablesRef} className="py-16 md:py-24 max-w-6xl mx-auto px-6 sm:px-8 relative overflow-hidden">
        {/* Subtle Ambient Glow */}
        <div
          className="absolute top-1/3 left-10 w-80 h-80 bg-[#92CC64]/10 rounded-full blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className={`max-w-2xl mb-12 relative z-10 transition-all duration-700 ease-out ${
          deliverablesVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-bold uppercase tracking-wider mb-4 shadow-xs">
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
                style={{ transitionDelay: `${idx * 60}ms` }}
                className={`bg-white p-6 sm:p-7 rounded-2xl border border-[#E8EAE5] shadow-xs hover:border-[#92CC64] hover:shadow-[0_16px_36px_rgba(23,25,22,0.06)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group ${
                  deliverablesVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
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

      {/* 6b. Investment Transparency Contextual Anchor (Enhanced UI / UX & Magnetic Animations) */}
      <section ref={pricingAnchorRef} className="py-12 md:py-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className={`relative rounded-3xl overflow-hidden border border-[#D5E8CB] hover:border-[#92CC64] bg-gradient-to-br from-[#FAFAF8] via-white to-[#F2F8EE] p-4 sm:p-8 md:p-12 shadow-[0_12px_40px_rgba(39,106,60,0.06)] hover:shadow-[0_20px_50px_rgba(39,106,60,0.12)] transition-all duration-700 ease-out group ${
          pricingAnchorVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}>
          {/* Subtle Ambient Radial Lighting Flares */}
          <div className="absolute -top-24 -right-24 w-80 h-80 bg-[#92CC64]/15 rounded-full blur-3xl pointer-events-none group-hover:scale-125 group-hover:bg-[#92CC64]/25 transition-all duration-500" />
          <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-[#276A3C]/5 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-3xl">
              {/* Header Badges: Category Pill + Standout Entry Price Tag */}
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <div className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-wider shadow-2xs max-w-full">
                  <span className="w-2 h-2 rounded-full bg-[#7DB950] animate-pulse shrink-0" />
                  <span className="truncate">
                    {isEn ? 'Investment & Pricing Transparency' : 'Investissement & Transparence Tarifaire'}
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
                {isEn ? 'Predictable SEO Retainers Starting from 1,500 DH' : 'Des Forfaits d’Accompagnement dès 1 500 DH'}
              </h3>

              {/* Contextual Copy with Internal Anchor Link */}
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed mb-6">
                {isEn ? (
                  <>
                    Our consulting models adapt to your business maturity, from express local audits to multi-country scale. You can{' '}
                    <a
                      href={pricingPath}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(pricingPath);
                      }}
                      className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] decoration-2 transition-colors cursor-pointer"
                    >
                      review our SEO consulting pricing
                    </a>{' '}
                    or calculate an indicative bracket before booking your consultation.
                  </>
                ) : (
                  <>
                    Nos formules s’adaptent à la taille de votre structure, du diagnostic express à l’expansion internationale. Vous pouvez{' '}
                    <a
                      href={pricingPath}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(pricingPath);
                      }}
                      className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] decoration-2 transition-colors cursor-pointer"
                    >
                      consulter les tarifs SEO
                    </a>{' '}
                    ou estimer votre budget avant d’échanger avec notre consultant.
                  </>
                )}
              </p>

              {/* 3 Executive Micro Reassurance Pills */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/95 border border-[#E8EAE5] text-[11px] sm:text-xs font-semibold text-[#171916] shadow-2xs group-hover:border-[#C8E5B4] transition-colors max-w-full">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#276A3C] shrink-0" />
                  <span className="truncate">{isEn ? 'Fixed transparent scopes' : 'Grille tarifaire sans frais cachés'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/95 border border-[#E8EAE5] text-[11px] sm:text-xs font-semibold text-[#171916] shadow-2xs group-hover:border-[#C8E5B4] transition-colors max-w-full">
                  <Calculator className="w-3.5 h-3.5 text-[#276A3C] shrink-0" />
                  <span className="truncate">{isEn ? 'Interactive cost estimator' : 'Simulateur budgétaire immédiat'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/95 border border-[#E8EAE5] text-[11px] sm:text-xs font-semibold text-[#171916] shadow-2xs group-hover:border-[#C8E5B4] transition-colors max-w-full">
                  <Sparkles className="w-3.5 h-3.5 text-[#276A3C] shrink-0" />
                  <span className="truncate">{isEn ? 'Free 30-min strategy audit' : 'Consultation offerte (30 min)'}</span>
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
                icon={<ArrowRight className="w-4 h-4 text-[#171916] shrink-0" />}
                iconPosition="right"
                iconAnimation="horizontal"
                className="w-full sm:w-auto max-w-full text-xs sm:text-sm md:text-[15px] px-4 sm:px-7 h-auto min-h-[48px] sm:h-14 py-3 sm:py-0 whitespace-normal sm:whitespace-nowrap text-center leading-snug shadow-md hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer justify-center"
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

      {/* 7. Strategic Sibling Links: High-Engagement Previews */}
      <section ref={siblingsRef} className="py-16 md:py-24 max-w-6xl mx-auto px-6 sm:px-8 relative">
        <div className={`max-w-2xl mb-12 transition-all duration-700 ease-out ${
          siblingsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-bold uppercase tracking-wider mb-4 shadow-xs">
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
                style={{ transitionDelay: `${idx * 75}ms` }}
                className={`bg-white p-7 sm:p-8 rounded-3xl border border-[#E8EAE5] hover:border-[#92CC64] shadow-[0_4px_20px_rgba(23,25,22,0.03)] hover:shadow-[0_16px_40px_rgba(146,204,100,0.15)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group cursor-pointer relative overflow-hidden ${
                  siblingsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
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

      {/* 7.5 FR Mother Hub SERP Blueprint: 5 Levers, 4 Moroccan SEO Errors, 8 Child Silos & FAQ */}
      {!isEn && (
        <>
          {/* 5 Concrete Levers to Improve Google Rankings in Morocco */}
          <section className="py-16 md:py-20 bg-white border-y border-[#E8EAE5]">
            <div className="max-w-6xl mx-auto px-6 sm:px-8">
              <div className="max-w-3xl mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-bold uppercase tracking-wider mb-4">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                  <span>FEUILLE DE ROUTE GOOGLE.MA</span>
                </div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-4">
                  5 Leviers Concrets pour Améliorer Votre Référencement sur Google au Maroc
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Améliorer son référencement naturel au Maroc demande une exécution méthodique adaptée aux comportements de recherche sur Google.ma, à la vitesse 4G mobile et à la concurrence sectorielle à Casablanca, Rabat et Marrakech.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  {
                    step: '01',
                    title: 'Cartographier l’Intention sur Google.ma (FR / EN / AR)',
                    desc: 'Identifier les requêtes transactionnelles à forte valeur commerciale utilisées au Maroc (services B2B, immobilier, santé, tourisme, e-commerce) et attribuer un mot-clé principal unique à chaque URL pour éviter toute cannibalisation.',
                  },
                  {
                    step: '02',
                    title: 'Assainir le Socle Technique & les Core Web Vitals 4G',
                    desc: 'Éliminer les erreurs de crawl, les boucles de redirection et les balises canonical mal configurées tout en optimisant le LCP sous 2,5s sur mobile 4G afin que Googlebot indexe et valorise chaque page stratégique.',
                  },
                  {
                    step: '03',
                    title: 'Bâtir une Architecture en Cocons Sémantiques',
                    desc: 'Relier vos pages piliers, pages services et articles de fond par un maillage interne cohérent qui concentre l’autorité sur vos pages commerciales et répond précisément aux attentes de vos prospects.',
                  },
                  {
                    step: '04',
                    title: 'Activer le SEO Local (Maps) & le GEO (Réponses IA)',
                    desc: 'Optimiser votre fiche Google Business Profile, vos citations locales NAP et vos données structurées JSON-LD (Service, FAQPage, LocalBusiness) pour apparaître dans le Pack Local et être cité par Google AI Overviews et ChatGPT.',
                  },
                  {
                    step: '05',
                    title: 'Piloter par la Donnée Search Console (30 / 90 Jours)',
                    desc: 'Suivre chaque mois vos impressions, CTR, positions moyennes et conversions réelles dans Google Search Console pour renforcer les pages proches du Top 3 et éliminer les investissements improductifs.',
                  },
                ].map((lever) => (
                  <div
                    key={lever.step}
                    className="bg-[#FAFAF8] p-6 sm:p-7 rounded-3xl border border-[#E8EAE5] flex flex-col justify-between"
                  >
                    <div>
                      <span className="inline-block font-mono text-xs font-bold text-[#276A3C] bg-[#EBF6E4] border border-[#C8E5B4] px-2.5 py-1 rounded-lg mb-4">
                        Étape {lever.step}
                      </span>
                      <h3 className="text-lg font-bold text-[#171916] mb-2.5">
                        {lever.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">
                        {lever.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 4 Common Errors Blocking Moroccan Sites on Google */}
          <section className="py-16 md:py-20 max-w-6xl mx-auto px-6 sm:px-8">
            <div className="max-w-3xl mb-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-bold uppercase tracking-wider mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                <span>DIAGNOSTIC TERRAIN MAROC</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-4">
                Les 4 Erreurs qui Freinent le Plus les Sites Marocains sur Google
              </h2>
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                Avant de produire de nouveaux contenus ou d’acheter des liens, corriger ces quatre blocages débloque souvent 60 % du potentiel organique dormant d’un site d’entreprise au Maroc.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  title: '1. Cannibalisation entre Pages Services & Articles',
                  desc: 'Plusieurs URLs ciblent le même mot-clé (« agence seo », « création site web »), diluant vos signaux d’autorité et empêchant Google de positionner votre page commerciale en première page.',
                },
                {
                  title: '2. Sites Lourds Non Optimisés pour le Mobile 4G',
                  desc: 'Images non compressées, constructeurs de pages surchargés et scripts bloquants dégradent l’expérience mobile — or plus de 75 % des recherches au Maroc s’effectuent sur smartphone.',
                },
                {
                  title: '3. Contenus Génériques IA Sans Preuve Métier',
                  desc: 'Des textes interchangeables copiés ou générés sans expertise locale (tarifs en DH, cas réels, spécificités marocaines) ne convertissent ni Google ni vos décideurs B2B.',
                },
                {
                  title: '4. Absence de Pilotage Google Search Console & GA4',
                  desc: 'Piloter son SEO sans suivre les requêtes exactes qui génèrent des impressions et des clics conduit à optimiser les mauvaises pages pendant que des opportunités Page 1 restent inexploitées.',
                },
              ].map((err, idx) => (
                <div
                  key={idx}
                  className="bg-white p-6 sm:p-7 rounded-3xl border border-[#E8EAE5] shadow-[0_4px_20px_rgba(23,25,22,0.03)]"
                >
                  <h3 className="text-base sm:text-lg font-bold text-[#171916] mb-2">
                    {err.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">
                    {err.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Complete 8-Pillar SEO Hub Directory */}
          <section className="py-16 md:py-20 bg-white border-y border-[#E8EAE5]">
            <div className="max-w-6xl mx-auto px-6 sm:px-8">
              <div className="max-w-3xl mb-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-bold uppercase tracking-wider mb-4">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                  <span>HUB D’EXPERTISES SEO</span>
                </div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-4">
                  Nos 9 Piliers d’Expertise SEO au Maroc (Navigation par Besoin)
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Chaque problématique SEO dispose d’une page dédiée et d’une méthodologie éprouvée. Accédez directement au levier prioritaire pour votre site :
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {[
                  {
                    title: 'Audit SEO Complet',
                    url: '/seo/audit-seo/',
                    desc: 'Diagnostic forensique technique, sémantique et concurrentiel avec feuille de route priorisée P0/P1.',
                  },
                  {
                    title: 'SEO Technique & CWV',
                    url: '/seo/referencement-technique/',
                    desc: 'Crawl, indexation, rendu JavaScript/React, vitesse mobile et Core Web Vitals 95+.',
                  },
                  {
                    title: 'Mots-Clés & Contenu SEO',
                    url: '/seo/recherche-mots-cles-contenu/',
                    desc: 'Cartographie des intentions d’achat, architecture sémantique et contenus SEO orientés conversion.',
                  },
                  {
                    title: 'SEO Local & Google Maps',
                    url: '/seo/referencement-local/',
                    desc: 'Domination du Pack Local Google Maps à Casablanca, Rabat et Marrakech via Google Business Profile.',
                  },
                  {
                    title: 'SEO E-Commerce',
                    url: '/seo/seo-ecommerce/',
                    desc: 'Optimisation des catalogues Shopify, WooCommerce et PrestaShop, filtres à facettes et fiches produits.',
                  },
                  {
                    title: 'SEO International',
                    url: '/seo/seo-international/',
                    desc: 'Architecture multilingue FR/EN/AR, balises hreflang et conquête des marchés Europe, MENA et US.',
                  },
                  {
                    title: 'Consultant SEO Maroc',
                    url: '/seo/seo-maroc/',
                    desc: 'Accompagnement mensuel de proximité adapté au marché marocain et à la concurrence sur Google.ma.',
                  },
                  {
                    title: 'GEO & Recherche IA',
                    url: '/seo/geo-recherche-ia/',
                    desc: 'Visibilité dans Google AI Overviews, ChatGPT Search et Perplexity grâce aux entités et données structurées.',
                  },
                  {
                    title: 'Tarifs Consultant SEO',
                    url: '/seo/tarifs-consultant-seo/',
                    desc: 'Grille transparente en dirhams (DH) : audits ponctuels, sprints techniques et forfaits mensuels.',
                  },
                ].map((pillar) => (
                  <a
                    key={pillar.url}
                    href={pillar.url}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(pillar.url);
                    }}
                    className="bg-[#FAFAF8] p-5 rounded-2xl border border-[#E8EAE5] hover:border-[#92CC64] transition-all flex flex-col justify-between group cursor-pointer"
                  >
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-[#171916] group-hover:text-[#276A3C] mb-2">
                        {pillar.title}
                      </h3>
                      <p className="text-xs text-[#525650] leading-relaxed mb-4">
                        {pillar.desc}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#276A3C]">
                      <span>Explorer</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </a>
                ))}
              </div>

              <div className="mt-8 p-5 rounded-2xl bg-[#EBF6E4]/60 border border-[#C8E5B4] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <p className="text-xs sm:text-sm text-[#171916] leading-relaxed">
                  <strong>Ressource Technique :</strong> Vous gérez des paramètres d’URL, une pagination ou du contenu dupliqué ? Consultez notre guide complet sur la{' '}
                  <a
                    href="/blog/balise-canonical/"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/blog/balise-canonical/');
                    }}
                    className="font-bold text-[#276A3C] underline underline-offset-4 hover:text-[#171916] cursor-pointer"
                  >
                    balise canonical en SEO technique
                  </a>
                  .
                </p>
              </div>
              <div className="mt-8 pt-6 border-t border-[#E8EAE5] flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm">
                <a
                  href="/blog/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/blog/');
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#171916] hover:text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] decoration-2"
                >
                  <span>Consulter nos ressources et guides SEO pratiques</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#276A3C]" />
                </a>
                <a
                  href="/web-development/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/web-development/');
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#171916] hover:text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] decoration-2"
                >
                  <span>Découvrir notre pôle développement web SEO-first</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#276A3C]" />
                </a>
              </div>
            </div>
          </section>

          {/* Visible FAQ Section aligned with FAQPage JSON-LD */}
          <section ref={faqRef} className="py-16 md:py-20 max-w-4xl mx-auto px-6 sm:px-8 w-full">
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-bold uppercase tracking-wider mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                <span>QUESTIONS FRÉQUENTES SEO MAROC</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight">
                Questions Fréquentes sur le Référencement Naturel au Maroc
              </h2>
            </div>

            <div className="space-y-4">
              {[
                {
                  q: 'Quels sont les délais pour améliorer son référencement naturel au Maroc ?',
                  a: 'Les correctifs techniques et d’indexation produisent leurs premiers effets entre 4 et 8 semaines sur Google.ma. Une croissance durable du trafic qualifié et des demandes commerciales s’installe généralement entre 3 et 6 mois.',
                },
                {
                  q: 'En quoi votre approche diffère-t-elle d’une agence SEO classique au Maroc ?',
                  a: 'Vous collaborez directement avec un expert SEO senior également ingénieur web : pas d’intermédiaires ni de rapports automatisés, les correctifs techniques (Core Web Vitals, balises, schémas, pré-rendu) sont déployés directement dans votre code.',
                },
                {
                  q: 'Quels sont les tarifs d’un accompagnement SEO au Maroc ?',
                  a: 'Un audit SEO complet démarre à partir de 3 500 DH HT, et un accompagnement mensuel orienté ROI (technique, contenu, SEO local et reporting Google Search Console) débute dès 4 500 DH HT / mois selon la concurrence.',
                },
                {
                  q: 'Pouvez-vous optimiser un site React, Next.js, WordPress ou Shopify pour Google ?',
                  a: 'Oui. Nous intervenons aussi bien sur les architectures JavaScript modernes (React, Vite, Next.js avec pré-rendu) que sur WordPress, WooCommerce, Shopify et PrestaShop pour garantir une indexation parfaite.',
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-[#E8EAE5] p-6 shadow-[0_2px_12px_rgba(23,25,22,0.02)]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full flex items-center justify-between text-left gap-4 cursor-pointer"
                  >
                    <span className="text-base font-bold text-[#171916]">{item.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#276A3C] shrink-0 transition-transform ${
                        openFaq === idx ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <p className="mt-3 text-xs sm:text-sm text-[#525650] leading-relaxed">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {/* Complete 9-Pillar EN SEO Hub Directory */}
      {isEn && (
        <section className="py-16 md:py-20 bg-white border-y border-[#E8EAE5]">
          <div className="max-w-6xl mx-auto px-6 sm:px-8">
            <div className="max-w-3xl mb-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-bold uppercase tracking-wider mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                <span>SPECIALIZED SEO HUB DIRECTORY</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-4">
                9 Specialized SEO Engineering Disciplines
              </h2>
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                Every organic growth bottleneck has a dedicated engineering workflow. Navigate directly to the discipline your roadmap needs:
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                {
                  title: 'Forensic SEO Audit',
                  url: '/en/seo/seo-audit/',
                  desc: 'Manual crawl, log, semantic, and competitor gap diagnostics delivered with P0/P1 dev tickets.',
                },
                {
                  title: 'Technical SEO & Core Web Vitals',
                  url: '/en/seo/technical-seo/',
                  desc: 'JavaScript SSR/prerendering, crawl budget governance, Schema JSON-LD, and 95+ Lighthouse speed.',
                },
                {
                  title: 'Keyword Research & Content SEO',
                  url: '/en/seo/keyword-research-content/',
                  desc: 'Buyer-intent mapping, semantic clusters, and commercial content roadmaps built to rank Page 1.',
                },
                {
                  title: 'Local SEO & Google Maps',
                  url: '/en/seo/local-seo/',
                  desc: 'Google Business Profile optimization, NAP citations, and Map Pack dominance across target cities.',
                },
                {
                  title: 'E-Commerce SEO',
                  url: '/en/seo/ecommerce-seo/',
                  desc: 'Faceted navigation control, Product schema, and category hierarchy for Shopify & WooCommerce.',
                },
                {
                  title: 'International & Multilingual SEO',
                  url: '/en/seo/international-seo/',
                  desc: 'Reciprocal hreflang architecture and regional targeting across Europe, MENA, and North America.',
                },
                {
                  title: 'SEO Consultant in Morocco',
                  url: '/en/seo/seo-morocco/',
                  desc: 'Bilingual EN/FR/AR search growth tailored for businesses operating or expanding in Morocco.',
                },
                {
                  title: 'GEO & AI Search Visibility',
                  url: '/en/seo/geo-ai-search/',
                  desc: 'Entity authority and citation engineering for Google AI Overviews, ChatGPT Search, and Perplexity.',
                },
                {
                  title: 'SEO Consulting Pricing',
                  url: '/en/seo/consulting-pricing/',
                  desc: 'Transparent USD, EUR, and MAD packages for one-off audits, technical sprints, and monthly retainers.',
                },
              ].map((pillar) => (
                <a
                  key={pillar.url}
                  href={pillar.url}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(pillar.url);
                  }}
                  className="group bg-[#FAFAF8] hover:bg-white rounded-2xl border border-[#E8EAE5] hover:border-[#92CC64] p-5 transition-all flex flex-col justify-between"
                >
                  <div>
                    <h3 className="font-bold text-sm sm:text-base text-[#171916] group-hover:text-[#276A3C] mb-1.5 flex items-center justify-between gap-2">
                      <span>{pillar.title}</span>
                      <ArrowRight className="w-4 h-4 text-[#7DB950] shrink-0 group-hover:translate-x-1 transition-transform" />
                    </h3>
                    <p className="text-xs text-[#525650] leading-relaxed">{pillar.desc}</p>
                  </div>
                </a>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-[#E8EAE5] flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm">
              <a
                href="/en/blog/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/en/blog/');
                }}
                className="inline-flex items-center gap-1.5 font-semibold text-[#171916] hover:text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] decoration-2"
              >
                <span>Read our in-depth technical SEO guides &amp; playbooks</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#276A3C]" />
              </a>
              <a
                href="/en/web-development/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/en/web-development/');
                }}
                className="inline-flex items-center gap-1.5 font-semibold text-[#171916] hover:text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] decoration-2"
              >
                <span>Explore our SEO-first custom web development hub</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#276A3C]" />
              </a>
            </div>
          </div>
        </section>
      )}

      {/* 9. Final CTA Conversion Box: Revitalized Magnetic Centerpiece (Responsive Mobile Optimization) */}
      <section ref={ctaRef} className="py-16 md:py-24 max-w-6xl mx-auto px-4 sm:px-6 md:px-8 w-full">
        <div className={`bg-[#171B19] rounded-3xl p-6 sm:p-12 md:p-16 text-center text-white relative overflow-hidden shadow-[0_24px_60px_rgba(23,25,22,0.25)] border border-white/10 transition-all duration-700 ease-out ${
          ctaVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}>
          {/* Ambient Pulsing Green Aura */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[450px] bg-gradient-to-r from-[#92CC64]/24 via-[#7DB950]/18 to-transparent rounded-full blur-[120px] pointer-events-none animate-pulse"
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
                  Ready to Build a{' '}
                  <span className="text-[#92CC64]">
                    Compounding Organic Search Engine
                  </span>{' '}
                  on Google?
                </>
              ) : (
                <>
                  Prêt à Développer Votre{' '}
                  <span className="text-[#92CC64]">
                    Acquisition Organique sur Google
                  </span>{' '}
                  ?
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
                icon={<ArrowRight className="w-4 h-4 text-[#171916] shrink-0" strokeWidth={2.4} />}
                iconPosition="right"
                iconAnimation="horizontal"
                href={bookingPath}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(bookingPath);
                }}
                className="w-full sm:w-auto max-w-full text-xs sm:text-sm md:text-[15px] px-4 sm:px-7 h-auto min-h-[48px] sm:h-14 py-3 sm:py-0 whitespace-normal sm:whitespace-nowrap text-center leading-snug shadow-[0_4px_24px_rgba(146,204,100,0.25)]"
              >
                {isEn ? (
                  <>
                    <span className="hidden sm:inline">Book Free 30-Min Strategy Call</span>
                    <span className="sm:hidden">Book Free 30-Min Call</span>
                  </>
                ) : (
                  <>
                    <span className="hidden sm:inline">Réserver votre consultation stratégique (30 min offertes)</span>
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
                      <span className="hidden sm:inline">Ou consulter les tarifs et forfaits détaillés (dès 1 500 DH)</span>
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
        </div>
      </section>
    </div>
  );
};
