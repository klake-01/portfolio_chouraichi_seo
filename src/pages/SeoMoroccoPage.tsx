/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  CheckCircle2, 
  ArrowRight, 
  ShieldCheck, 
  TrendingUp, 
  Search, 
  MapPin, 
  Layers, 
  Code2, 
  BarChart3, 
  Check, 
  ChevronDown, 
  Sparkles, 
  Calculator,
  FileText, 
  Target, 
  Database, 
  Clock, 
  Award,
  ExternalLink
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { Language } from '../data/portfolioData';
import { SeoMoroccoHeroVisual } from '../components/SeoMoroccoHeroVisual';

interface SeoMoroccoPageProps {
  lang: Language;
  onNavigate: (path: string) => void;
  onOpenContact?: () => void;
}

export const SeoMoroccoPage: React.FC<SeoMoroccoPageProps> = ({
  lang = 'fr',
  onNavigate,
  onOpenContact
}) => {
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
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleFaq = (idx: number) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  const breadcrumbs = [
    { label: isEn ? 'Home' : 'Accueil', path: isEn ? '/en/' : '/' },
    { label: isEn ? 'SEO Strategy Hub' : 'Hub Stratégie SEO', path: isEn ? '/en/seo/' : '/seo/' },
    { label: isEn ? 'SEO in Morocco' : 'Référencement Naturel au Maroc', path: isEn ? '/en/seo/seo-morocco/' : '/seo/seo-maroc/' }
  ];

  const content = {
    h1: isEn
      ? 'SEO Services in Morocco : Direct Senior Alternative to Traditional Agencies'
      : 'Accélérez la croissance de votre entreprise au Maroc grâce au référencement naturel sur Google.',
    subtitle: isEn
      ? 'Looking for an SEO agency in Morocco without junior handoffs or agency markups? I am Yassine CHOURAICHI, a senior technical SEO consultant and web engineer. I partner directly with Moroccan SMEs and international brands expanding into Casablanca, Marrakech, Rabat, and Tangier to dominate Google.ma across English, French, and Arabic.'
      : 'Je suis Yassine CHOURAICHI, consultant en référencement naturel et développeur web. J’accompagne les PME, start-ups et grands comptes au Maroc pour conquérir les premières positions sur Google, capter une audience qualifiée et transformer la visibilité en contrats récurrents.',
    
    heroPrimaryCta: isEn ? 'Request a Morocco SEO Audit' : 'Demander un audit de visibilité au Maroc',
    heroSecondaryCta: isEn ? 'Explore Morocco Pricing' : 'Consulter les tarifs au Maroc',

    stats: [
      { 
        value: '+240%', 
        label: isEn ? 'Average Qualified Traffic Growth' : 'Croissance Moyenne du Trafic Qualifié', 
        desc: isEn ? 'Documented client outcomes over 6 months' : 'Constatée sur les entreprises accompagnées en 6 mois' 
      },
      { 
        value: 'Top 3', 
        label: isEn ? 'Google Ranking Objective' : 'Objectif de Positionnement Google', 
        desc: isEn ? 'On commercial and transactional intents' : 'Sur les requêtes à forte valeur commerciale' 
      },
      { 
        value: '100%', 
        label: isEn ? 'Direct Senior Execution' : 'Exécution Directe par un Senior', 
        desc: isEn ? 'No junior accounts or agency overhead' : 'Zéro intermédiaire commercial ni sous-traitance' 
      }
    ],

    // Challenges Section
    challengesTag: isEn ? 'MARKET REALITIES & OPPORTUNITIES' : 'RÉALITÉS DU MARCHÉ MAROCAIN',
    challengesTitle: isEn ? 'Why Standard Agency SEO Fails Moroccan Businesses' : 'Pourquoi les Approches Agences Classiques Échouent au Maroc',
    challengesSubtitle: isEn
      ? 'The Moroccan search ecosystem has distinct characteristics: multilingual queries, mobile-first 4G connections, and intense local competition. Generic templates fall short.'
      : 'Le marché de la recherche au Maroc présente des spécificités uniques : requêtes multilingues, navigation mobile dominante et concurrence sectorielle ciblée. Les formules standardisées ne suffisent plus.',
    
    challenges: [
      {
        icon: MapPin,
        title: isEn ? 'Aggregator & Directory Saturation' : 'Saturation par les Annuaires Génériques',
        desc: isEn
          ? 'Foreign aggregators and outdated directories occupy valuable positions. Outranking them requires deep entity authority, specialized schema data, and authentic brand signals.'
          : 'Les annuaires généralistes occupent souvent les premiers résultats. Les dépasser exige une autorité sémantique forte, des fiches Google optimisées et une marque reconnue par Google.'
      },
      {
        icon: Layers,
        title: isEn ? 'Bilingual French & Arabic Search Discrepancies' : 'Disparités de Recherche Bilingues Français & Arabe',
        desc: isEn
          ? 'Prospects alternate between French technical queries and localized Arabic expressions. Unaligned metadata leads to substantial loss of commercial demand.'
          : 'Vos clients alternent entre requêtes techniques en français et termes de recherche localisés. Une arborescence mal calibrée vous prive d’une part majeure de la demande.'
      },
      {
        icon: Code2,
        title: isEn ? 'Slow Mobile Speed on 4G Networks' : 'Lenteurs Mobiles sur Réseaux 4G',
        desc: isEn
          ? 'Over 82% of searches in Morocco occur on mobile phones. Heavy themes, uncompressed assets, and slow hosting destroy Core Web Vitals and bounce rates.'
          : 'Plus de 82% des recherches professionnelles au Maroc sont mobiles. Des thèmes alourdis et des serveurs mal configurés détruisent votre taux de conversion.'
      },
      {
        icon: Target,
        title: isEn ? 'Vague Vanity Traffic Without Revenue Intent' : 'Trafic de Vanité Sans Intention Commerciale',
        desc: isEn
          ? 'Generating traffic on unrelated terms does not produce revenue. Our strategy focuses strictly on high-intent transactional queries that convert into clients.'
          : 'Accumuler des visites sans intention d’achat ne génère aucun devis. Ma méthode cible exclusivement les requêtes transactionnelles qui génèrent des commandes.'
      }
    ],

    // Methodology Section
    methodologyTag: isEn ? 'STRUCTURED EXECUTION ROADMAP' : 'MÉTHODOLOGIE OPÉRATIONNELLE EN 4 PHASES',
    methodologyTitle: isEn ? 'A Proven 4-Phase Protocol for Sustainable Growth' : 'Un Protocole Éprouvé en 4 Phases pour Dominer Votre Marché',
    methodologySubtitle: isEn
      ? 'From initial technical diagnostics to ongoing authority building, each phase delivers tangible commercial outcomes.'
      : 'Du diagnostic technique initial jusqu’au déploiement de votre autorité thématique, chaque étape garantit des livrables mesurables.',

    phases: [
      {
        number: '01',
        title: isEn ? 'Full Competitive & Semantic Audit' : 'Audit Sémantique & Cartographie Concurrentielle',
        desc: isEn
          ? 'Exhaustive analysis of the top ranking competitors in Casablanca, Rabat, Marrakech, and Tangier. We uncover keyword gaps, technical blockers, and untapped buyer queries.'
          : 'Analyse approfondie des acteurs dominants sur votre secteur au Maroc. Détection des freins d’indexation et identification des requêtes d’achat inexploitées.'
      },
      {
        number: '02',
        title: isEn ? 'Technical Clean-Up & Speed Acceleration' : 'Optimisation Technique & Accélération Mobile',
        desc: isEn
          ? 'Direct source-code intervention: Core Web Vitals optimization, clean URL routing, structured data schema deployment, and zero crawl budget waste.'
          : 'Intervention directe dans le code : optimisation des Core Web Vitals, nettoyage du budget de crawl, sécurisation HTTPS et balisage Schema.org complet.'
      },
      {
        number: '03',
        title: isEn ? 'Localized Topic Clusters & Intent Content' : 'Cocons Sémantiques & Contenus à Forte Intention',
        desc: isEn
          ? 'Architecting interconnected silos addressing real buying questions. Each page owns a distinct commercial intent without internal keyword cannibalization.'
          : 'Déploiement de cocons sémantiques interconnectés répondant aux interrogations de vos prospects. Chaque page cible une intention claire sans cannibalisation.'
      },
      {
        number: '04',
        title: isEn ? 'Authority Expansion & Conversion Tracking' : 'Développement de l’Autorité & Suivi des Conversions',
        desc: isEn
          ? 'Acquiring relevant regional citations, monitoring Search Console analytics, tracking lead generations, and adjusting algorithms continuously.'
          : 'Consolidation de la popularité de votre domaine au Maroc, configuration d’un tableau de bord de conversion et ajustements continus des positions.'
      }
    ],

    // Deliverables Grid
    deliverablesTag: isEn ? 'CONCRETE TANGIBLE DELIVERABLES' : 'LIVRABLES TECHNIQUES CONCRETS',
    deliverablesTitle: isEn ? 'What You Receive With Your SEO Engagement' : 'Ce Que Vous Obtenez Concrètement Pour Votre Entreprise',
    deliverablesSubtitle: isEn
      ? 'No vague vanity metrics or hollow decks. You receive concrete code improvements, transparent spreadsheets, and verifiable rankings.'
      : 'Pas de présentations théoriques superflues. Vous bénéficiez d’interventions concrètes sur votre code et de données d’impact vérifiables.',

    deliverables: [
      {
        icon: FileText,
        title: isEn ? 'Morocco SEO Strategic Roadmap' : 'Feuille de Route Stratégique Google Maroc',
        desc: isEn ? 'Prioritized engineering backlog detailing every action by impact, effort, and commercial urgency.' : 'Plan d’action détaillé et hiérarchisé par impact technique et rentabilité commerciale.'
      },
      {
        icon: Search,
        title: isEn ? 'Exhaustive Keyword & Intent Matrix' : 'Matrice de Mots-Clés Transactionnels',
        desc: isEn ? 'Spreadsheet mapping high-volume commercial queries to specific URLs with zero cannibalization.' : 'Cartographie exhaustive des intentions d’achat affectées à chaque page de votre site.'
      },
      {
        icon: MapPin,
        title: isEn ? 'Google Business & Maps Optimization' : 'Fiches Google Maps Synchronisées',
        desc: isEn ? 'Optimized categories, geotagged citations, review response protocols, and local prominence.' : 'Optimisation complète de votre fiche Google Business pour capter les recherches locales.'
      },
      {
        icon: Database,
        title: isEn ? 'Complete Schema.org Graph Integration' : 'Balisage Structuré Schema.org Complet',
        desc: isEn ? 'JSON-LD data for Organization, LocalBusiness, Service, and FAQPage rich snippets.' : 'Déploiement des données structurées pour valoriser votre entité dans les résultats Google.'
      },
      {
        icon: Code2,
        title: isEn ? 'Direct Codebase Implementation' : 'Intervention Directe dans le Code Source',
        desc: isEn ? 'Ready-to-merge pull requests or direct CMS configuration for React, Next.js, WordPress, and Shopify.' : 'Modifications appliquées directement sur votre thème ou vos composants frontend.'
      },
      {
        icon: BarChart3,
        title: isEn ? 'Monthly Conversion Dashboard' : 'Tableau de Bord Mensuel de Performance',
        desc: isEn ? 'Transparent tracking of search impressions, clicks, keyword rankings, and qualified inquiries.' : 'Suivi transparent des positions Google, du trafic organique et des prises de contact réelles.'
      }
    ],

    // Sibling Links
    siblingsTag: isEn ? 'COMPLEMENTARY SPECIALIZATIONS' : 'EXPERTISES SYNERGIQUES LIÉES',
    siblingsTitle: isEn ? 'Explore Related Core Disciplines' : 'Découvrez Nos Autres Prestations Stratégiques',
    siblingsSubtitle: isEn
      ? 'National SEO in Morocco achieves maximum leverage when combined with regional local search, technical code hygiene, and in-depth diagnostics.'
      : 'Le référencement naturel au Maroc déploie son plein potentiel lorsqu’il s’articule avec des audits complets, le SEO local et une infrastructure technique optimisée.',

    siblings: [
      {
        icon: MapPin,
        title: isEn ? 'Local SEO & Google Maps' : 'SEO Local & Google Maps',
        desc: isEn ? 'Dominate local pack rankings in Casablanca, Rabat, Marrakech, and Tangier.' : 'Captez les clients de proximité et dominez le Pack Local Google Maps dans vos zones cibles.',
        url: isEn ? '/en/seo/local-seo/' : '/seo/referencement-local/'
      },
      {
        icon: Code2,
        title: isEn ? 'Technical SEO & Performance' : 'SEO Technique & Vitesse',
        desc: isEn ? 'Eliminate indexation traps, optimize crawl budgets, and achieve 90+ Core Web Vitals.' : 'Éliminez les blocages d’exploration et boostez la vitesse de vos pages pour Googlebot.',
        url: isEn ? '/en/seo/technical-seo/' : '/seo/referencement-technique/'
      },
      {
        icon: Search,
        title: isEn ? 'Comprehensive SEO Audit' : 'Audit SEO Approfondi',
        desc: isEn ? 'Full-scale diagnostic of crawl logs, canonical tags, backlinks, and competitors.' : 'Diagnostic complet de votre écosystème web pour lever vos freins de positionnement.',
        url: isEn ? '/en/seo/seo-audit/' : '/seo/audit-seo/'
      }
    ],

    // Case Study
    caseTag: isEn ? 'VERIFIED CLIENT OUTCOME' : 'ÉTUDE DE CAS CONCRÈTE AU MAROC',
    caseTitle: isEn ? 'How a B2B Services Firm Multiplied Leads in Casablanca' : 'Comment une Entreprise B2B à Casablanca a Multiplié ses Devis par 3',
    caseDesc: isEn
      ? 'A major Moroccan professional services provider suffered from fragmented rankings and low organic inquiries. We re-engineered their technical structure, deployed targeted localized clusters, and consolidated their brand authority.'
      : 'Une société de services aux entreprises à Casablanca manquait de visibilité face à ses concurrents. Nous avons restructuré leur socle technique, déployé des cocons thématiques ciblés et optimisé leur présence sur Google.',
    caseMetrics: [
      { val: '+240%', label: isEn ? 'Organic Inquiries' : 'Demandes de Devis Entrantes' },
      { val: 'Top 1', label: isEn ? 'On 18 B2B Keywords' : 'Sur 18 Mots-Clés Décisifs' },
      { val: '0.82s', label: isEn ? 'Mobile LCP Speed' : 'Vitesse de Chargement LCP' }
    ],

    // FAQ Section
    faqTag: isEn ? 'FREQUENTLY ASKED QUESTIONS' : 'QUESTIONS FRÉQUENTES',
    faqTitle: isEn ? 'Everything You Need to Know About SEO in Morocco' : 'Tout Ce Que Vous Devez Savoir sur le Référencement au Maroc',
    faqs: [
      {
        q: isEn ? 'How do we get started with SEO in Morocco?' : 'Comment démarrer un accompagnement en référencement naturel au Maroc ?',
        a: isEn
          ? 'We start with a one-off diagnostic (from 1,500 DH, ~$150) that measures your site’s technical health, its current Google visibility and the queries worth targeting. If ongoing work makes sense, the monthly retainer starts at 4,500 DH with no long-term contract. Package details and price factors are on the SEO pricing page.'
          : 'On commence par un diagnostic ponctuel (dès 1 500 DH) qui mesure l’état technique de votre site, sa visibilité actuelle sur Google et les requêtes à viser. Si un suivi mensuel est pertinent, il démarre à 4 500 DH, sans engagement de durée. Le détail des forfaits et des facteurs de prix figure sur la page tarifs SEO.'
      },
      {
        q: isEn ? 'How long before seeing tangible Google ranking results in Morocco?' : 'Quel est le délai pour observer des résultats concrets sur Google ?',
        a: isEn
          ? 'Technical fixes, sitemap updates, and Google Business Profile optimizations typically produce initial visibility jumps within 3 to 6 weeks. Sustainable top 3 rankings on competitive national terms generally mature over 3 to 6 months as domain authority consolidates.'
          : 'Les corrections techniques et l’optimisation de fiches Google produisent généralement des gains visibles dès 3 à 6 semaines. Un positionnement solide dans le Top 3 sur des requêtes nationales concurrentielles s’établit sur 3 à 6 mois de travail continu.'
      },
      {
        q: isEn ? 'Why choose an independent senior consultant over a digital agency?' : 'Pourquoi faire appel à un consultant indépendant plutôt qu’à une agence ?',
        a: isEn
          ? 'With me, you collaborate directly with the senior specialist executing your code and strategy. There are no junior account managers, no opaque markups, and no disconnected sales intermediaries. You get direct access and rapid execution.'
          : 'En collaborant avec moi, vous échangez directement avec l’expert qui audite votre site et intervient dans votre code. Aucun intermédiaire commercial, aucune délégation à des profils juniors et une réactivité immédiate sur chaque recommandation.'
      },
      {
        q: isEn ? 'How do you handle bilingual French and Arabic websites?' : 'Comment gérez-vous le référencement de sites bilingues français et arabe ?',
        a: isEn
          ? 'We deploy strict reciprocal hreflang annotations, independent self-referencing canonical URLs, and distinct topical keyword clusters adapted to native search habits in each language, avoiding duplicate content penalties.'
          : 'Je mets en place une architecture rigoureuse : balisage hreflang symétrique, URLs canoniques dédiées et adaptation sémantique propre à chaque langue. Cela garantit une exploration fluide sans risque de duplication.'
      },
      {
        q: isEn ? 'Can you implement technical optimizations directly in our codebase?' : 'Pouvez-vous implémenter directement les recommandations dans notre code ?',
        a: isEn
          ? 'Yes. Combining deep SEO expertise with web development mastery (React, Next.js, TypeScript, WordPress, Shopify, PHP), I can apply technical changes, speed scripts, and Schema markup directly in your repository.'
          : 'Absolument. Combinant expertise SEO et compétences de développeur web (React, Next.js, WordPress, Shopify, TypeScript), j’interviens directement dans votre code source pour déployer les optimisations sans solliciter vos équipes internes.'
      }
    ],

    // Section 8 Pricing Card
    pricingTag: isEn ? 'TRANSPARENT VALUE-BASED PRICING' : 'INVESTISSEMENT & TARIFICATION RÉFÉRENCEMENT AU MAROC',
    pricingTitle: isEn ? 'Accelerate Your Moroccan Market Share from 1,500 DH' : 'Développez Votre Visibilité sur Google Maroc dès 1 500 DH',
    pricingDesc: isEn
      ? 'From targeted Google Business Profile optimization to comprehensive national SEO retainers, explore our transparent plans or calculate your exact budget.'
      : 'Du diagnostic initial ciblé à la domination nationale multi-villes, découvrez les forfaits transparents ou estimez votre budget sur-mesure.',
    pricingAnchorText: isEn ? 'SEO services pricing in Morocco' : 'prix d’un accompagnement SEO au Maroc',
    pricingBtn: isEn ? 'View Morocco SEO Pricing' : 'Voir les Tarifs au Maroc',
    pricingConsultBtn: isEn ? 'Schedule a Strategy Call (30 min)' : 'Réserver un Appel Stratégique (30 min)',

    // Section 10 Dark Obsidian CTA
    ctaTag: isEn ? 'DIRECT SENIOR EXPERT COLLABORATION' : 'COLLABORATION TECHNIQUE DIRECTE',
    ctaTitle: isEn ? 'Ready to Dominate Google Search Across Morocco ?' : 'Prêt à Dominer les Résultats de Recherche sur le Marché Marocain ?',
    ctaDesc: isEn
      ? 'Schedule a free 30-minute strategic consultation with Yassine CHOURAICHI. We will analyze your current Google footprint and define high-impact growth priorities.'
      : 'Échangeons directement lors d’une consultation stratégique de 30 minutes avec Yassine CHOURAICHI. Nous analyserons vos positions actuelles et identifierons vos opportunités de croissance les plus rentables.',
    ctaButton: isEn ? 'Schedule your strategic consultation (30 min)' : 'Réserver votre consultation stratégique (30 min)'
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#171916] selection:bg-[#92CC64]/30 selection:text-[#171916]">
      {/* 1. Accessible Breadcrumbs with Tight Header Clearance */}
      <nav 
        aria-label={isEn ? 'Breadcrumbs' : 'Fil d’ariane'} 
        className="max-w-6xl mx-auto px-6 sm:px-8 pt-2 sm:pt-3 pb-1 text-xs text-[#525650]"
      >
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

      {/* 2. Hero Section: SEO in Morocco with Dual-Layer Visualizer */}
      <section className="relative pt-2 sm:pt-3 md:pt-4 pb-16 md:pb-24 overflow-hidden">
        {/* Subtle Ambient Radial Glow */}
        <div 
          className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-[#92CC64]/10 rounded-full blur-[140px] pointer-events-none" 
          aria-hidden="true" 
        />

        <div className="max-w-6xl mx-auto px-6 sm:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Column: Heading and CTAs */}
            <div className="lg:col-span-7">
              {/* Category Badge */}
              {/* Hero category badge permanently eradicated */}

              {/* Main H1 Title */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-5xl font-black text-[#171916] tracking-tight leading-[1.12] mb-6 text-balance">
                {isEn ? (
                  <>
                    <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">
                      SEO Services in Morocco
                    </span>{' '}
                    : Direct Senior Alternative to{' '}
                    <span className="relative inline-block sm:whitespace-nowrap">
                      <span className="relative z-10 text-[#171916]">SEO Agencies.</span>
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
                      Référencement naturel au Maroc
                    </span>{' '}
                    : développez votre visibilité sur{' '}
                    <span className="relative inline-block sm:whitespace-nowrap">
                      <span className="relative z-10 text-[#171916]">Google.ma.</span>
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
              <p className="text-base sm:text-lg text-[#525650] leading-relaxed mb-8 max-w-2xl">
                {content.subtitle}
              </p>

              {/* Dual Action Buttons (Unified Canonical Button Component) */}
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5 mb-10 w-full sm:w-auto">
                <Button
                  variant="primary"
                  size="lg"
                  withGlow={true}
                  href={isEn ? '/en/book-a-call/' : '/book-a-call/'}
                  icon={<ArrowRight className="w-4 h-4 text-[#171916]" strokeWidth={2.4} />}
                  iconPosition="right"
                  iconAnimation="horizontal"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(isEn ? '/en/book-a-call/' : '/book-a-call/');
                  }}
                  className="w-full sm:w-auto shrink-0 shadow-sm hover:shadow"
                >
                  {content.heroPrimaryCta}
                </Button>

                <Button
                  variant="secondary"
                  size="lg"
                  href={isEn ? '/en/pricing/' : '/pricing/'}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(isEn ? '/en/pricing/' : '/pricing/');
                  }}
                  icon={<ArrowRight className="w-4 h-4 text-[#171916]" strokeWidth={2.4} />}
                iconPosition="right"
                iconAnimation="horizontal"
                  className="w-full sm:w-auto shrink-0 border-[#D5D8D0] hover:border-[#171916] text-[#171916]"
                >
                  {content.heroSecondaryCta}
                </Button>
              </div>

              {/* Three Value Indicators */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[#E8EAE5]">
                <div>
                  <div className="text-xs font-bold text-[#171916] mb-0.5">
                    {isEn ? 'National & Local Reach' : 'Marché Local & National'}
                  </div>
                  <div className="text-[11px] text-[#525650]">
                    {isEn ? 'Casablanca, Rabat, Tangier' : 'Casablanca, Rabat, Tanger'}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold text-[#171916] mb-0.5">
                    {isEn ? 'SME & B2B Strategy' : 'Stratégie PME & B2B'}
                  </div>
                  <div className="text-[11px] text-[#525650]">
                    {isEn ? 'High intent lead generation' : 'Génération de devis qualifiés'}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold text-[#171916] mb-0.5">
                    {isEn ? 'Direct Code Execution' : 'Intervention au Code'}
                  </div>
                  <div className="text-[11px] text-[#525650]">
                    {isEn ? 'No junior intermediaries' : 'Zéro sous-traitance commerciale'}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Dual-Layer 3D Visualizer */}
            <div className="lg:col-span-5 flex justify-center">
              <SeoMoroccoHeroVisual lang={lang} />
            </div>

          </div>
        </div>
      </section>

      {/* 3. Stats Strip: Measurable Impact */}
      <div ref={statsRef} className="bg-white py-12 border-y border-[#E8EAE5]">
        <div className="max-w-6xl mx-auto px-6 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {content.stats.map((stat, idx) => (
              <div key={idx} className="flex flex-col">
                <span className="text-4xl sm:text-5xl font-black text-[#276A3C] tracking-tight mb-1">
                  {stat.value}
                </span>
                <span className="text-sm font-bold text-[#171916] mb-1">
                  {stat.label}
                </span>
                <span className="text-xs text-[#525650] leading-relaxed">
                  {stat.desc}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Section 2: Challenges & Moroccan Market Realities */}
      <section ref={bottlenecksRef} className="py-16 md:py-24 max-w-6xl mx-auto px-6 sm:px-8">
        <div className="max-w-2xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-medium tracking-wide mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
            <span>{content.challengesTag}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-4">
            {content.challengesTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
            {content.challengesSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {content.challenges.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div 
                key={idx}
                className="bg-white p-7 sm:p-8 rounded-3xl border border-[#E8EAE5] shadow-[0_4px_20px_rgba(23,25,22,0.03)] hover:shadow-[0_12px_32px_rgba(23,25,22,0.08)] hover:border-[#92CC64] transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] flex items-center justify-center mb-5 shadow-xs">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-[#171916] mb-2.5">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Section 3: 4-Phase Operational Methodology */}
      <section ref={faqRef} className="bg-white py-16 md:py-24 border-y border-[#E8EAE5]">
        <div className="max-w-6xl mx-auto px-6 sm:px-8">
          <div className="max-w-2xl mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-medium tracking-wide mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
              <span>{content.methodologyTag}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-4">
              {content.methodologyTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
              {content.methodologySubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {content.phases.map((phase) => (
              <div 
                key={phase.number}
                className="bg-[#FAFAF8] p-6 sm:p-7 rounded-3xl border border-[#E8EAE5] flex flex-col justify-between hover:border-[#92CC64] transition-all duration-300"
              >
                <div>
                  <div className="text-xs font-mono font-bold text-[#3F7A1F] tracking-wider mb-4">
                    PHASE {phase.number}
                  </div>
                  <h3 className="text-base font-bold text-[#171916] mb-3">
                    {phase.title}
                  </h3>
                  <p className="text-xs text-[#525650] leading-relaxed">
                    {phase.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Section 4: Concrete Deliverables Grid */}
      <section ref={bottlenecksRef} className="py-16 md:py-24 max-w-6xl mx-auto px-6 sm:px-8">
        <div className="max-w-2xl mb-12">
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {content.deliverables.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div 
                key={idx}
                className="bg-white p-7 rounded-3xl border border-[#E8EAE5] shadow-[0_4px_20px_rgba(23,25,22,0.03)] hover:shadow-[0_12px_32px_rgba(23,25,22,0.08)] hover:border-[#92CC64] transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] flex items-center justify-center mb-4 shadow-xs">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#171916] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#525650] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. Section 5: Strategic Sibling Links (Semantic <a> Cards) */}
      <section ref={faqRef} className="bg-white py-16 md:py-24 border-t border-[#E8EAE5]">
        <div className="max-w-6xl mx-auto px-6 sm:px-8">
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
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
                  className="bg-[#FAFAF8] p-7 rounded-3xl border border-[#E8EAE5] hover:border-[#92CC64] shadow-[0_4px_20px_rgba(23,25,22,0.03)] hover:shadow-[0_16px_40px_rgba(146,204,100,0.15)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group cursor-pointer relative overflow-hidden"
                >
                  <div 
                    className="absolute top-0 left-0 right-0 h-1 bg-transparent group-hover:bg-[#92CC64] transition-colors duration-300" 
                    aria-hidden="true"
                  />

                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-11 h-11 rounded-2xl bg-white border border-[#E8EAE5] text-[#276A3C] flex items-center justify-center group-hover:bg-[#92CC64] group-hover:text-[#171916] transition-colors duration-200 shadow-xs">
                        <Icon className="w-5 h-5" />
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#92CC64] transition-transform duration-200 group-hover:translate-x-1.5" />
                    </div>

                    <h3 className="text-base font-bold text-[#171916] mb-2 group-hover:text-[#276A3C] transition-colors">
                      {sib.title}
                    </h3>

                    <p className="text-xs text-[#525650] leading-relaxed mb-6">
                      {sib.desc}
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#276A3C] group-hover:text-[#171916]">
                    <span>{isEn ? 'Explore service' : 'Consulter l’expertise'}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Section 6: Verified Social Proof / Client Case Study */}
      <section ref={bottlenecksRef} className="py-16 md:py-24 max-w-6xl mx-auto px-6 sm:px-8">
        <div className="rounded-3xl p-8 sm:p-12 bg-white border border-[#E8EAE5] shadow-[0_12px_40px_rgba(23,25,22,0.04)]">
          <div className="max-w-2xl mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-medium tracking-wide mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
              <span>{content.caseTag}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171916] tracking-tight mb-3">
              {content.caseTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">
              {content.caseDesc}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-[#E8EAE5]">
            {content.caseMetrics.map((metric, idx) => (
              <div key={idx} className="bg-[#FAFAF8] p-5 rounded-2xl border border-[#E8EAE5]">
                <div className="text-3xl font-black text-[#276A3C] mb-1">
                  {metric.val}
                </div>
                <div className="text-xs font-bold text-[#171916]">
                  {metric.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Section 8: Light Mint Pricing Anchor Card */}
      <section ref={pricingAnchorRef} className="py-8 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="relative rounded-3xl overflow-hidden border border-[#C8E5B4] bg-gradient-to-br from-[#EBF6E4] via-[#F3F9EE] to-white p-8 sm:p-10 md:p-12 shadow-[0_12px_40px_rgba(39,106,60,0.06)] hover:shadow-[0_20px_50px_rgba(39,106,60,0.12)] transition-all duration-300 group">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-medium tracking-wide shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                  {content.pricingTag}
                </span>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#171916] text-white shadow-xs">
                  <span className="text-[10px] font-mono text-[#92CC64] uppercase font-bold tracking-wider">
                    {isEn ? 'From' : 'Dès'}
                  </span>
                  <span className="font-display font-extrabold text-sm sm:text-base text-white">
                    {isEn ? '$150 · 150 €' : '1 500 DH'}
                  </span>
                </div>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171916] tracking-tight mb-3">
                {content.pricingTitle}
              </h2>

              <p className="text-sm sm:text-base text-[#525650] leading-relaxed mb-6">
                {isEn ? (
                  <>
                    From targeted Google Business Profile optimization to comprehensive national SEO retainers, explore our transparent{' '}
                    <a
                      href="/en/pricing/"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('/en/pricing/');
                      }}
                      className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] decoration-2 transition-colors cursor-pointer"
                    >
                      {content.pricingAnchorText}
                    </a>{' '}
                    or calculate an indicative estimate before reserving your strategy call.
                  </>
                ) : (
                  <>
                    De l’optimisation ponctuelle de fiche Google Business à la conquête nationale multi-villes, découvrez le{' '}
                    <a
                      href="/pricing/"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('/pricing/');
                      }}
                      className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] decoration-2 transition-colors cursor-pointer"
                    >
                      {content.pricingAnchorText}
                    </a>{' '}
                    ou estimez votre budget adapté à vos ambitions.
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

            {/* Right Action Stack */}
            <div className="w-full lg:w-auto shrink-0 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3.5 pt-4 lg:pt-0 border-t lg:border-t-0 border-[#E8EAE5]/80">
              <Button
                variant="primary"
                size="lg"
                withGlow={true}
                href={isEn ? '/en/pricing/' : '/pricing/'}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(isEn ? '/en/pricing/' : '/pricing/');
                }}
                icon={<ArrowRight className="w-4 h-4 text-[#171916]" />}
                iconPosition="right"
                iconAnimation="horizontal"
                className="w-full sm:w-auto shadow-md hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer justify-center"
              >
                {content.pricingBtn}
              </Button>

              <a
                href={isEn ? '/en/book-a-call/' : '/book-a-call/'}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(isEn ? '/en/book-a-call/' : '/book-a-call/');
                }}
                className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-[#276A3C] hover:text-[#171916] transition-colors group/book py-1 px-2 cursor-pointer"
              >
                <span>{content.pricingConsultBtn}</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/book:translate-x-0.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 9b. SERP Deep-Dive (FR): Google.ma FR/AR/EN + GEO, Consultant vs Agence, Anti-Cannibalization Silo Routing & Transparency */}
      {!isEn && (
        <>
          <section className="py-14 md:py-20 bg-white border-t border-[#E8EAE5]">
            <div className="max-w-6xl mx-auto px-6 sm:px-8">
              <div className="max-w-3xl mb-10">
                <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                  MARCHÉ GOOGLE.MA &amp; RECHERCHE IA
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171916] tracking-tight mb-3">
                  Les Spécificités du Référencement Naturel sur Google.ma (FR, AR, EN &amp; GEO)
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Réussir son référencement naturel au Maroc exige de comprendre la réalité locale de Google.ma — très différente d’une grille copier-coller conçue pour la France :
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    title: 'Multilinguisme & Intentions Réelles',
                    desc: 'Les décideurs marocains recherchent majoritairement en français pour le B2B et les services, tout en combinant des variantes sans accents, de l’arabe ou de l’anglais pour les secteurs tech et export.',
                  },
                  {
                    title: 'Vitesse Mobile 4G & Core Web Vitals',
                    desc: 'Plus de 70 % des premières découvertes au Maroc s’effectuent sur smartphone. Un site rapide, léger et bien structuré prend un avantage immédiat sur des concurrents alourdis.',
                  },
                  {
                    title: 'Double Visibilité SEO + GEO (Moteurs IA)',
                    desc: 'Au-delà des 10 liens bleus de Google.ma, nous structurons vos entités Schema.org et vos preuves factuelles pour être cité dans Google AI Overviews, ChatGPT Search et Perplexity.',
                  },
                ].map((card, idx) => (
                  <div key={idx} className="rounded-2xl border border-[#E8EAE5] bg-[#FAFAF8] p-6">
                    <h3 className="font-display text-base sm:text-lg font-bold text-[#171916] mb-2">{card.title}</h3>
                    <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">{card.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="py-14 md:py-20 bg-[#FAFAF8] border-t border-[#E8EAE5]">
            <div className="max-w-6xl mx-auto px-6 sm:px-8">
              <div className="max-w-3xl mb-8">
                <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                  POSITIONNEMENT SENIOR
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171916] tracking-tight mb-3">
                  Consultant SEO Senior vs. Agence de Référencement Naturel au Maroc
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  De nombreuses entreprises comparent une agence de référencement naturel au Maroc avec un consultant indépendant senior. Voici la différence concrète sur vos résultats :
                </p>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-[#E8EAE5] shadow-xs mb-12">
                <table className="w-full text-left border-collapse bg-white">
                  <thead>
                    <tr className="bg-[#171916] text-white text-xs sm:text-sm font-display">
                      <th className="px-5 py-4 font-semibold">Axe d’Exécution</th>
                      <th className="px-5 py-4 font-semibold text-[#92CC64]">Consultant SEO Senior &amp; Dev</th>
                      <th className="px-5 py-4 font-semibold">Agence SEO Traditionnelle</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EAE5] text-xs sm:text-sm text-[#383D36]">
                    <tr>
                      <td className="px-5 py-4 font-bold text-[#171916]">Pilotage &amp; Expertise</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">Échange direct avec le stratège qui exécute</td>
                      <td className="px-5 py-4">Compte vendu par un senior, délégué à un junior</td>
                    </tr>
                    <tr className="bg-[#FAFAF8]">
                      <td className="px-5 py-4 font-bold text-[#171916]">Correctifs Techniques &amp; Code</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">Implémentés proprement en production</td>
                      <td className="px-5 py-4">Rapports PDF génériques rarement déployés</td>
                    </tr>
                    <tr>
                      <td className="px-5 py-4 font-bold text-[#171916]">Transparence Budgétaire</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">100 % du budget dédié à la performance</td>
                      <td className="px-5 py-4">Marges de structure et frais commerciaux élevés</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="rounded-3xl bg-white border border-[#E8EAE5] p-7">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#171916] tracking-tight mb-3">
                    Nos Expertises SEO Spécialisées au Maroc
                  </h2>
                  <p className="text-xs sm:text-sm text-[#525650] mb-4">
                    Chaque besoin spécifique dispose de sa propre méthodologie dédiée :
                  </p>
                  <ul className="space-y-2.5 text-xs sm:text-sm">
                    {[
                      { url: '/seo/audit-seo/', label: 'Audit SEO technique et sémantique complet au Maroc' },
                      { url: '/seo/referencement-local/', label: 'Référencement local Casablanca, Marrakech & Google Maps' },
                      { url: '/seo/referencement-technique/', label: 'SEO technique, crawl Googlebot et Core Web Vitals' },
                      { url: '/seo/recherche-mots-cles-contenu/', label: 'Recherche de mots-clés et stratégie de contenu SEO' },
                      { url: '/seo/geo-recherche-ia/', label: 'Optimisation GEO et visibilité dans les moteurs IA (ChatGPT & Perplexity)' },
                      { url: '/seo/seo-ecommerce/', label: 'SEO e-commerce pour boutiques et catalogues au Maroc' },
                      { url: '/seo/seo-international/', label: 'SEO international, hreflang et expansion multi-marchés' },
                      { url: '/blog/', label: 'Guides pratiques et ressources SEO pour le marché marocain' },
                    ].map((link) => (
                      <li key={link.url}>
                        <a
                          href={link.url}
                          onClick={(e) => { e.preventDefault(); onNavigate(link.url); }}
                          className="inline-flex items-center gap-2 font-semibold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64]"
                        >
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                          <span>{link.label}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-3xl bg-[#F4FAF0] border border-[#C8E5B4] p-7 flex flex-col justify-between">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#171916] tracking-tight mb-3">
                      Transparence Totale : Nos Engagements Réels
                    </h2>
                    <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-3">
                      <strong>Ce que nous promettons :</strong> une architecture irréprochable, des contenus alignés sur les SERP Google.ma, un reporting Google Search Console transparent et un suivi rigoureux des leads générés.
                    </p>
                    <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-4">
                      <strong>Ce que nous ne promettons jamais :</strong> une « 1ère place garantie en 15 jours » ou des backlinks artificiels qui mettent votre domaine en danger.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-4 pt-3 border-t border-[#C8E5B4]/70 text-xs sm:text-sm">
                    <a
                      href="/seo/tarifs-consultant-seo/"
                      onClick={(e) => { e.preventDefault(); onNavigate('/seo/tarifs-consultant-seo/'); }}
                      className="font-bold text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] hover:text-[#171916]"
                    >
                      Consulter nos tarifs SEO au Maroc
                    </a>
                    <a
                      href="/blog/delai-resultats-seo/"
                      onClick={(e) => { e.preventDefault(); onNavigate('/blog/delai-resultats-seo/'); }}
                      className="font-bold text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] hover:text-[#171916]"
                    >
                      Comprendre les délais réalistes du SEO
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* 9c. SERP Deep-Dive (EN): Senior Engineer vs Agency in Morocco, EN/FR/AR Google.ma & Specialized Disciplines */}
      {isEn && (
        <>
          <section className="py-14 md:py-20 bg-white border-t border-[#E8EAE5]">
            <div className="max-w-6xl mx-auto px-6 sm:px-8">
              <div className="max-w-3xl mb-10">
                <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                  CONSULTANT VS. AGENCY BENCHMARK
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171916] tracking-tight mb-3">
                  Senior SEO Engineer vs. Traditional SEO Agency in Morocco
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  International companies searching for an SEO agency in Morocco often hit the same bottleneck: senior partners pitch the contract, then hand delivery to junior account managers who cannot edit React, Next.js, or WordPress code. Working directly with a senior SEO engineer removes the agency tax.
                </p>
              </div>
              <div className="overflow-x-auto rounded-3xl border border-[#E8EAE5] bg-[#FAFAF8] shadow-[0_6px_28px_rgba(23,25,22,0.04)]">
                <table className="w-full text-left border-collapse min-w-[640px]">
                  <thead>
                    <tr className="bg-[#F1F4EE] border-b border-[#E8EAE5]">
                      <th className="py-4 px-5 text-xs font-mono font-bold uppercase tracking-wider text-[#525650]">Comparison Criteria</th>
                      <th className="py-4 px-5 text-xs font-mono font-bold uppercase tracking-wider text-[#525650]">Traditional Moroccan SEO Agency</th>
                      <th className="py-4 px-5 text-xs font-mono font-bold uppercase tracking-wider text-[#276A3C] bg-[#EBF6E4]/70">Direct Senior SEO Engineer</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EAE5] text-xs sm:text-sm bg-white">
                    <tr>
                      <td className="py-4 px-5 font-bold text-[#171916]">Account Ownership</td>
                      <td className="py-4 px-5 text-[#525650]">Account manager layer; junior specialists execute generic checklists</td>
                      <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">100% direct collaboration with Yassine CHOURAICHI from audit to deploy</td>
                    </tr>
                    <tr>
                      <td className="py-4 px-5 font-bold text-[#171916]">Technical &amp; Code Execution</td>
                      <td className="py-4 px-5 text-[#525650]">Sends static PDF recommendations that stall in your dev backlog</td>
                      <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Ships production PRs for Core Web Vitals, SSR, hreflang, and JSON-LD</td>
                    </tr>
                    <tr>
                      <td className="py-4 px-5 font-bold text-[#171916]">Execution Speed</td>
                      <td className="py-4 px-5 text-[#525650]">Multi-week approval chains and slow monthly ticket cycles</td>
                      <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">48h diagnostic turnarounds and rapid weekly shipping cadence</td>
                    </tr>
                    <tr>
                      <td className="py-4 px-5 font-bold text-[#171916]">Fee Structure &amp; Lock-in</td>
                      <td className="py-4 px-5 text-[#525650]">Opaque agency margins and 12-month mandatory retainers</td>
                      <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Transparent USD / EUR / MAD scopes (from $150 audit · $450/mo) with zero lock-in</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section className="py-14 md:py-20 bg-[#FAFAF8] border-t border-[#E8EAE5]">
            <div className="max-w-6xl mx-auto px-6 sm:px-8">
              <div className="max-w-3xl mb-10">
                <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                  GOOGLE.MA MULTILINGUAL LANDSCAPE
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171916] tracking-tight mb-3">
                  Winning Google.ma Across English, French &amp; Arabic Markets
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Morocco is a trilingual search market. Winning commercial demand in Casablanca, Rabat, Marrakech, and Tangier requires matching each industry to the exact language buyers actually type into Google.ma and AI assistants.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    title: 'English Queries (Tourism, Diaspora & Global B2B)',
                    desc: 'Luxury hospitality in Marrakech, real estate investors, nearshore tech buyers, and international companies entering Morocco search predominantly in English—making clean EN silos high-margin quick wins.'
                  },
                  {
                    title: 'French Commercial Demand (Casablanca & Rabat B2B)',
                    desc: 'Over 75% of Moroccan B2B procurement, SaaS, legal, and industrial searches happen in French. We pair your English positioning with native French silos and reciprocal hreflang without cross-country cannibalization.'
                  },
                  {
                    title: 'Arabic Search & AI Overviews (GEO Readiness)',
                    desc: 'Consumer retail and local services blend Arabic, French, and Darija intent. We structure your Schema.org entities and server-rendered HTML so your brand is cited in both Google.ma and ChatGPT / Perplexity.'
                  }
                ].map((card, idx) => (
                  <div key={idx} className="rounded-2xl border border-[#E8EAE5] bg-white p-6">
                    <h3 className="font-display text-base sm:text-lg font-bold text-[#171916] mb-2">{card.title}</h3>
                    <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">{card.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="py-14 md:py-20 bg-white border-t border-[#E8EAE5]">
            <div className="max-w-6xl mx-auto px-6 sm:px-8">
              <div className="max-w-3xl mb-10">
                <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                  SPECIALIZED SILOS &amp; RETAINERS
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171916] tracking-tight mb-3">
                  Specialized SEO Disciplines &amp; Transparent Retainers
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Every engagement is scoped cleanly in USD, EUR, or MAD—starting from a one-off forensic audit ($150 / 1,500 DH) to monthly organic growth retainers ($450–$1,200/mo). Explore the exact discipline your Moroccan roadmap requires:
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  {
                    title: 'Forensic SEO Audit',
                    desc: 'Manual traffic-drop diagnostics, server log review, and prioritized P0/P1 dev tickets.',
                    url: '/en/seo/seo-audit/'
                  },
                  {
                    title: 'Local SEO & Google Maps',
                    desc: 'Google Business Profile dominance across Casablanca, Marrakech, Rabat, and Tangier.',
                    url: '/en/seo/local-seo/'
                  },
                  {
                    title: 'Technical SEO Engineering',
                    desc: 'Core Web Vitals (LCP/INP/CLS), JavaScript SSR, crawl budget, and Schema JSON-LD.',
                    url: '/en/seo/technical-seo/'
                  },
                  {
                    title: 'Ecommerce SEO',
                    desc: 'Category hierarchy, faceted navigation control, and Product schema for Shopify & WooCommerce.',
                    url: '/en/seo/ecommerce-seo/'
                  },
                  {
                    title: 'Transparent SEO Pricing',
                    desc: 'Full USD, EUR, and MAD breakdown of one-off audits and monthly consulting retainers.',
                    url: '/en/seo/consulting-pricing/'
                  },
                  {
                    title: 'GEO & AI Search Optimization',
                    desc: 'Entity structuring and citation engineering for Google AI Overviews, ChatGPT, and Perplexity.',
                    url: '/en/seo/geo-ai-search/'
                  },
                  {
                    title: 'International & Multilingual SEO',
                    desc: 'Cross-border hreflang governance and regional architecture for FR, EN, and AR target markets.',
                    url: '/en/seo/international-seo/'
                  },
                  {
                    title: 'Keyword Research & Content Strategy',
                    desc: 'Search-intent mapping, semantic clusters, and commercial content roadmaps built to convert.',
                    url: '/en/seo/keyword-research-content/'
                  },
                  {
                    title: 'Complete SEO Strategy Hub',
                    desc: 'Explore our overarching SEO consulting methodology, roadmap frameworks, and full service catalog.',
                    url: '/en/seo/'
                  }
                ].map((item) => (
                  <a
                    key={item.url}
                    href={item.url}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.url);
                    }}
                    className="rounded-2xl border border-[#E8EAE5] hover:border-[#92CC64] bg-[#FAFAF8] p-5 transition-all group flex flex-col justify-between"
                  >
                    <div>
                      <h3 className="font-bold text-sm sm:text-base text-[#171916] group-hover:text-[#276A3C] mb-1.5 flex items-center justify-between gap-2">
                        <span>{item.title}</span>
                        <ArrowRight className="w-4 h-4 text-[#7DB950] shrink-0 group-hover:translate-x-1 transition-transform" />
                      </h3>
                      <p className="text-xs text-[#525650] leading-relaxed">{item.desc}</p>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {/* 10. Section 7: FAQs Accordion with Schema.org FAQPage */}
      <section ref={faqRef} className="bg-white py-16 md:py-24 border-y border-[#E8EAE5]">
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

          <div className="space-y-4">
            {content.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div 
                  key={idx}
                  className="rounded-2xl border border-[#E8EAE5] overflow-hidden bg-[#FAFAF8] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    className="w-full px-6 py-5 flex items-center justify-between text-left gap-4 cursor-pointer hover:bg-white transition-colors"
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm sm:text-base font-bold text-[#171916]">
                      {faq.q}
                    </span>
                    <ChevronDown className={`w-4 h-4 text-[#3F7A1F] shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                    <div hidden={!isOpen} className="px-6 pb-5 pt-1 text-xs sm:text-sm text-[#525650] leading-relaxed border-t border-[#E8EAE5]/60 bg-white">
                      {faq.a}
                    </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 11. Section 10: Obsidian Dark Final CTA Conversion Hub */}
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
              <span className="w-1.5 h-1.5 rounded-full bg-[#92CC64] animate-pulse" />
              <span>{content.ctaTag}</span>
            </div>

            {/* High Impact Clean Title */}
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight text-white mb-4 sm:mb-5 leading-[1.18] sm:leading-[1.14]">
              {isEn ? (
                <>
                  Ready to Dominate Google Search Across{' '}
                  <span className="text-[#92CC64]">
                    Morocco
                  </span>{' '}
                  ?
                </>
              ) : (
                <>
                  Prêt à Dominer les Résultats de Recherche sur le{' '}
                  <span className="text-[#92CC64]">
                    Marché Marocain
                  </span>{' '}
                  ?
                </>
              )}
            </h2>

            <p className="text-sm sm:text-base md:text-lg text-[#C5C9C0] leading-relaxed mb-8 sm:mb-9 max-w-xl mx-auto px-2">
              {content.ctaDesc}
            </p>

            {/* Conversion Button with Responsive Padding & Safe Mobile Wrapping */}
            <div className="w-full flex flex-col items-center">
              <Button
                variant="primary"
                size="lg"
                withGlow={true}
                withShimmer={false}
                href={isEn ? '/en/book-a-call/' : '/book-a-call/'}
                icon={<ArrowRight className="w-4 h-4 text-[#171916] shrink-0" strokeWidth={2.4} />}
                iconPosition="right"
                iconAnimation="horizontal"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(isEn ? '/en/book-a-call/' : '/book-a-call/');
                }}
                className="w-full sm:w-auto max-w-full text-xs sm:text-sm md:text-[15px] px-4 sm:px-7 h-auto min-h-[48px] sm:h-14 py-3 sm:py-0 whitespace-normal sm:whitespace-nowrap text-center leading-snug shadow-[0_4px_24px_rgba(146,204,100,0.25)]"
              >
                <span className="hidden sm:inline">{content.ctaButton}</span>
                <span className="sm:hidden">{isEn ? 'Book Strategy Call (30 min)' : 'Réserver votre consultation (30 min)'}</span>
              </Button>

              <div className="mt-3.5 sm:mt-4 px-2 w-full">
                <a
                  href={isEn ? '/en/pricing/' : '/pricing/'}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(isEn ? '/en/pricing/' : '/pricing/');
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
                      <span className="sm:hidden">Consulter les forfaits et tarifs (dès 1 500 DH)</span>
                    </>
                  )}
                </a>
              </div>
            </div>

            {/* 3 Executive Reassurance Guarantees */}
            <div className="mt-8 sm:mt-10 pt-6 sm:pt-8 border-t border-white/10 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-2.5 sm:gap-6 text-xs text-white/75 pb-2 sm:pb-0">
              <span className="flex items-center gap-1.5 text-center sm:text-left justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#92CC64] shrink-0" />
                <span>{isEn ? 'Direct Senior Engagement' : 'Échange direct sans intermédiaire commercial'}</span>
              </span>
              <span aria-hidden="true" className="text-white/30 hidden sm:inline">·</span>
              <span className="flex items-center gap-1.5 text-center sm:text-left justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#92CC64] shrink-0" />
                <span>{isEn ? 'Preliminary Search Diagnostic' : 'Diagnostic préliminaire de visibilité'}</span>
              </span>
              <span aria-hidden="true" className="text-white/30 hidden sm:inline">·</span>
              <span className="flex items-center gap-1.5 text-center sm:text-left justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#92CC64] shrink-0" />
                <span>{isEn ? 'No Long-Term Obligation' : 'Sans engagement de durée'}</span>
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

