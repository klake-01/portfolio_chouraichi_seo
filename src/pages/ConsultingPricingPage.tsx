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
  Zap
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { Language } from '../data/portfolioData';
import { SupportedCurrency, CURRENCY_RATES } from '../data/pricingConfig';
import { ConsultingPricingHeroVisual } from '../components/ConsultingPricingHeroVisual';

interface ConsultingPricingPageProps {
  lang: Language;
  onNavigate: (path: string) => void;
  onOpenContact?: () => void;
}

export const ConsultingPricingPage: React.FC<ConsultingPricingPageProps> = ({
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

  // Currency selection: FR defaults to MAD (with EUR toggle); EN defaults to USD (with EUR, GBP, MAD)
  const validCurrencies: SupportedCurrency[] = isEn
    ? ['USD', 'EUR', 'GBP', 'MAD']
    : ['MAD', 'EUR'];

  const [currency, setCurrency] = useState<SupportedCurrency>(isEn ? 'USD' : 'MAD');

  const activeCurrency: SupportedCurrency = validCurrencies.includes(currency)
    ? currency
    : (isEn ? 'USD' : 'MAD');

  const currencyInfo = CURRENCY_RATES[activeCurrency];

  const toggleFaq = (idx: number) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  const bookingPath = isEn ? '/en/book-a-call/' : '/book-a-call/';
  const pricingPath = isEn ? '/en/pricing/' : '/pricing/';

  const breadcrumbs = [
    { label: isEn ? 'Home' : 'Accueil', path: isEn ? '/en/' : '/' },
    { label: isEn ? 'SEO Strategy Hub' : 'Hub Stratégie SEO', path: isEn ? '/en/seo/' : '/seo/' },
    { label: isEn ? 'SEO Consulting Pricing' : 'Tarifs SEO & Forfaits', path: isEn ? '/en/seo/consulting-pricing/' : '/seo/tarifs-consultant-seo/' }
  ];

  const content = {
    h1: isEn
      ? 'Monthly SEO Consulting & Pricing : Transparent Retainers With Direct Senior Execution'
      : 'Des formules d’accompagnement SEO transparentes et dimensionnées pour votre retour sur investissement.',
    subtitle: isEn
      ? 'Transparent monthly SEO consulting pricing with zero lock-in: clear USD, EUR, GBP, and MAD retainers, month-by-month engineering deliverables, direct senior code execution, and 30-day Google Search Console ROI tracking.'
      : 'Je suis Yassine CHOURAICHI, consultant en référencement naturel et développeur web. Je propose des forfaits mensuels prévisibles et transparents, sans frais dissimulés, sans délégation à des juniors et sans engagement contractuel forcé.',
    
    heroPrimaryCta: isEn ? 'Schedule Free Strategy Call (30 min)' : 'Réserver une consultation stratégique (30 min)',
    heroSecondaryCta: isEn ? 'Explore Interactive Simulator' : 'Simulateur budgétaire en direct',

    stats: [
      { 
        value: currencyInfo.format(1500), 
        label: isEn ? 'Accessible Initial Diagnostic' : 'Diagnostic Initial Accessible', 
        desc: isEn 
          ? `Clear scope and prioritized roadmap from ${currencyInfo.format(1500)}` 
          : `Cadrage technique et feuille de route dès ${currencyInfo.format(1500)}` 
      },
      { 
        value: '0 Mois', 
        label: isEn ? 'No Long Term Lock In' : 'Engagement Contractuel Requis', 
        desc: isEn ? 'Renewed on demonstrated performance each month' : 'Reconduction libre chaque mois sur résultats vérifiés' 
      },
      { 
        value: '100%', 
        label: isEn ? 'Direct Senior Delivery' : 'Intervention au Code Source', 
        desc: isEn ? 'Ready to merge pull requests directly in your CMS' : 'Pull requests et correctifs appliqués directement dans votre CMS' 
      }
    ],

    // Challenges Section
    challengesTag: isEn ? 'AGENCY PRICING SHORTCOMINGS' : 'OPACITÉ TARIFAIRE DES AGENCES',
    challengesTitle: isEn ? 'Why Traditional Agency SEO Pricing Models Fail Clients' : 'Pourquoi les Modèles Tarifaires des Agences Traditionnelles Déçoivent',
    challengesSubtitle: isEn
      ? 'Traditional SEO contracts often disguise low value tasks behind opaque monthly fees. We replace opacity with concrete engineering deliverables.'
      : 'Les contrats d’agences dissimulent trop souvent des prestations génériques derrière des forfaits coûteux. Nous remplaçons l’opacité par des livrables techniques tangibles.',
    
    challenges: [
      {
        icon: ShieldCheck,
        title: isEn ? 'Forced 12-Month Lock-in Contracts' : 'Engagements Obligatoires de 12 Mois',
        desc: isEn
          ? 'Many agencies mandate year long commitments before delivering any measurable ranking gains. Our engagements are month to month with zero exit penalties.'
          : 'La majorité des agences imposent un engagement ferme d’une année complète. Mes forfaits sont reconductibles librement chaque mois sans pénalité de sortie.'
      },
      {
        icon: Layers,
        title: isEn ? 'Junior Delegation After Pitch' : 'Délégation à des Profils Juniors',
        desc: isEn
          ? 'Senior executives handle initial sales meetings, then hand your account to inexperienced interns. With me, you work exclusively with a senior engineer.'
          : 'Les réunions d’avant-vente sont animées par des experts qui délèguent ensuite votre compte à des stagiaires. Avec moi, vous collaborez directement avec un ingénieur senior.'
      },
      {
        icon: FileText,
        title: isEn ? 'Theoretical PDF Reports Without Code' : 'Rapports PDF Théoriques Sans Code',
        desc: isEn
          ? 'Receiving 80 page automated audit slides creates an engineering backlog your developers cannot prioritize. I deliver ready to merge code patches directly.'
          : 'Recevoir un audit automatisé de 80 pages sans correctif crée une dette technique ingérable. Je livre des correctifs prêts à être déployés dans votre code.'
      },
      {
        icon: TrendingUp,
        title: isEn ? 'Vanity Traffic Without Revenue Intent' : 'Trafic de Vanité Déconnecté des Ventes',
        desc: isEn
          ? 'Charging high retainers for impressions on non commercial queries produces zero revenue. Every dirham invested targets high intent buyer keywords.'
          : 'Facturer des honoraires élevés pour des visites non qualifiées ne produit aucun chiffre d’affaires. Chaque dirham investi cible des requêtes transactionnelles rentables.'
      }
    ],

    // Retainers Grid
    packagesTag: isEn ? 'TRANSPARENT PACKAGES & RETAINERS' : 'GRILLE DE FORFAITS MENSUELS TRANSPARENTS',
    packagesTitle: isEn ? 'Predictable Plans Tailored to Your Growth Stage' : 'Des Formules Claires Adaptées à Votre Stade de Croissance',
    packagesSubtitle: isEn
      ? 'Select a structured package or customize an engagement around your specific technical debt and organic ambitions.'
      : 'Choisissez un forfait prévisible ou ajustez votre investissement selon la maturité de votre site et vos ambitions de croissance.',

    packages: [
      {
        id: 'audit-express',
        name: isEn ? 'Express Audit & Setup' : 'Diagnostic Express & Cadrage',
        basePriceMad: 1500,
        period: isEn ? 'one time' : 'ponctuel',
        desc: isEn 
          ? 'Comprehensive 25 checkpoint technical review, indexation audit, and prioritized action plan.' 
          : 'Diagnostic technique en 25 points clés, identification des freins de crawl et feuille de route priorisée.',
        features: [
          isEn ? '25 point technical SEO checklist' : 'Audit technique 25 points de contrôle',
          isEn ? 'Crawl budget and indexation diagnostic' : 'Analyse de crawl et statut d’indexation',
          isEn ? 'Schema.org structured data review' : 'Vérification du balisage Schema.org',
          isEn ? 'Actionable 30 day technical roadmap' : 'Feuille de route opérationnelle sur 30 jours'
        ],
        highlight: false,
        cta: isEn ? 'Book Express Audit' : 'Commander le diagnostic'
      },
      {
        id: 'sme-growth',
        name: isEn ? 'SME Growth Retainer' : 'Accompagnement Croissance PME',
        basePriceMad: 4500,
        period: isEn ? 'per month' : 'par mois',
        desc: isEn 
          ? 'Continuous technical optimization, topical keyword expansion, and local dominance for growing businesses.' 
          : 'Optimisations continues, déploiement de cocons sémantiques et domination locale pour entreprises en croissance.',
        features: [
          isEn ? 'Direct source code implementation' : 'Intervention directe dans le code source',
          isEn ? 'Core Web Vitals monitoring (90+ score)' : 'Suivi des Core Web Vitals (score 90+ garanti)',
          isEn ? 'Topical content silos and metadata' : 'Déploiement de cocons sémantiques ciblés',
          isEn ? 'Google Business Profile local optimization' : 'Optimisation de fiche Google Business'
        ],
        highlight: true,
        badge: isEn ? 'MOST POPULAR' : 'LE PLUS CHOISI',
        cta: isEn ? 'Select Growth Retainer' : 'Choisir ce forfait'
      },
      {
        id: 'sector-leadership',
        name: isEn ? 'Sector Leadership' : 'Domination Sectorielle & Multi-Villes',
        basePriceMad: 6500,
        period: isEn ? 'per month' : 'par mois',
        desc: isEn 
          ? 'Aggressive national rankings, competitive displacement, and technical authority across major cities.' 
          : 'Positionnement agressif sur requêtes nationales, conquête multi-villes et autorité face aux concurrents.',
        features: [
          isEn ? 'All SME Growth features included' : 'Toutes les prestations du forfait Croissance',
          isEn ? 'Multi city regional page architecture' : 'Arborescence multi-villes structurée',
          isEn ? 'High authority digital PR and citations' : 'Acquisition de mentions et notoriété thématique',
          isEn ? 'Generative AI search optimization (GEO)' : 'Optimisation moteurs IA (ChatGPT & Perplexity)'
        ],
        highlight: false,
        cta: isEn ? 'Select Leadership' : 'Choisir ce forfait'
      },
      {
        id: 'enterprise-ecommerce',
        name: isEn ? 'Enterprise & Ecommerce' : 'Grand Compte & E-commerce Envergure',
        basePriceMad: 9500,
        period: isEn ? 'per month' : 'par mois',
        desc: isEn 
          ? 'Full scale catalog faceted management, international hreflang routing, and custom engineering support.' 
          : 'Gestion complète de catalogues volumineux, facettes, hreflang international et ingénierie dédiée.',
        features: [
          isEn ? 'Faceted navigation crawl budget control' : 'Contrôle strict des facettes et filtres',
          isEn ? 'Product and Merchant schema validation' : 'Balisage Merchant et fiches produits Schema',
          isEn ? 'Multilingual reciprocal hreflang' : 'Architecture multilingue et balisage hreflang',
          isEn ? 'Priority direct Slack and phone access' : 'Canal direct prioritaire Slack et téléphone'
        ],
        highlight: false,
        cta: isEn ? 'Select Enterprise' : 'Contacter pour devis'
      }
    ],

    // Cost Determinants
    factorsTag: isEn ? 'COST ESTIMATION FACTORS' : 'CRITÈRES DÉTERMINANTS DE L’INVESTISSEMENT',
    factorsTitle: isEn ? 'What Influences the Price of SEO Consulting ?' : 'Quels Facteurs Déterminent le Coût de Votre Référencement ?',
    factorsSubtitle: isEn
      ? 'Understanding the four structural dimensions that shape the scope, speed, and engineering effort required.'
      : 'Quatre dimensions techniques et concurrentielles définissent l’effort nécessaire pour atteindre vos objectifs.',

    factors: [
      {
        icon: Database,
        title: isEn ? 'Catalog Size & Indexation Depth' : 'Volume de Pages & Profondeur de Catalogue',
        desc: isEn
          ? 'Auditing a 10 page boutique firm requires fewer hours than structuring crawl budgets for a 15,000 SKU ecommerce platform.'
          : 'Auditer un site vitrine de 10 pages requiert moins de temps que maîtriser le budget de crawl d’une boutique e-commerce de 15 000 références.'
      },
      {
        icon: Code2,
        title: isEn ? 'CMS Stack & Technical Debt' : 'Socle Technique & Dette Logiciellle',
        desc: isEn
          ? 'Heavy legacy themes with slow server response times require deeper code refactoring than lean Next.js or Vite builds.'
          : 'Les architectures alourdies avec des temps de réponse serveurs lents exigent une refactorisation plus poussée qu’un socle moderne en React.'
      },
      {
        icon: Target,
        title: isEn ? 'Competitive SERP Landscape' : 'Niveau de Compétitivité du Marché',
        desc: isEn
          ? 'Outranking entrenched national aggregators in finance or real estate requires sustained topical authority and entity building.'
          : 'Dépasser des annuaires historiques solidement implantés dans l’immobilier ou la finance exige une autorité sémantique approfondie.'
      },
      {
        icon: Zap,
        title: isEn ? 'Target Growth Velocity' : 'Vélocité d’Exécution Souhaitée',
        desc: isEn
          ? 'Aggressive market capture requires parallel code sprints, rapid content silo deployments, and weekly iteration cycles.'
          : 'Conquérir rapidement des parts de marché implique des sprints de code intensifs et le déploiement accéléré de cocons thématiques.'
      }
    ],

    // Sibling Links
    siblingsTag: isEn ? 'CONNECTED CORE DISCIPLINES' : 'EXPERTISES LIÉES DU SILO SEO',
    siblingsTitle: isEn ? 'Explore Our Concrete Service Pillars' : 'Découvrez Nos Piliers Opérationnels de Référencement',
    siblingsSubtitle: isEn
      ? 'Review the detailed technical execution frameworks supported by our transparent pricing packages.'
      : 'Consultez le détail des prestations techniques couvertes par nos forfaits d’accompagnement.',

    siblings: [
      {
        icon: Search,
        title: isEn ? 'Comprehensive SEO Audit' : 'Audit SEO Complet & Diagnostic',
        desc: isEn ? 'In depth inspection of crawl logs, status codes, and competitor keyword gaps.' : 'Diagnostic exhaustif de votre architecture, de vos logs et des freins techniques de crawl.',
        url: isEn ? '/en/seo/seo-audit/' : '/seo/audit-seo/'
      },
      {
        icon: Code2,
        title: isEn ? 'Technical SEO & Performance' : 'SEO Technique & Vitesse Web',
        desc: isEn ? 'Direct source code optimization, sub second load speeds, and 90+ Core Web Vitals.' : 'Intervention au code, temps de chargement sous 1 seconde et Core Web Vitals optimisés.',
        url: isEn ? '/en/seo/technical-seo/' : '/seo/referencement-technique/'
      },
      {
        icon: MapPin,
        title: isEn ? 'SEO Services in Morocco' : 'Référencement au Maroc (PME & B2B)',
        desc: isEn ? 'National market expansion, local pack prominence, and high intent buyer acquisition.' : 'Conquête des premières positions Google sur Casablanca, Rabat, Marrakech et Tanger.',
        url: isEn ? '/en/seo/seo-morocco/' : '/seo/seo-maroc/'
      }
    ],

    // Case Study / ROI Proof
    caseTag: isEn ? 'VERIFIABLE COMMERCIAL RETURN' : 'RENTABILITÉ ORGANIQUE CONSTATÉE',
    caseTitle: isEn ? 'Why SEO Consulting Delivers Lower Acquisition Costs Than Paid Ads' : 'Pourquoi le Référencement Naturel Surpasse les Campagnes Payantes',
    caseDesc: isEn
      ? 'Paid search stops producing leads the moment you pause ad spend. Organic rankings compounded over 12 months continue generating qualified inquiries at near zero marginal cost.'
      : 'Les campagnes Google Ads cessent de générer des contacts dès l’arrêt du budget publicitaire. Un investissement SEO structuré capitalise sur la durée et génère des prospects qualifiés avec un coût marginal quasi nul.',
    caseMetrics: [
      { val: '-64%', label: isEn ? 'Customer Acquisition Cost' : 'Réduction du Coût d’Acquisition' },
      { val: '+340%', label: isEn ? 'Compounding Organic Inquiries' : 'Hausse des Devis Entrants sur 12 Mois' },
      { val: 'Top 1', label: isEn ? 'On High Intent Commercial Queries' : 'Sur les Requêtes Transactionnelles Clés' }
    ],

    // FAQ Section
    faqTag: isEn ? 'FREQUENT PRICING QUESTIONS' : 'QUESTIONS FRÉQUENTES SUR LES TARIFS',
    faqTitle: isEn ? 'Everything You Need to Know About SEO Costs & Billing' : 'Tout Ce Que Vous Devez Savoir sur la Facturation et les Forfaits',
    faqs: [
      {
        q: isEn ? 'How much does SEO cost in Morocco?' : 'Combien coûte le SEO au Maroc ?',
        a: isEn
          ? `It depends on where your site starts from, how competitive your sector is and the area you target. A one-off diagnostic starts at ${currencyInfo.format(1500)}, a monthly SEO retainer starts at ${currencyInfo.format(4500)}, and e-commerce or multi-country programmes start at ${currencyInfo.format(9500)} per month, with no long-term contract.`
          : `Le prix du SEO au Maroc dépend de l’état de départ de votre site, de la concurrence dans votre secteur et de la zone visée. Un diagnostic ponctuel commence à ${currencyInfo.format(1500)}, un accompagnement SEO mensuel démarre à ${currencyInfo.format(4500)}, et les projets e-commerce ou multi-pays débutent à ${currencyInfo.format(9500)} par mois, sans engagement de durée.`
      },
      {
        q: isEn ? 'Are your SEO consulting packages subject to long term contracts?' : 'Les forfaits d’accompagnement imposent-ils un engagement de durée ?',
        a: isEn
          ? 'No. All retainers operate on a flexible monthly basis without forced lock in. You renew each month based on verified ranking momentum and tangible commercial progress.'
          : 'Non. Tous mes forfaits mensuels sont sans engagement de durée forcé. Vous renouvelez votre accompagnement chaque mois en fonction des résultats vérifiés et de la valeur créée.'
      },
      {
        q: isEn ? `What is included in the initial ${currencyInfo.format(1500)} diagnostic?` : `Que comprend exactement le diagnostic initial à ${currencyInfo.format(1500)} ?`,
        a: isEn
          ? 'It covers an exhaustive 25 checkpoint inspection of your server status codes, sitemap configuration, robots.txt directives, mobile speed, canonical tags, and a prioritized action roadmap.'
          : 'Ce diagnostic comprend un audit approfondi en 25 points de contrôle : codes d’état serveur, configuration de robots.txt et sitemaps, vitesse mobile, balises canoniques et feuille de route priorisée.'
      },
      {
        q: isEn ? 'Do you deliver code changes or only PDF recommendation decks?' : 'Appliquez-vous directement les modifications dans le code ou livrez-vous des PDF ?',
        a: isEn
          ? 'Unlike traditional agencies that only hand over theoretical PDFs, I implement technical recommendations directly in your codebase or CMS (React, Next.js, WordPress, Shopify, TypeScript).'
          : 'Contrairement aux agences qui se contentent de livrer des présentations théoriques, j’interviens directement dans votre code source ou votre CMS pour déployer les optimisations validées.'
      },
      {
        q: isEn ? 'How do you handle invoice billing and currency options?' : 'Comment se déroulent la facturation et les règlements ?',
        a: isEn
          ? 'Billing is handled transparently with formal tax compliant invoicing. Clients in Morocco pay via bank transfer in Moroccan Dirhams (MAD). International clients can settle in USD or EUR.'
          : 'La facturation est établie de manière transparente avec facture professionnelle conforme. Les règlements au Maroc s’effectuent par virement bancaire en dirhams (MAD), ou en devises pour l’international.'
      },
      {
        q: isEn ? 'How soon can we expect a positive return on our SEO investment?' : 'Sous quel délai peut-on espérer un retour sur investissement positif ?',
        a: isEn
          ? 'Technical clean ups and Google indexation corrections often trigger visibility jumps within 3 to 6 weeks. Sustainable commercial top rankings and lead conversions compound solidly over 3 to 6 months.'
          : 'Les corrections techniques d’indexation et de vitesse produisent des gains de visibilité dès 3 à 6 semaines. Un flux régulier de demandes commerciales qualifiées se consolide sur un horizon de 3 à 6 mois.'
      }
    ],

    // Section 8 Pricing Card
    pricingTag: isEn ? 'REAL TIME INVESTMENT ESTIMATOR' : 'SIMULATEUR DE PROJET EN DIRECT',
    pricingTitle: isEn ? 'Calculate Your Tailored Project Budget in Real Time' : 'Estimez Votre Investissement Précis avec Notre Simulateur',
    pricingDesc: isEn
      ? 'Need a custom scope combining technical SEO and modern web development? Use our instant interactive simulator to preview your exact costs.'
      : 'Vous souhaitez combiner accompagnement SEO et refonte technique moderne ? Utilisez notre simulateur interactif pour estimer votre budget selon vos besoins exacts.',
    pricingAnchorText: isEn ? 'interactive SEO pricing calculator' : 'simulateur de tarifs SEO et développement',
    pricingBtn: isEn ? 'Open Interactive Calculator' : 'Accéder au simulateur de tarifs',
    pricingConsultBtn: isEn ? 'Or Schedule Strategy Call (30 min)' : 'Ou réserver un appel stratégique offert',

    // Section 10 Dark Obsidian CTA
    ctaTag: isEn ? 'DIRECT SENIOR CONSULTATION' : 'CONSULTATION STRATÉGIQUE OFFERTE',
    ctaTitle: isEn ? 'Ready to Scale Your Organic Revenue with Predictable Investments ?' : 'Prêt à Développer Votre Acquisition Organique avec un Forfait Clair ?',
    ctaDesc: isEn
      ? 'Schedule a free 30-minute consultation directly with Yassine CHOURAICHI. We will analyze your current search footprint, inspect technical debt, and recommend the most profitable retainer.'
      : 'Échangeons directement lors d’un entretien stratégique de 30 minutes avec Yassine CHOURAICHI. Nous analyserons votre visibilité actuelle et déterminerons le forfait le plus rentable pour vos ambitions.',
    ctaButton: isEn ? 'Reserve your strategy session (30 min)' : 'Réserver votre consultation stratégique (30 min)'
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#171916] selection:bg-[#92CC64]/30 selection:text-[#171916]">
      {/* 1. Accessible Breadcrumbs with Strict Anti-Gap Clearance */}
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

      {/* 2. Hero Section: SEO Consulting Pricing with Dual-Layer Visualizer */}
      <section className="relative pt-2 sm:pt-3 md:pt-4 pb-16 md:pb-24 overflow-hidden">
        {/* Subtle Ambient Radial Glow */}
        <div 
          className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-[#92CC64]/10 rounded-full blur-[140px] pointer-events-none" 
          aria-hidden="true" 
        />

        <div className="max-w-6xl mx-auto px-6 sm:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            
            {/* Left Column: Heading and Unified Buttons */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              {/* Hero category badge permanently eradicated */}

              {/* Main H1 Title with Gradient Highlight & Curved SVG Underline */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#171916] tracking-tight leading-[1.12] mb-5 sm:mb-6 text-balance">
                {isEn ? (
                  <>
                    Monthly SEO Consulting &amp; Pricing :{' '}
                    <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">
                      Transparent Retainers
                    </span>{' '}
                    With Direct{' '}
                    <span className="relative inline-block sm:whitespace-nowrap">
                      <span className="relative z-10 text-[#171916]">Senior Execution.</span>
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
                    Combien coûte le{' '}
                    <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">
                      SEO au Maroc
                    </span>{' '}
                    ? Tarifs Transparents, Forfaits &amp;{' '}
                    <span className="relative inline-block sm:whitespace-nowrap">
                      <span className="relative z-10 text-[#171916]">Devis.</span>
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
              <p className="text-sm sm:text-base md:text-lg text-[#525650] leading-relaxed mb-8 max-w-xl">
                {content.subtitle}
              </p>

              {/* Dual Action Buttons (Unified Canonical Button Component) */}
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5 mb-10 w-full sm:w-auto">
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
                  {content.heroPrimaryCta}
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
                  {content.heroSecondaryCta}
                </Button>
              </div>

              {/* 3 Executive Trust Pillars */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[#E8EAE5]">
                <div>
                  <div className="text-xs font-bold text-[#171916] mb-0.5">
                    {isEn ? 'Predictable Retainers' : 'Forfaits Sans Frais Cachés'}
                  </div>
                  <div className="text-[11px] text-[#525650]">
                    {isEn ? `From ${currencyInfo.format(1500)}` : `Dès ${currencyInfo.format(1500)}`}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold text-[#171916] mb-0.5">
                    {isEn ? 'Direct Code Execution' : 'Intervention au Code'}
                  </div>
                  <div className="text-[11px] text-[#525650]">
                    {isEn ? 'Full Pull Request delivery' : 'Zéro intermédiaire commercial'}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold text-[#171916] mb-0.5">
                    {isEn ? 'Month to Month Contract' : 'Sans Engagement Forcé'}
                  </div>
                  <div className="text-[11px] text-[#525650]">
                    {isEn ? 'Renewed on performance' : 'Reconduction mensuelle libre'}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Dual-Layer 3D Visualizer */}
            <div className="lg:col-span-5 flex justify-center">
              <ConsultingPricingHeroVisual lang={lang} />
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
                <span className="font-display font-black text-4xl sm:text-5xl text-[#276A3C] tracking-tight mb-1">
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

      {/* 4. Section 2: Challenges & Market Opacity */}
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

      {/* 5. Section 3: The 4 Detailed Retainer Packages */}
      <section ref={faqRef} className="bg-white py-16 md:py-24 border-y border-[#E8EAE5]">
        <div className="max-w-6xl mx-auto px-6 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-medium tracking-wide mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                <span>{content.packagesTag}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-4">
                {content.packagesTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                {content.packagesSubtitle}
              </p>
            </div>

            {/* Currency Switcher */}
            <div className="inline-flex items-center p-1.5 rounded-2xl bg-[#FAFAF8] border border-[#E8EAE5] shadow-xs shrink-0 self-start md:self-auto">
              {validCurrencies.map((curr) => (
                <button
                  key={curr}
                  type="button"
                  onClick={() => setCurrency(curr)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer ${
                    activeCurrency === curr
                      ? 'bg-[#EBF6E4] text-[#276A3C] border border-[#C8E5B4] shadow-xs'
                      : 'text-[#525650] hover:text-[#171916]'
                  }`}
                  aria-pressed={activeCurrency === curr}
                >
                  {curr}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {content.packages.map((pkg, idx) => (
              <div 
                key={idx}
                className={`p-6 sm:p-7 rounded-3xl border flex flex-col justify-between transition-all duration-300 relative ${
                  pkg.highlight 
                    ? 'bg-gradient-to-b from-[#EBF6E4]/40 via-white to-white border-[#92CC64] shadow-[0_12px_32px_rgba(146,204,100,0.18)] scale-[1.02]' 
                    : 'bg-[#FAFAF8] border-[#E8EAE5] hover:border-[#92CC64] shadow-2xs hover:shadow-md'
                }`}
              >
                {pkg.highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#276A3C] text-white text-[10px] font-mono font-bold tracking-wider uppercase">
                    {pkg.badge}
                  </span>
                )}

                <div>
                  <h3 className="text-base font-bold text-[#171916] mb-2">
                    {pkg.name}
                  </h3>
                  <div className="flex items-baseline gap-1.5 mb-3">
                    <span className="font-display font-black text-3xl text-[#171916]">
                      {currencyInfo.format(pkg.basePriceMad)}
                    </span>
                    <span className="text-xs text-[#525650] font-medium">
                      / {pkg.period}
                    </span>
                  </div>
                  <p className="text-xs text-[#525650] leading-relaxed mb-6">
                    {pkg.desc}
                  </p>

                  <ul className="space-y-2.5 pt-4 border-t border-[#E8EAE5]/70 mb-6">
                    {pkg.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2 text-xs text-[#171916]">
                        <Check className="w-3.5 h-3.5 text-[#276A3C] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Button
                  variant={pkg.highlight ? 'primary' : 'secondary'}
                  size="sm"
                  fullWidth
                  href={`${bookingPath}?package=${pkg.id}&currency=${activeCurrency}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`${bookingPath}?package=${pkg.id}&currency=${activeCurrency}`);
                }}
                  className="mt-2"
                >
                  {pkg.cta}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Section 4: Cost Determinants Grid */}
      <section ref={bottlenecksRef} className="py-16 md:py-24 max-w-6xl mx-auto px-6 sm:px-8">
        <div className="max-w-2xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-medium tracking-wide mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
            <span>{content.factorsTag}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-4">
            {content.factorsTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
            {content.factorsSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {content.factors.map((item, idx) => {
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

      {/* 8. Section 6: Verified Social Proof / ROI Comparison */}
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
                <div className="font-display font-black text-3xl text-[#276A3C] mb-1">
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

      {/* 8b. SERP Deep-Dive (FR): 2026 DH/EUR Pricing Grid, Consultant vs Agence, Low-Cost Warning & Devis 24h */}
      {!isEn && (
        <>
          <section className="py-14 md:py-20 bg-white border-t border-[#E8EAE5]">
            <div className="max-w-6xl mx-auto px-6 sm:px-8">
              <div className="max-w-3xl mb-8">
                <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                  REPÈRES DE PRIX 2026 (MAROC &amp; INTERNATIONAL)
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171916] tracking-tight mb-3">
                  Grille des Tarifs SEO au Maroc en 2026 (Audit, Local, PME &amp; E-commerce)
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Pour répondre concrètement à la question « combien coûte le SEO au Maroc ? », voici nos repères budgétaires en Dirhams (DH) et équivalent indicatif en Euros selon le niveau de concurrence et la taille du site :
                </p>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-[#E8EAE5] shadow-xs">
                <table className="w-full text-left border-collapse bg-white">
                  <thead>
                    <tr className="bg-[#171916] text-white text-xs sm:text-sm font-display">
                      <th className="px-5 py-4 font-semibold">Type de Prestation SEO</th>
                      <th className="px-5 py-4 font-semibold">Fourchette (DH)</th>
                      <th className="px-5 py-4 font-semibold">Indicatif (EUR)</th>
                      <th className="px-5 py-4 font-semibold">Livrables Clés Inclus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EAE5] text-xs sm:text-sm text-[#383D36]">
                    <tr>
                      <td className="px-5 py-4 font-bold text-[#171916]">Audit SEO Technique &amp; Sémantique (Ponctuel)</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">1 500 – 4 500 DH</td>
                      <td className="px-5 py-4">150 – 450 €</td>
                      <td className="px-5 py-4">Crawl complet, plan d’action priorisé P0/P1/P2, analyse mots-clés &amp; concurrence, restitution 60 min.</td>
                    </tr>
                    <tr className="bg-[#FAFAF8]">
                      <td className="px-5 py-4 font-bold text-[#171916]">SEO Local &amp; Google Maps (Mensuel)</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">3 500 – 5 500 DH / mois</td>
                      <td className="px-5 py-4">350 – 550 € / mois</td>
                      <td className="px-5 py-4">Optimisation fiche GBP, citations NAP, pages locales, stratégie d’avis et suivi appels/itinéraires.</td>
                    </tr>
                    <tr>
                      <td className="px-5 py-4 font-bold text-[#171916]">Croissance PME &amp; B2B National (Mensuel)</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">5 500 – 9 500 DH / mois</td>
                      <td className="px-5 py-4">550 – 950 € / mois</td>
                      <td className="px-5 py-4">Optimisations techniques en code, création/refonte de contenus SERP, maillage interne, GEO &amp; reporting GSC.</td>
                    </tr>
                    <tr className="bg-[#FAFAF8]">
                      <td className="px-5 py-4 font-bold text-[#171916]">E-commerce &amp; Multi-Marchés (Mensuel)</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">9 500 – 15 000+ DH / mois</td>
                      <td className="px-5 py-4">950 – 1 500+ € / mois</td>
                      <td className="px-5 py-4">Architecture catégories/produits, Core Web Vitals, hreflang FR/AR/EN, netlinking qualitatif et suivi CA.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section className="py-14 md:py-20 bg-[#FAFAF8] border-t border-[#E8EAE5]">
            <div className="max-w-6xl mx-auto px-6 sm:px-8">
              <div className="max-w-3xl mb-8">
                <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                  ARBITRAGE BUDGÉTAIRE
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171916] tracking-tight mb-3">
                  Consultant SEO Senior, Agence SEO ou Recrutement Interne : Comparatif des Coûts
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Au Maroc, le choix du modèle d’accompagnement influence autant la qualité d’exécution que le coût total sur 12 mois :
                </p>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-[#E8EAE5] shadow-xs">
                <table className="w-full text-left border-collapse bg-white">
                  <thead>
                    <tr className="bg-[#171916] text-white text-xs sm:text-sm font-display">
                      <th className="px-5 py-4 font-semibold">Critère</th>
                      <th className="px-5 py-4 font-semibold text-[#92CC64]">Consultant SEO Senior &amp; Dev</th>
                      <th className="px-5 py-4 font-semibold">Agence SEO Classique</th>
                      <th className="px-5 py-4 font-semibold">Recrutement Interne (CDI)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EAE5] text-xs sm:text-sm text-[#383D36]">
                    <tr>
                      <td className="px-5 py-4 font-bold text-[#171916]">Budget Mensuel Moyen</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">3 500 – 9 500 DH / mois</td>
                      <td className="px-5 py-4">6 000 – 18 000 DH / mois</td>
                      <td className="px-5 py-4">12 000 – 22 000 DH / mois (charges + outils)</td>
                    </tr>
                    <tr className="bg-[#FAFAF8]">
                      <td className="px-5 py-4 font-bold text-[#171916]">Interlocuteur Réel</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">Direct avec l’expert senior</td>
                      <td className="px-5 py-4">Commercial puis profil junior</td>
                      <td className="px-5 py-4">Salarié dédié (souvent non-développeur)</td>
                    </tr>
                    <tr>
                      <td className="px-5 py-4 font-bold text-[#171916]">Exécution Technique (Code)</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">Correctifs directs en production</td>
                      <td className="px-5 py-4">PDF de recommandations non appliquées</td>
                      <td className="px-5 py-4">Dépendance à un prestataire dev externe</td>
                    </tr>
                    <tr className="bg-[#FAFAF8]">
                      <td className="px-5 py-4 font-bold text-[#171916]">Flexibilité &amp; Engagement</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">Sans verrouillage 12 mois</td>
                      <td className="px-5 py-4">Contrats rigides 6 à 12 mois</td>
                      <td className="px-5 py-4">Coût fixe élevé &amp; temps de recrutement</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section className="py-14 md:py-20 bg-white border-t border-[#E8EAE5]">
            <div className="max-w-6xl mx-auto px-6 sm:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="rounded-3xl border border-[#E8EAE5] bg-[#FAFAF8] p-7 sm:p-8">
                  <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                    VIGILANCE MARCHÉ
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#171916] tracking-tight mb-3">
                    Attention aux Offres SEO Low-Cost au Maroc : Les Coûts Cachés
                  </h2>
                  <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-4">
                    Un forfait « SEO complet » à 500 ou 1 000 DH/mois ne couvre même pas le temps d’un audit sérieux. Voici les risques réels constatés lors de nos audits de reprise :
                  </p>
                  <ul className="space-y-2.5 text-xs sm:text-sm text-[#383D36]">
                    <li>• <strong>Textes générés à la chaîne sans intention :</strong> pages ignorées par Google ou déclassées.</li>
                    <li>• <strong>Backlinks de faible qualité :</strong> annuaires spammy qui nuisent à la crédibilité du domaine.</li>
                    <li>• <strong>Zéro correctif technique :</strong> balises canoniques, vitesse et maillage interne jamais corrigés.</li>
                    <li>• <strong>Promesses irréalistes (« 1er sur Google en 30 jours ») :</strong> aucun consultant sérieux ne contrôle l’algorithme Google.</li>
                  </ul>
                </div>

                <div className="rounded-3xl border border-[#C8E5B4] bg-[#F4FAF0] p-7 sm:p-8 flex flex-col justify-between">
                  <div>
                    <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                      DEVIS SEO MAROC SOUS 24H
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#171916] tracking-tight mb-3">
                      Comment Obtenir Votre Devis SEO Personnalisé sous 24h
                    </h2>
                    <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-4">
                      1. Vous partagez votre site et vos objectifs commerciaux. 2. J’analyse votre visibilité réelle dans Google et vos concurrents directs. 3. Vous recevez un devis ferme détaillant les livrables, les délais réalistes et le budget exact.
                    </p>
                  </div>
                  <div className="space-y-2 pt-3 border-t border-[#C8E5B4]/70 text-xs sm:text-sm">
                    <p className="font-semibold text-[#171916]">Ressources utiles avant de demander votre devis :</p>
                    <div className="flex flex-wrap gap-3">
                      <a
                        href="/blog/delai-resultats-seo/"
                        onClick={(e) => { e.preventDefault(); onNavigate('/blog/delai-resultats-seo/'); }}
                        className="font-semibold text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] hover:text-[#171916]"
                      >
                        Délai réel des résultats SEO
                      </a>
                      <a
                        href="/blog/preparer-audit-seo/"
                        onClick={(e) => { e.preventDefault(); onNavigate('/blog/preparer-audit-seo/'); }}
                        className="font-semibold text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] hover:text-[#171916]"
                      >
                        Comment préparer votre audit SEO
                      </a>
                      <a
                        href="/seo/referencement-local/"
                        onClick={(e) => { e.preventDefault(); onNavigate('/seo/referencement-local/'); }}
                        className="font-semibold text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] hover:text-[#171916]"
                      >
                        SEO Local Maroc
                      </a>
                      <a
                        href="/seo/seo-maroc/"
                        onClick={(e) => { e.preventDefault(); onNavigate('/seo/seo-maroc/'); }}
                        className="font-semibold text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] hover:text-[#171916]"
                      >
                        Stratégie SEO Maroc
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* 8.75 EN Monthly SEO Consulting Deep-Dive Sections (Month 1-6 Roadmap, Consultant vs Agency, Audit vs Retainer) */}
      {isEn && (
        <>
          <section className="py-16 md:py-20 bg-white border-t border-[#E8EAE5]">
            <div className="max-w-6xl mx-auto px-6 sm:px-8">
              <div className="max-w-3xl mb-10">
                <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                  MONTH-BY-MONTH DELIVERABLES
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171916] tracking-tight mb-3">
                  What Is Included in Monthly SEO Consulting? (Month 1 to Month 6 Roadmap)
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Every monthly SEO consulting retainer follows a structured engineering cadence so you know exactly what is shipped, tested, and measured inside Google Search Console every 30 days.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <div className="rounded-3xl border border-[#E8EAE5] bg-[#FAFAF8] p-6 sm:p-7">
                  <span className="inline-block font-mono text-xs font-bold text-[#276A3C] bg-[#EBF6E4] border border-[#C8E5B4] px-2.5 py-1 rounded-lg mb-3">
                    Month 1
                  </span>
                  <h3 className="text-lg font-bold text-[#171916] mb-2">
                    Forensic Audit, Crawl Cleanup &amp; Quick Wins
                  </h3>
                  <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">
                    Full technical baseline across status codes, canonicals, XML sitemaps, JavaScript rendering, and Core Web Vitals. We ship immediate P0 fixes directly to production and capture Page-2 Google Search Console quick wins.
                  </p>
                </div>

                <div className="rounded-3xl border border-[#E8EAE5] bg-[#FAFAF8] p-6 sm:p-7">
                  <span className="inline-block font-mono text-xs font-bold text-[#276A3C] bg-[#EBF6E4] border border-[#C8E5B4] px-2.5 py-1 rounded-lg mb-3">
                    Months 2–3
                  </span>
                  <h3 className="text-lg font-bold text-[#171916] mb-2">
                    Commercial Silo Rebuilds, Schema &amp; Internal Linking
                  </h3>
                  <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">
                    SERP-driven upgrades of your highest-margin service and product pages, strict one-keyword-per-URL cannibalization governance, structured JSON-LD deployment (Service, FAQPage, Offer), and contextual hub-to-spoke internal linking.
                  </p>
                </div>

                <div className="rounded-3xl border border-[#E8EAE5] bg-[#FAFAF8] p-6 sm:p-7">
                  <span className="inline-block font-mono text-xs font-bold text-[#276A3C] bg-[#EBF6E4] border border-[#C8E5B4] px-2.5 py-1 rounded-lg mb-3">
                    Months 4–6
                  </span>
                  <h3 className="text-lg font-bold text-[#171916] mb-2">
                    Authority Scaling, GEO / AI Overviews &amp; 30-Day GSC Iteration
                  </h3>
                  <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">
                    Data-led expansion into adjacent commercial clusters, entity optimization for Google AI Overviews and LLM citations, CTR testing on Page-1 queries, and monthly conversion-rate refinement tied directly to pipeline inquiries.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-3xl border border-[#E8EAE5] bg-white shadow-[0_6px_28px_rgba(23,25,22,0.03)]">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#171916] text-white">
                      <th className="px-5 py-4 font-bold">Engagement Tier</th>
                      <th className="px-5 py-4 font-bold">Indicative Fee (USD / EUR / GBP)</th>
                      <th className="px-5 py-4 font-bold">Core Monthly Scope</th>
                      <th className="px-5 py-4 font-bold">Best Fit For</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EAE5] text-[#383D36]">
                    <tr>
                      <td className="px-5 py-4 font-bold text-[#171916]">Forensic SEO Diagnostic (One-Off)</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">From $150 / €140 / £120</td>
                      <td className="px-5 py-4">25-point technical &amp; indexation audit + P0/P1 roadmap</td>
                      <td className="px-5 py-4">Validating issues before a retainer</td>
                    </tr>
                    <tr className="bg-[#FAFAF8]">
                      <td className="px-5 py-4 font-bold text-[#171916]">Local &amp; SME Monthly Retainer</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">$450 – $650 / mo</td>
                      <td className="px-5 py-4">Technical fixes, 2–4 page rebuilds/mo, GBP &amp; GSC tracking</td>
                      <td className="px-5 py-4">Service businesses, SaaS startups &amp; B2B SMEs</td>
                    </tr>
                    <tr>
                      <td className="px-5 py-4 font-bold text-[#171916]">Growth, E-Commerce &amp; International</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">$900 – $1,800+ / mo</td>
                      <td className="px-5 py-4">Multi-market hreflang, large catalogs, code PRs &amp; GEO/AI</td>
                      <td className="px-5 py-4">Scaling e-commerce, UK/US/EU &amp; multi-country sites</td>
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
                  INDEPENDENT SENIOR MODEL
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171916] tracking-tight mb-3">
                  Independent Monthly SEO Consultant vs. Traditional Agency Retainer
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Why founders and marketing directors switch from bloated agency retainers to direct senior monthly SEO consulting with hands-on engineering execution.
                </p>
              </div>

              <div className="overflow-x-auto rounded-3xl border border-[#E8EAE5] bg-white shadow-[0_6px_28px_rgba(23,25,22,0.03)]">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#171916] text-white">
                      <th className="px-5 py-4 font-bold">Evaluation Criterion</th>
                      <th className="px-5 py-4 font-bold text-[#92CC64]">Independent Senior Consultant</th>
                      <th className="px-5 py-4 font-bold">Traditional SEO Agency</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EAE5] text-[#383D36]">
                    <tr>
                      <td className="px-5 py-4 font-bold text-[#171916]">Who Works on Your Account</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">100% direct senior specialist &amp; developer</td>
                      <td className="px-5 py-4">Senior sales pitch, then delegated to junior account managers</td>
                    </tr>
                    <tr className="bg-[#FAFAF8]">
                      <td className="px-5 py-4 font-bold text-[#171916]">Code &amp; Technical Implementation</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">Production-ready PRs in React, Next.js, WordPress &amp; Shopify</td>
                      <td className="px-5 py-4">Generic PDF decks waiting months in your dev backlog</td>
                    </tr>
                    <tr>
                      <td className="px-5 py-4 font-bold text-[#171916]">Contract Lock-In</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">Rolling monthly agreement — zero 12-month lock-in</td>
                      <td className="px-5 py-4">Rigid 6- to 12-month minimum commitment clauses</td>
                    </tr>
                    <tr className="bg-[#FAFAF8]">
                      <td className="px-5 py-4 font-bold text-[#171916]">Monthly Fee Efficiency</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">100% of your fee funds engineering &amp; search growth</td>
                      <td className="px-5 py-4">40–60% absorbed by agency overhead and account layers</td>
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
                  DECISION GUIDE
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171916] tracking-tight mb-3">
                  One-Off Forensic Audit vs. Ongoing Monthly Retainer : Which Should You Start With?
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Choosing the right starting point protects your budget and accelerates time-to-ROI based on your internal engineering capacity.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="rounded-3xl border border-[#E8EAE5] bg-[#FAFAF8] p-7 sm:p-8">
                  <h3 className="text-lg sm:text-xl font-bold text-[#171916] mb-3">
                    Start With a One-Off Forensic SEO Audit If…
                  </h3>
                  <ul className="space-y-2.5 text-xs sm:text-sm text-[#383D36]">
                    <li>• You recently suffered a traffic drop after a Google Core Update or site migration.</li>
                    <li>• You already have an in-house developer and need an exact P0/P1 engineering blueprint.</li>
                    <li>• You want to verify your real ranking potential before committing to a monthly retainer.</li>
                  </ul>
                </div>

                <div className="rounded-3xl border border-[#C8E5B4] bg-[#F4FAF0] p-7 sm:p-8 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-[#171916] mb-3">
                      Start With a Monthly SEO Retainer If…
                    </h3>
                    <ul className="space-y-2.5 text-xs sm:text-sm text-[#383D36] mb-5">
                      <li>• You want continuous hands-on implementation across technical SEO, content, and schema.</li>
                      <li>• You compete in a commercial market where competitors publish and optimize every month.</li>
                      <li>• You want 30-day Google Search Console feedback loops compounding qualified pipeline leads.</li>
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-[#C8E5B4]/70 text-xs sm:text-sm">
                    <p className="font-semibold text-[#171916] mb-2">Explore related English SEO services:</p>
                    <div className="flex flex-wrap gap-3">
                      <a
                        href="/en/seo/seo-audit/"
                        onClick={(e) => { e.preventDefault(); onNavigate('/en/seo/seo-audit/'); }}
                        className="font-semibold text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] hover:text-[#171916] cursor-pointer"
                      >
                        Forensic SEO Audit
                      </a>
                      <a
                        href="/en/seo/technical-seo/"
                        onClick={(e) => { e.preventDefault(); onNavigate('/en/seo/technical-seo/'); }}
                        className="font-semibold text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] hover:text-[#171916] cursor-pointer"
                      >
                        Technical SEO Consultant
                      </a>
                      <a
                        href="/en/seo/keyword-research-content/"
                        onClick={(e) => { e.preventDefault(); onNavigate('/en/seo/keyword-research-content/'); }}
                        className="font-semibold text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] hover:text-[#171916] cursor-pointer"
                      >
                        Keyword &amp; Site Analysis
                      </a>
                      <a
                        href="/en/pricing/"
                        onClick={(e) => { e.preventDefault(); onNavigate('/en/pricing/'); }}
                        className="font-semibold text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] hover:text-[#171916] cursor-pointer"
                      >
                        Interactive Pricing Simulator
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* 9. Section 8: Light Mint Pricing & Calculator Anchor Card */}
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
                    {isEn ? 'Instant Estimator' : 'Simulateur Direct'}
                  </span>
                  <span className="font-display font-extrabold text-sm sm:text-base text-white">
                    {isEn ? `From ${currencyInfo.format(1500)}` : `Dès ${currencyInfo.format(1500)}`}
                  </span>
                </div>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171916] tracking-tight mb-3">
                {content.pricingTitle}
              </h2>

              <p className="text-sm sm:text-base text-[#525650] leading-relaxed mb-6">
                {isEn ? (
                  <>
                    Need a custom scope combining technical SEO and modern web development? Use our{' '}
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
                    to calculate your exact budget with transparent line item details.
                  </>
                ) : (
                  <>
                    Vous souhaitez combiner accompagnement SEO et refonte technique moderne ? Utilisez notre{' '}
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
                    pour estimer votre budget selon vos besoins exacts.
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
                {content.pricingBtn}
              </Button>

              <a
                href={bookingPath}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(bookingPath);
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

      {/* Contextual Silo Bridge: Connect Pricing Intent to Specialized SEO Disciplines */}
      <section className="py-12 bg-[#FAFAF8] border-t border-[#E8EAE5]">
        <div className="max-w-6xl mx-auto px-6 sm:px-8">
          <p className="text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-3">
            {isEn ? 'INCLUDED SEO DISCIPLINES & RESOURCES' : 'EXPERTISES SEO INCLUSES & RESSOURCES'}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs sm:text-sm">
            {(isEn
              ? [
                  { url: '/en/seo/keyword-research-content/', label: 'Keyword research & editorial roadmap' },
                  { url: '/en/seo/geo-ai-search/', label: 'GEO & AI search optimization' },
                  { url: '/en/seo/international-seo/', label: 'International & multilingual SEO' },
                  { url: '/en/seo/ecommerce-seo/', label: 'E-commerce SEO retainers' },
                  { url: '/en/seo/seo-morocco/', label: 'Morocco SEO retainer packages' },
                  { url: '/en/blog/', label: 'Technical SEO guides & playbooks' },
                ]
              : [
                  { url: '/seo/recherche-mots-cles-contenu/', label: 'Recherche de mots-clés et stratégie de contenu SEO' },
                  { url: '/seo/geo-recherche-ia/', label: 'Accompagnement GEO (ChatGPT & Perplexity)' },
                  { url: '/seo/seo-international/', label: 'Architecture hreflang et SEO international' },
                  { url: '/seo/seo-ecommerce/', label: 'Accompagnement SEO e-commerce au Maroc' },
                  { url: '/seo/seo-maroc/', label: 'Consultant SEO au Maroc' },
                  { url: '/blog/', label: 'Guides pratiques et ressources SEO' },
                ]
            ).map((item) => (
              <a
                key={item.url}
                href={item.url}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.url);
                }}
                className="inline-flex items-center gap-1.5 font-semibold text-[#171916] hover:text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] decoration-2 transition-colors"
              >
                <span>{item.label}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#276A3C]" />
              </a>
            ))}
          </div>
        </div>
      </section>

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
                  Ready to Scale Your Organic Revenue with{' '}
                  <span className="text-[#92CC64]">
                    Predictable Investments
                  </span>{' '}
                  ?
                </>
              ) : (
                <>
                  Prêt à Développer Votre Acquisition Organique avec un{' '}
                  <span className="text-[#92CC64]">
                    Forfait Clair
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
                <span className="hidden sm:inline">{content.ctaButton}</span>
                <span className="sm:hidden">{isEn ? 'Book Strategy Call (30 min)' : 'Réserver votre consultation (30 min)'}</span>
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
                      <span className="hidden sm:inline">Or review our transparent pricing tiers (from {currencyInfo.format(1500)})</span>
                      <span className="sm:hidden">Review pricing tiers (from {currencyInfo.format(1500)})</span>
                    </>
                  ) : (
                    <>
                      <span className="hidden sm:inline">Ou consulter les forfaits et tarifs détaillés (dès {currencyInfo.format(1500)})</span>
                      <span className="sm:hidden">Consulter les forfaits et tarifs (dès {currencyInfo.format(1500)})</span>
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

