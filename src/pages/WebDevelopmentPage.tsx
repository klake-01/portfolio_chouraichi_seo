/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  TrendingUp, 
  CheckCircle2, 
  Code2, 
  Layers, 
  ShieldCheck, 
  ChevronDown, 
  Sparkles, 
  Smartphone, 
  Lock, 
  ShoppingBag, 
  Monitor, 
  Database,
  Target,
  MapPin,
  Zap
} from 'lucide-react';
import { Language } from '../data/portfolioData';
import { Button } from '../components/ui/Button';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface WebDevelopmentPageProps {
  lang: Language;
  onNavigate: (path: string) => void;
  onOpenContact?: () => void;
}

export const WebDevelopmentPage: React.FC<WebDevelopmentPageProps> = ({
  lang,
  onNavigate,
  onOpenContact,
}) => {
  const isEn = lang === 'en';
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [lang]);

  const toggleFaq = (idx: number) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  const bookingPath = isEn ? '/en/book-a-call/' : '/book-a-call/';
  const pricingPath = isEn ? '/en/pricing/#web' : '/pricing/#web';

  // Scroll Reveal triggers for choreographed entrance motion
  const { ref: statsRef, isVisible: statsVisible } = useScrollReveal<HTMLDivElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: challengesRef, isVisible: challengesVisible } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: solutionsRef, isVisible: solutionsVisible } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: methodologyRef, isVisible: methodologyVisible } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: caseRef, isVisible: caseVisible } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: regionalRef, isVisible: regionalVisible } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: siblingsRef, isVisible: siblingsVisible } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: pricingAnchorRef, isVisible: pricingAnchorVisible } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: faqRef, isVisible: faqVisible } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: ctaRef, isVisible: ctaVisible } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });

  const breadcrumbs = [
    { label: isEn ? 'Home' : 'Accueil', path: isEn ? '/en/' : '/' },
    { label: isEn ? 'Web Development Services' : 'Création de Site Web Maroc', path: isEn ? '/en/web-development/' : '/web-development/' }
  ];

  const content = {
    subtitle: isEn
      ? 'I am Yassine CHOURAICHI, full-stack web developer and SEO specialist. I build corporate showcase websites, high-conversion e-commerce stores, and custom web applications for businesses in Morocco and internationally. Engineered with Vite/React 19, sub-500ms speed, CMI payment gateway integration, and 100% code ownership.'
      : 'Création de site web au Maroc par Yassine CHOURAICHI, ingénieur web et expert SEO : sites vitrines professionnels, boutiques e-commerce CMI/COD et applications React/SaaS. Vitesse Core Web Vitals sur mobile 4G, SEO & GEO intégrés dès le code source, conformité CNDP et tarifs transparents en DH.',
    
    heroPrimaryCta: isEn ? 'Schedule an Engineering Call' : 'Planifier un Échange Stratégique',
    heroSecondaryCta: isEn ? 'Explore Development Pricing' : 'Consulter les Tarifs & Forfaits',

    stats: [
      { 
        value: '< 500ms', 
        label: isEn ? 'Average Largest Contentful Paint (LCP)' : 'Temps de Chargement Moyen (LCP)', 
        desc: isEn ? 'Verified across 4G mobile Moroccan networks' : 'Constaté sur réseau mobile 4G marocain' 
      },
      { 
        value: '100%', 
        label: isEn ? 'Source Code Ownership' : 'Indépendance Technique & Propriété', 
        desc: isEn ? 'Zero monthly SaaS subscription fees or CMS traps' : 'Aucun abonnement mensuel captif, code source livré' 
      },
      { 
        value: 'x3.2', 
        label: isEn ? 'Average Conversion Uplift' : 'Hausse Moyenne du Taux de Conversion', 
        desc: isEn ? 'Attributable to friction-free mobile UX & speed' : 'Grâce à l’expérience mobile fluide et au SEO natif' 
      }
    ],

    // Challenges Section
    challengesTag: isEn ? 'MARKET REALITIES & OPPORTUNITIES' : 'RÉALITÉS DU MARCHÉ MAROCAIN',
    challengesTitle: isEn 
      ? 'Why 85% of Corporate Websites in Morocco Fail to Convert'
      : 'Pourquoi 85% des Sites Internet au Maroc ne Rapportent Aucun Client',
    challengesSubtitle: isEn
      ? 'Most Moroccan businesses invest in generic agencies that deliver slow, bloated templates disconnected from search engine realities and local consumer behavior.'
      : 'Beaucoup d’entreprises confient leur projet à des agences généralistes qui livrent des templates lourds, sans stratégie de conversion ni fondations de référencement.',

    challenges: [
      {
        icon: Monitor,
        title: isEn ? 'The Invisible "Empty Shell"' : 'Le Site Vitrine "Coquille Vide"',
        desc: isEn
          ? 'A visually acceptable website with zero technical SEO structure. It never ranks on Google for commercial queries and brings no inbound phone calls or client inquiries.'
          : 'Un site visuellement acceptable mais techniquement invisible sur Google. Sans architecture de mots-clés ni balisage Schema, il n’engrange aucun lead commercial.'
      },
      {
        icon: Layers,
        title: isEn ? 'Bloated, Fragile WordPress Themes' : 'L’Empilement d’Extensions Lentes',
        desc: isEn
          ? 'Pre-made themes with 30+ installed plugins that take 4 to 6 seconds to load on Moroccan smartphones, frustrating potential clients and causing high bounce rates.'
          : 'Des thèmes achetés en ligne surchargeant le serveur avec 30+ plugins. Résultat : 5 secondes d’attente sur smartphone, fuite des visiteurs et failles de sécurité.'
      },
      {
        icon: Lock,
        title: isEn ? 'Post-Launch Abandonment & Lock-in' : 'La Dépendance et l’Abandon Post-Livraison',
        desc: isEn
          ? 'Agencies that withhold admin credentials, refuse source code handoffs, or disappear when you request essential updates or security patches.'
          : 'Des prestataires injoignables après le solde payé, des accès administratifs verrouillés et aucune formation pour vous permettre de piloter votre site en toute autonomie.'
      },
      {
        icon: Smartphone,
        title: isEn ? 'Slow Mobile Navigation on 4G' : 'Lenteurs et Débordements sur Mobile',
        desc: isEn
          ? 'Over 80% of Moroccan visits occur on mobile. Non-responsive designs with horizontal shifts and high latency destroy conversion rates.'
          : 'Plus de 80% des consultations se font sur smartphone au Maroc. Les mises en page non optimisées et lentes font fuir vos prospects avant même la consultation de votre offre.'
      }
    ],

    // Solutions Grid
    solutionsTag: isEn ? 'ENGINEERED SOLUTIONS' : 'TYPOLOGIES DE SITES WEB & INCLUSIONS',
    solutionsTitle: isEn ? 'Bespoke Web Development Built for Maximum Conversion' : 'Des Solutions Adaptées à Votre Niveau de Maturité Digitale',
    solutionsSubtitle: isEn
      ? 'From professional showcase websites to high-volume transaction e-commerce platforms, every build is crafted to rank on Google and convert visitors.'
      : 'Du site vitrine institutionnel à la boutique e-commerce CMI à fort volume, chaque solution est conçue sur-mesure pour votre marché.',

    solutions: [
      {
        icon: Monitor,
        title: isEn ? 'Corporate Showcase Website' : 'Site Vitrine Professionnel',
        subtitle: isEn ? 'Ideal for SMEs, Consultants & B2B Services' : 'Idéal pour PME, Cabinets, Consultants & Services B2B',
        desc: isEn
          ? 'A polished digital storefront designed to build instant authority, showcase client case studies, and capture qualified inbound phone and WhatsApp inquiries.'
          : 'Une présence digitale haut de gamme conçue pour inspirer confiance, valoriser vos expertises et transformer vos visiteurs en prises de contact qualifiées.',
        features: [
          isEn ? '1 to 5 strategic high-converting pages' : '1 à 5 pages stratégiques sur-mesure',
          isEn ? 'Native SEO on-page metadata & schema' : 'Balisage SEO On-Page & Schema.org natif',
          isEn ? 'Interactive WhatsApp & booking handoff' : 'Formulaire intelligent & bouton WhatsApp direct',
          isEn ? 'Sub-second speed & Core Web Vitals 95+' : 'Vitesse sub-seconde & Score PageSpeed 95+'
        ]
      },
      {
        icon: ShoppingBag,
        title: isEn ? 'High-Performance E-commerce Store' : 'Boutique E-commerce à Forte Vitesse',
        subtitle: isEn ? 'Engineered for Direct Online Sales & Retail' : 'Pour Marques, Distributeurs & Boutiques en Ligne',
        desc: isEn
          ? 'Engineered for smooth multi-item checkouts, local Moroccan payment gateways (CMI, CashPlus), and lightning-fast catalog navigation. Seamless migration from WooCommerce, Shopify, or PrestaShop.'
          : 'Boutique ultra-rapide optimisée pour la conversion, intégrant le paiement sécurisé par carte bancaire marocaine (CMI), CashPlus et le paiement à la livraison. Migration sécurisée depuis WooCommerce, Shopify ou PrestaShop.',
        features: [
          isEn ? 'Integrated CMI, CashPlus & Stripe payment' : 'Intégration passerelle CMI, CashPlus & Stripe',
          isEn ? 'Optimized frictionless mobile checkout' : 'Tunnel d’achat simplifié sans friction',
          isEn ? 'Product Schema & Google Merchant readiness' : 'Balisage Schema Product & Google Shopping',
          isEn ? 'Inventory management & automated order alerts' : 'Gestion des stocks & notifications de commande'
        ]
      },
      {
        icon: Database,
        title: isEn ? 'Custom Web Application & Portals' : 'Plateforme & Application Sur-Mesure',
        subtitle: isEn ? 'For SaaS, Scalable Portals & Complex Workflows' : 'Pour Startups, SaaS, Portails Métiers & APIs Complexes',
        desc: isEn
          ? 'Built with React 19, Fastify backend, and PostgreSQL persistence. High-throughput architecture designed for real-time user dashboards and custom business workflows.'
          : 'Architecture sur-mesure (React, Node/Fastify, PostgreSQL) conçue pour vos besoins métiers complexes : espace client, abonnements, CRM ou flux logistiques.',
        features: [
          isEn ? 'Full-stack TypeScript architecture' : 'Architecture full-stack TypeScript sécurisée',
          isEn ? 'PostgreSQL relational persistence + Redis' : 'Base PostgreSQL + cache Redis haute vitesse',
          isEn ? 'Role-based authentication & API integrations' : 'Authentification par rôles & intégration d’APIs',
          isEn ? 'Enterprise SLA & dedicated maintenance contract' : 'Accompagnement CTO & contrat de maintenance dédié'
        ]
      }
    ],

    // Methodology Section
    methodologyTag: isEn ? 'STRUCTURED EXECUTION ROADMAP' : 'NOTRE MÉTHODE DE CONDUITE EN 5 ÉTAPES',
    methodologyTitle: isEn ? 'A Predictable, Agile Engineering Protocol' : 'Un Déroulement Structuré, Sans Retard ni Surprise',
    methodologySubtitle: isEn
      ? 'From technical scoping to production launch, every milestone is backed by verifiable deliverables.'
      : 'Du cadrage initial à la mise en ligne, chaque étape fait l’objet d’une validation formelle avec le client.',

    phases: [
      {
        number: '01',
        title: isEn ? 'Scoping & Strategy' : 'Cadrage & Cahier des Charges',
        desc: isEn ? 'Detailed requirements, competitor benchmark & target keywords.' : 'Définition des objectifs commerciaux, étude de concurrence & arborescence SEO.'
      },
      {
        number: '02',
        title: isEn ? 'UI/UX Interactive Mockups' : 'Wireframes & Design Figma',
        desc: isEn ? 'Bespoke desktop & mobile layouts reflecting your brand authority.' : 'Maquettes ergonomiques sur-mesure validées avant toute ligne de code.'
      },
      {
        number: '03',
        title: isEn ? 'Clean Development' : 'Développement & SEO Technique',
        desc: isEn ? 'Full-stack TypeScript build with native Schema.org & speed optimizations.' : 'Intégration propre (Vite/React/Fastify), balisage Schema & Core Web Vitals.'
      },
      {
        number: '04',
        title: isEn ? 'QA & Mobile Testing' : 'Recette & Tests E2E',
        desc: isEn ? 'Comprehensive browser testing, payment gateway simulation & CNDP review.' : 'Tests d’achat réels, vérification 3D-Secure, sécurité et conformité légale.'
      },
      {
        number: '05',
        title: isEn ? 'Launch & Training' : 'Mise en Ligne & Formation',
        desc: isEn ? 'Deployment, Google Search Console indexing & handover tutorial.' : 'Déploiement production, indexation Google immédiate & vidéo de formation client.'
      }
    ],

    // Case Study
    caseTag: isEn ? 'VERIFIED CLIENT OUTCOME' : 'ÉTUDE DE CAS CONCRÈTE AU MAROC',
    caseTitle: isEn ? 'How a Casablanca B2B Firm Tripled Inbound Leads With a Modern Site' : 'Comment une Entreprise B2B à Casablanca a Multiplié ses Devis par 3',
    caseDesc: isEn
      ? 'A leading professional services provider in Casablanca operated on a slow, outdated CMS that generated zero leads. We built a custom Vite/React showcase site with native SEO architecture, sub-500ms speed, and friction-free inquiry forms.'
      : 'Une société de services aux entreprises à Casablanca disposait d’un site sous un ancien CMS lent et invisible sur Google. Nous avons reconstruit leur site en React avec une vitesse sub-500ms, un balisage SEO natif et des formulaires optimisés.',
    caseMetrics: [
      { val: '+280%', label: isEn ? 'Inbound Inquiries' : 'Demandes de Devis Entrantes' },
      { val: 'Top 1', label: isEn ? 'On Strategic Keywords' : 'Sur les Requêtes Métiers Clés' },
      { val: '0.45s', label: isEn ? 'Mobile LCP Speed' : 'Vitesse de Chargement LCP' }
    ],

    // Sibling Disciplines
    siblingsTag: isEn ? 'COMPLEMENTARY DISCIPLINES' : 'EXPERTISES SYNERGIQUES LIÉES',
    siblingsTitle: isEn ? 'Explore Related Core Disciplines' : 'Découvrez Nos Autres Prestations Stratégiques',
    siblingsSubtitle: isEn
      ? 'A high-performance website delivers maximum commercial compound return when coupled with specialized SEO engineering.'
      : 'Un site web performant déploie son plein potentiel commercial lorsqu’il est soutenu par une stratégie de référencement naturel pérenne.',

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
        icon: Target,
        title: isEn ? 'Comprehensive SEO Audit' : 'Audit SEO Approfondi',
        desc: isEn ? 'Full-scale diagnostic of crawl logs, canonical tags, backlinks, and competitors.' : 'Diagnostic complet de votre écosystème web pour lever vos freins de positionnement.',
        url: isEn ? '/en/seo/seo-audit/' : '/seo/audit-seo/'
      }
    ],

    // Section 8: Light Mint Pricing Anchor Card
    pricingTag: isEn ? 'TRANSPARENT VALUE-BASED PRICING' : 'INVESTISSEMENT & TARIFICATION CRÉATION DE SITE WEB',
    pricingTitle: isEn ? 'Build a High-Performance Digital Flagship from $420 (3,900 MAD)' : 'Concevez un Site Web Rentable et Pérenne dès 3 900 MAD (DH)',
    pricingDesc: isEn
      ? 'From professional showcase websites to high-volume transaction e-commerce platforms, explore our transparent pricing packages in USD, EUR, and MAD, or schedule an engineering consultation.'
      : 'Du site vitrine clé en main à la plateforme e-commerce CMI à fort volume, découvrez notre grille tarifaire détaillée en dirhams marocains (MAD) sur notre page dédiée ou planifiez un cadrage technique.',
    pricingAnchorText: isEn ? 'web development pricing in Morocco' : 'prix de création de site web au Maroc',
    pricingBtn: isEn ? 'Explore All Pricing Packages' : 'Consulter la Grille des Tarifs',
    pricingConsultBtn: isEn ? 'Schedule a Scoping Call (30 min)' : 'Réserver un Appel de Cadrage (30 min)',

    // Section 10: Dark Obsidian CTA Banner
    ctaTag: isEn ? 'DIRECT SENIOR EXPERT COLLABORATION' : 'COLLABORATION TECHNIQUE DIRECTE',
    ctaTitle: isEn ? 'Ready to Build a High-Performance Digital Flagship?' : 'Prêt à Développer un Site Web Qui Vous Rapporte de Vrais Clients ?',
    ctaDesc: isEn
      ? 'Schedule a direct engineering consultation or request a detailed written quote within 24 hours. Zero sales pitch, just actionable technical architecture.'
      : 'Discutons directement de vos objectifs. Recevez un cahier des charges et un devis clair et transparent sous 24h ouvrées.',
    ctaPrimaryBtn: isEn ? 'Request a Free Quote (24h)' : 'Demander Mon Devis Gratuit (24h)'
  };

  const faqs = isEn ? [
    {
      q: "What is the average timeline for custom web development in Morocco?",
      a: "Standard corporate showcase websites are deployed in 2 to 3 weeks. Full-featured e-commerce stores with Moroccan CMI payment gateways take 3 to 5 weeks. Complex web applications are delivered in structured 2-week agile sprints."
    },
    {
      q: "Will my website be 100% compliant with Moroccan CNDP regulations?",
      a: "Yes. Every website we build includes mandatory CNDP legal declarations (Law 09-08), secure user consent banners, explicit privacy policy registers, and compliant data storage."
    },
    {
      q: "Which online payment gateways can be integrated in Morocco?",
      a: "We integrate CMI (Centre Monétique Interbancaire) for local Moroccan bank cards, CashPlus for local cash checkout, and Stripe or PayPal for international customers."
    },
    {
      q: "Why choose custom web engineering over a pre-made WordPress template?",
      a: "Pre-made WordPress templates bundle 30+ plugins that cause security vulnerabilities, high mobile latency (3-5s load), and poor Google Core Web Vitals. Our custom Vite/React and Next.js architecture loads in sub-500ms and achieves 95+ PageSpeed scores. For businesses already operating on WooCommerce, Shopify, or PrestaShop, we provide expert performance upgrades or headless migrations."
    },
    {
      q: "Do you support clients across Morocco in Casablanca, Marrakech, and Tangier?",
      a: "Yes. We actively partner with companies in Casablanca, Rabat, Marrakech, Tangier, and throughout Morocco, as well as European and GCC international brands seeking high-performance web development."
    },
    {
      q: "Are hosting and domain names included in your pricing?",
      a: "We provide complete configuration for high-performance edge hosting (Cloudflare / VPS) and official .ma domain registration via ANRT-accredited registrars, ensuring full legal ownership and zero hidden renewal markups."
    }
  ] : [
    {
      q: "Quel est le délai moyen pour la création d'un site web professionnel au Maroc ?",
      a: "Un site vitrine professionnel est généralement conçu et mis en ligne en 2 à 3 semaines. Une boutique e-commerce avec intégration CMI prend entre 3 et 5 semaines. Les plateformes web et portails sur-mesure sont livrés par sprints méthodologiques de 2 semaines."
    },
    {
      q: "Mon site internet sera-t-il 100% conforme à la loi CNDP au Maroc ?",
      a: "Absolument. Chaque site est conçu en stricte conformité avec la loi 09-08 relative à la protection des données personnelles au Maroc : mentions légales, registre de consentement conforme CNDP, politique de confidentialité et sécurité des formulaires."
    },
    {
      q: "Quelles solutions de paiement en ligne puis-je intégrer au Maroc ?",
      a: "Nous intégrons les passerelles officielles du CMI (Centre Monétique Interbancaire) pour les cartes marocaines et internationales, CashPlus pour les règlements de proximité, ainsi que Stripe et PayPal pour vos clients export."
    },
    {
      q: "Pourquoi privilégier le développement sur-mesure face à un thème WordPress classique ?",
      a: "Les thèmes WordPress génériques empilent 30+ extensions qui ralentissent le chargement (3 à 5 secondes sur mobile) et multiplient les failles de sécurité. Notre stack moderne (React, Next.js, Fastify) charge en moins de 500 ms, obtient 95+ sur Google PageSpeed et vous garantit 100% de propriété du code. Pour les boutiques sous WooCommerce, Shopify ou PrestaShop, nous proposons également des refontes headless et des optimisations de vitesse de premier plan."
    },
    {
      q: "Intervenez-vous auprès des entreprises partout au Maroc (Casablanca, Marrakech, Tanger) ?",
      a: "Oui, nous collaborons avec des PME, industries et professionnels à Casablanca, Marrakech, Tanger, Rabat, Fès et dans tout le Maroc, ainsi qu'avec des clients en France, en Suisse et aux Émirats Arabes Unis."
    },
    {
      q: "L'hébergement et le nom de domaine en .ma sont-ils inclus ?",
      a: "Nous prenons en charge la configuration technique complète de votre hébergement cloud ultra-rapide et l'enregistrement de votre nom de domaine officiel .ma auprès de l'ANRT. Vous restez l'unique propriétaire légal de vos actifs."
    }
  ];

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#171916] selection:bg-[#92CC64]/30 selection:text-[#171916]">
      {/* 1. Accessible Breadcrumbs with Tight Header Clearance */}
      <nav 
        aria-label={isEn ? 'Breadcrumbs' : 'Fil d’ariane'} 
        className="max-w-6xl mx-auto px-6 sm:px-8 py-1.5 sm:py-2 text-xs text-[#525650]"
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

      {/* 2. Hero Section: Web Development in Morocco */}
      <section className="relative pt-1 sm:pt-2 md:pt-3 pb-12 sm:pb-16 md:pb-20 overflow-hidden">
        {/* Subtle Ambient Radial Glow */}
        <div 
          className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-[#92CC64]/10 rounded-full blur-[140px] pointer-events-none" 
          aria-hidden="true" 
        />

        <div className="max-w-6xl mx-auto px-6 sm:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Column: Heading and CTAs */}
            <div className="lg:col-span-7">
              {/* Hero category badge permanently eradicated */}

              {/* Main H1 Title: Green Gradient Word Styling & Hand-Drawn SVG Underline */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-5xl font-black text-[#171916] tracking-tight leading-[1.12] mb-6 text-balance">
                {isEn ? (
                  <>
                    Accelerate your business with{' '}
                    <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">
                      custom web development
                    </span>{' '}
                    engineered in{' '}
                    <span className="relative inline-block sm:whitespace-nowrap">
                      <span className="relative z-10 text-[#171916]">Morocco.</span>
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
                    Création de{' '}
                    <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">
                      Site Web au Maroc
                    </span>{' '}
                    : Ingénierie Sur-Mesure, Performance &amp;{' '}
                    <span className="relative inline-block sm:whitespace-nowrap">
                      <span className="relative z-10 text-[#171916]">SEO Natif.</span>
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
              <p className="text-base sm:text-lg text-[#525650] leading-relaxed mb-8 max-w-2xl font-normal">
                {content.subtitle}
              </p>

              {/* Dual Action Buttons (Canonical Button Component with #99d868 Mint Glow — No Price in Button) */}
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
                  className="w-full sm:w-auto shrink-0 shadow-sm hover:shadow cursor-pointer"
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
                  className="w-full sm:w-auto shrink-0 border-[#D5D8D0] hover:border-[#171916] text-[#171916] cursor-pointer"
                >
                  {content.heroSecondaryCta}
                </Button>
              </div>

              {/* Three Value Indicators */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 border-t border-[#E8EAE5]">
                <div className="flex flex-col pl-2.5 sm:pl-0 border-l-2 sm:border-l-0 border-[#276A3C]/40 sm:border-transparent">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#171916] mb-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#276A3C]" />
                    <span>{isEn ? '100% Code Ownership' : 'Code 100% Propriétaire'}</span>
                  </div>
                  <span className="text-[11px] text-[#525650]">
                    {isEn ? 'Zero monthly SaaS lock-in' : 'Zéro abonnement captif'}
                  </span>
                </div>

                <div className="flex flex-col pl-2.5 sm:pl-0 border-l-2 sm:border-l-0 border-[#276A3C]/40 sm:border-transparent">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#171916] mb-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#276A3C]" />
                    <span>{isEn ? 'Moroccan CNDP Law 09-08' : 'Conformité CNDP Loi 09-08'}</span>
                  </div>
                  <span className="text-[11px] text-[#525650]">
                    {isEn ? 'Data sovereignty & RGPD' : 'Protection des données & CNDP'}
                  </span>
                </div>

                <div className="flex flex-col pl-2.5 sm:pl-0 border-l-2 sm:border-l-0 border-[#276A3C]/40 sm:border-transparent">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#171916] mb-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#276A3C]" />
                    <span>{isEn ? 'Score PageSpeed 95+' : 'Score PageSpeed 95+'}</span>
                  </div>
                  <span className="text-[11px] text-[#525650]">
                    {isEn ? 'Sub-500ms speed guaranteed' : 'Vitesse sub-500ms garantie'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive 3D Tilt Web Architecture Visualizer */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-[#E8EAE5] bg-white p-6 sm:p-7 shadow-[0_12px_40px_rgba(23,25,22,0.06)] hover:shadow-[0_20px_50px_rgba(23,25,22,0.1)] transition-all duration-300 relative overflow-hidden group">
                <div className="flex items-center justify-between pb-4 border-b border-[#F1F2EE] mb-4">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-[#EF4444]" />
                    <span className="w-3 h-3 rounded-full bg-[#F59E0B]" />
                    <span className="w-3 h-3 rounded-full bg-[#10B981]" />
                    <span className="text-xs font-mono text-[#60655C] ml-2">architecture-spec.ts</span>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#166534] border border-[#BBF7D0]">
                    PageSpeed: 99/100
                  </span>
                </div>

                <div className="space-y-3 font-mono text-xs">
                  <div className="p-3.5 rounded-xl bg-[#FAFAF8] border border-[#E8EAE5]">
                    <p className="text-[#0E7490] font-semibold">// Architecture & Performance</p>
                    <p className="text-[#171916] mt-1">Framework: <span className="text-[#166534] font-semibold">Vite React 19 + TypeScript</span></p>
                    <p className="text-[#171916]">Styling: <span className="text-[#166534] font-semibold">Tailwind CSS v4 (@theme)</span></p>
                    <p className="text-[#171916]">Gateways: <span className="text-[#166534] font-semibold">CMI + CashPlus + Stripe</span></p>
                    <p className="text-[#171916]">Server Latency: <span className="text-[#166534] font-bold">&lt; 180ms TTFB</span></p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-1 text-center">
                    <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                      <p className="text-[10px] text-[#64748B] uppercase font-bold tracking-wider">{isEn ? 'First Paint (FCP)' : 'Premier Rendu (FCP)'}</p>
                      <p className="text-lg font-black text-[#047857] mt-0.5">0.4s</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                      <p className="text-[10px] text-[#64748B] uppercase font-bold tracking-wider">{isEn ? 'Layout Shift (CLS)' : 'Stabilité (CLS)'}</p>
                      <p className="text-lg font-black text-[#047857] mt-0.5">0.00</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-[#F1F2EE] flex items-center justify-between text-[11px] text-[#525650]">
                  <span className="flex items-center gap-1.5 font-medium text-[#166534]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isEn ? '100% CNDP Compliant' : 'Conforme CNDP Maroc'}</span>
                  </span>
                  <span className="font-mono text-[#60655C]">Casablanca, MA</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. Stats Strip: Measurable Impact (Bento Cards with Tabular Numerals) */}
      <div ref={statsRef} className="bg-white py-12 border-y border-[#E8EAE5]">
        <div className="max-w-6xl mx-auto px-6 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {content.stats.map((stat, idx) => {
              const StatIcon = idx === 0 ? Zap : idx === 1 ? ShieldCheck : TrendingUp;
              const badgeLabel = idx === 0 
                ? (isEn ? 'Speed Latency' : 'Temps d’Accès') 
                : idx === 1 
                ? (isEn ? 'Full Independence' : 'Souveraineté') 
                : (isEn ? 'Revenue Impact' : 'Gains Mesurés');
              return (
                <div 
                  key={idx}
                  style={{ transitionDelay: `${idx * 80}ms` }}
                  className={`bg-[#FAFAF8] p-6 sm:p-7 rounded-2xl border border-[#E8EAE5] shadow-xs hover:border-[#92CC64] hover:-translate-y-1.5 hover:shadow-[0_16px_36px_rgba(23,25,22,0.06)] transition-all duration-300 flex flex-col justify-between group ${
                    statsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F1F2EE] text-[#525650] text-xs font-mono font-medium border border-[#E8EAE5] group-hover:border-[#C8E5B4] group-hover:bg-[#EBF6E4] group-hover:text-[#276A3C] transition-colors">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                        {badgeLabel}
                      </span>
                      <div className="w-8 h-8 rounded-lg bg-white border border-[#E8EAE5] flex items-center justify-center group-hover:border-[#C8E5B4] group-hover:bg-[#EBF6E4] transition-colors shadow-2xs">
                        <StatIcon className="w-4 h-4 text-[#70756D] group-hover:text-[#276A3C] transition-colors" />
                      </div>
                    </div>

                    <div className="font-display font-black text-3xl sm:text-4xl text-[#171916] tracking-tight mb-2 tabular-nums">
                      {stat.value}
                    </div>
                    
                    <div className="font-bold text-sm sm:text-base text-[#171916] mb-1.5 leading-snug group-hover:text-[#276A3C] transition-colors">
                      {stat.label}
                    </div>
                  </div>

                  <div className="text-xs text-[#525650] leading-relaxed pt-3 mt-3 border-t border-[#E8EAE5]">
                    {stat.desc}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Section 3: Market Friction / Challenges (Diagnostic Bento Cards) */}
      <section ref={challengesRef} className="py-16 md:py-24 max-w-6xl mx-auto px-6 sm:px-8">
        <div className={`max-w-2xl mb-12 transition-all duration-700 ease-out ${
          challengesVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] text-xs font-mono font-medium tracking-wide mb-4 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
            <span>{content.challengesTag}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-4">
            {content.challengesTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
            {content.challengesSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {content.challenges.map((c, idx) => {
            const IconComp = c.icon;
            return (
              <div 
                key={idx} 
                style={{ transitionDelay: `${idx * 80}ms` }}
                className={`bg-white p-6 sm:p-7 rounded-2xl border border-[#E8EAE5] shadow-[0_4px_20px_rgba(23,25,22,0.03)] hover:shadow-[0_16px_36px_rgba(23,25,22,0.08)] hover:border-[#92CC64] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group ${
                  challengesVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="font-mono text-xs font-bold text-[#991B1B] bg-[#FEE2E2] px-2.5 py-1 rounded-md border border-[#FECACA]">
                      0${idx + 1}
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#FEE2E2]/60 text-[#991B1B] flex items-center justify-center font-bold text-sm shadow-2xs group-hover:scale-105 transition-transform">
                      <IconComp className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-[#171916] mb-2.5 group-hover:text-[#276A3C] transition-colors">
                    {c.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">
                    {c.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Section 4: Service Typologies (Crisp White Background) */}
      <section ref={solutionsRef} className="bg-white py-16 md:py-24 border-y border-[#E8EAE5]">
        <div className="max-w-6xl mx-auto px-6 sm:px-8">
          <div className={`max-w-2xl mb-16 transition-all duration-700 ease-out ${
            solutionsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#CFFAFE] border border-[#A5F3FC] text-[#0E7490] text-xs font-mono font-medium tracking-wide mb-4 shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0891B2]" />
              <span>{content.solutionsTag}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-4">
              {content.solutionsTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
              {content.solutionsSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {content.solutions.map((sol, idx) => {
              const IconComp = sol.icon;
              const isHighlight = idx === 1;
              return (
                <div 
                  key={idx} 
                  className={`p-8 rounded-3xl flex flex-col justify-between transition-all duration-300 ${
                    isHighlight 
                      ? 'border-2 border-[#171916] bg-white shadow-xl relative' 
                      : 'border border-[#E8EAE5] bg-[#FAFAF8] hover:border-[#92CC64] hover:shadow-md'
                  }`}
                >
                  {isHighlight && (
                    <div className="absolute -top-3 right-6 px-3 py-1 rounded-full bg-[#171916] text-[#92CC64] text-[11px] font-mono font-bold tracking-wider uppercase">
                      {isEn ? 'Most Requested' : 'Forte Demande'}
                    </div>
                  )}

                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-[#EBF6E4] text-[#166534] flex items-center justify-center mb-6">
                      <IconComp className="w-6 h-6 text-[#276A3C]" />
                    </div>

                    <h3 className="text-xl font-bold text-[#171916] mb-1.5">
                      {sol.title}
                    </h3>
                    <p className="text-xs text-[#0E7490] font-semibold mb-4">
                      {sol.subtitle}
                    </p>
                    <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-6">
                      {sol.desc}
                    </p>

                    <ul className="space-y-2.5 text-xs text-[#171916] mb-6 pt-4 border-t border-[#E8EAE5]">
                      {sol.features.map((feat, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#3F7A1F] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-[#E8EAE5]">
                    <Button
                      variant={isHighlight ? 'primary' : 'secondary'}
                      size="md"
                      withGlow={isHighlight}
                      href={pricingPath}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(pricingPath);
                      }}
                      icon={<ArrowRight className="w-4 h-4 text-[#171916]" />}
                      iconPosition="right"
                      iconAnimation="horizontal"
                      className="w-full justify-center text-xs font-bold"
                    >
                      {isEn ? 'View Pricing & Inclusions' : 'Découvrir les Tarifs & Inclusions'}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Section 5: 5-Phase Engineering Protocol (Enhanced UI & Motion) */}
      <section id="methodologie" ref={methodologyRef} className="py-16 md:py-24 max-w-6xl mx-auto px-6 sm:px-8">
        <div className={`max-w-2xl mb-16 transition-all duration-700 ease-out ${
          methodologyVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-medium tracking-wide mb-4 shadow-2xs">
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {content.phases.map((step) => (
            <div 
              key={step.number} 
              className="bg-white p-6 sm:p-7 rounded-3xl border border-[#E8EAE5] shadow-[0_4px_20px_rgba(23,25,22,0.03)] hover:shadow-[0_16px_36px_rgba(23,25,22,0.08)] hover:border-[#92CC64] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group cursor-default"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="text-xs font-mono font-bold text-[#3F7A1F] tracking-wider px-2.5 py-1 rounded-lg bg-[#EBF6E4] border border-[#C8E5B4] group-hover:bg-[#92CC64] group-hover:text-[#171916] transition-colors">
                    PHASE {step.number}
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E8EAE5] group-hover:bg-[#92CC64] transition-colors" />
                </div>
                <h3 className="text-base font-bold text-[#171916] mb-2.5 group-hover:text-[#276A3C] transition-colors">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Section 6: Verified Social Proof / Client Case Study */}
      <section ref={caseRef} className="py-8 max-w-6xl mx-auto px-6 sm:px-8">
        <div className={`rounded-3xl p-8 sm:p-12 bg-white border border-[#E8EAE5] shadow-[0_12px_40px_rgba(23,25,22,0.04)] transition-all duration-700 ease-out ${
          caseVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}>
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

      {/* 8. Regional Presence in Morocco (Crisp White Background) */}
      <section ref={regionalRef} className="bg-white py-12 border-y border-[#E8EAE5]">
        <div className={`max-w-6xl mx-auto px-6 sm:px-8 transition-all duration-700 ease-out ${
          regionalVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}>
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="text-center lg:text-left">
              <p className="text-xs font-mono font-bold uppercase tracking-wider text-[#0E7490]">
                {isEn ? 'Morocco & International Regional Coverage' : 'Présence & Accompagnement Régional au Maroc'}
              </p>
              <h3 className="text-sm sm:text-base font-bold text-[#171916] mt-1">
                {isEn
                  ? 'Supporting ambitious brands in Casablanca, Rabat, Marrakech, Tangier, and internationally'
                  : 'Intervention directe auprès des entreprises à Casablanca, Rabat, Marrakech, Tanger, Fès et à l’international'}
              </h3>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {['Casablanca', 'Rabat', 'Marrakech', 'Tanger', 'Fès', 'Agadir'].map((city) => (
                <span
                  key={city}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAFAF8] border border-[#E8EAE5] text-xs font-semibold text-[#171916] shadow-2xs"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#276A3C]" />
                  <span>{city}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9. Section 7: Sibling Disciplines (#FAFAF8 Canvas) */}
      <section ref={siblingsRef} className="py-16 md:py-24 max-w-6xl mx-auto px-6 sm:px-8">
        <div className={`max-w-2xl mb-12 transition-all duration-700 ease-out ${
          siblingsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-medium tracking-wide mb-4 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
            <span>{content.siblingsTag}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171916] tracking-tight mb-3">
            {content.siblingsTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">
            {content.siblingsSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {content.siblings.map((sib, idx) => {
            const IconComp = sib.icon;
            return (
              <a
                key={idx}
                href={sib.url}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(sib.url);
                }}
                style={{ transitionDelay: `${idx * 90}ms` }}
                className={`p-7 rounded-3xl bg-white border border-[#E8EAE5] shadow-[0_4px_20px_rgba(23,25,22,0.03)] hover:border-[#92CC64] hover:shadow-[0_16px_40px_rgba(146,204,100,0.15)] hover:-translate-y-1.5 transition-all duration-300 group flex flex-col justify-between cursor-pointer relative overflow-hidden ${
                  siblingsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
              >
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-[#EBF6E4] text-[#276A3C] flex items-center justify-center mb-5 group-hover:scale-105 transition-transform shadow-xs">
                    <IconComp className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-[#171916] mb-2 group-hover:text-[#276A3C] transition-colors">
                    {sib.title}
                  </h3>
                  <p className="text-xs text-[#525650] leading-relaxed mb-4">
                    {sib.desc}
                  </p>
                </div>
                <div className="text-xs font-bold text-[#276A3C] flex items-center gap-1 pt-3 border-t border-[#F1F2EE]">
                  <span>{isEn ? 'Explore Discipline' : 'Découvrir la prestation'}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* 9.5 FR Mother Hub SERP Blueprint: SEO-First vs Low-Cost/IA & 2026 Moroccan DH Budget Matrix */}
      {!isEn && (
        <>
          <section className="py-16 md:py-20 bg-white border-y border-[#E8EAE5]">
            <div className="max-w-6xl mx-auto px-6 sm:px-8">
              <div className="max-w-3xl mb-10">
                <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                  COMPARATIF INGÉNIERIE VS LOW-COST
                </span>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-3">
                  Site Web Sur-Mesure SEO-First vs. Site Low-Cost ou Généré par IA (Comparatif)
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Au Maroc, un site à 1 500 DH généré à la chaîne finit presque toujours par coûter trois fois plus cher en refonte et en publicité perdue. Voici ce qui différencie une véritable ingénierie web conçue pour dominer Google et les IA.
                </p>
              </div>

              <div className="overflow-x-auto rounded-3xl border border-[#E8EAE5] bg-white shadow-[0_6px_28px_rgba(23,25,22,0.03)]">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#171916] text-white">
                      <th className="px-5 py-4 font-bold">Critère Décisif</th>
                      <th className="px-5 py-4 font-bold text-[#92CC64]">Site Sur-Mesure SEO-First</th>
                      <th className="px-5 py-4 font-bold">Site Low-Cost / Généré par IA</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EAE5] text-[#383D36]">
                    <tr>
                      <td className="px-5 py-4 font-bold text-[#171916]">Vitesse Mobile 4G &amp; Core Web Vitals</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">LCP &lt; 1,2s sur 4G marocaine, images WebP, code minifié sans surcharge</td>
                      <td className="px-5 py-4">4 à 8 secondes sur mobile, 25+ plugins lourds, rebond élevé</td>
                    </tr>
                    <tr className="bg-[#FAFAF8]">
                      <td className="px-5 py-4 font-bold text-[#171916]">Visibilité Google &amp; Moteurs IA (GEO)</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">Architecture sémantique, pré-rendu HTML, schémas JSON-LD &amp; balises propres</td>
                      <td className="px-5 py-4">Pages clonées non indexées, aucune donnée structurée, zéro trafic organique</td>
                    </tr>
                    <tr>
                      <td className="px-5 py-4 font-bold text-[#171916]">Propriété du Code &amp; Conformité CNDP</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">100 % propriétaire (dépôt Git), hébergement souverain &amp; Loi 09-08</td>
                      <td className="px-5 py-4">Abonnement captif ou template piraté sans garantie de sécurité</td>
                    </tr>
                    <tr className="bg-[#FAFAF8]">
                      <td className="px-5 py-4 font-bold text-[#171916]">Coût Réel sur 24 Mois</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">Actif rentable qui génère des leads qualifiés sans dépendre 100 % des Ads</td>
                      <td className="px-5 py-4">Refonte obligatoire sous 6–12 mois + perte de crédibilité commerciale</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section className="py-16 md:py-20 max-w-6xl mx-auto px-6 sm:px-8">
            <div className="max-w-3xl mb-10">
              <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                BUDGETS &amp; TYPOLOGIES 2026
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-3">
                Quel Type de Site Web &amp; Quel Budget Prévoir au Maroc en 2026 ?
              </h2>
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                Chaque entreprise a un objectif distinct : crédibilité B2B, vente en ligne avec paiement CMI/COD, application SaaS ou refonte SEO. Consultez nos fourchettes transparentes en DH HT et accédez directement à la spécialité adaptée :
              </p>
            </div>

            <div className="overflow-x-auto rounded-3xl border border-[#E8EAE5] bg-white shadow-[0_6px_28px_rgba(23,25,22,0.03)] mb-8">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[#171916] text-white">
                    <th className="px-5 py-4 font-bold">Type de Projet</th>
                    <th className="px-5 py-4 font-bold">Inclusions Clés</th>
                    <th className="px-5 py-4 font-bold">Délai Moyen</th>
                    <th className="px-5 py-4 font-bold">Budget Indicatif (HT)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EAE5] text-[#383D36]">
                  <tr>
                    <td className="px-5 py-4 font-bold text-[#171916]">Site Vitrine Pro &amp; SEO Natif</td>
                    <td className="px-5 py-4">Design sur-mesure, WordPress propre ou React, Core Web Vitals 95+, formulaire WhatsApp/CRM</td>
                    <td className="px-5 py-4">2 à 3 semaines</td>
                    <td className="px-5 py-4 font-semibold text-[#276A3C]">Dès 3 900 DH</td>
                  </tr>
                  <tr className="bg-[#FAFAF8]">
                    <td className="px-5 py-4 font-bold text-[#171916]">Boutique E-Commerce (CMI &amp; COD)</td>
                    <td className="px-5 py-4">Passerelle CMI / Stripe, paiement à la livraison, tunnel rapide mobile &amp; SEO fiches produits</td>
                    <td className="px-5 py-4">3 à 5 semaines</td>
                    <td className="px-5 py-4 font-semibold text-[#276A3C]">9 500 – 25 000 DH</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-bold text-[#171916]">Application Web React / SaaS</td>
                    <td className="px-5 py-4">Portail client B2B, API Node/PostgreSQL, auth RBAC &amp; hébergement souverain CNDP</td>
                    <td className="px-5 py-4">4 à 10 semaines</td>
                    <td className="px-5 py-4 font-semibold text-[#276A3C]">35 000 – 120 000 DH</td>
                  </tr>
                  <tr className="bg-[#FAFAF8]">
                    <td className="px-5 py-4 font-bold text-[#171916]">Refonte de Site Sans Perte SEO</td>
                    <td className="px-5 py-4">Cartographie 301 complète, préservation des positions Google &amp; modernisation UX/vitesse</td>
                    <td className="px-5 py-4">3 à 5 semaines</td>
                    <td className="px-5 py-4 font-semibold text-[#276A3C]">Dès 6 500 DH</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="p-6 rounded-3xl bg-[#F4FAF0] border border-[#C8E5B4] flex flex-col gap-3">
              <p className="text-xs sm:text-sm font-bold text-[#171916]">
                Accès direct à nos pôles spécialisés de développement web &amp; mobile au Maroc :
              </p>
              <div className="flex flex-wrap gap-3 text-xs sm:text-sm">
                {[
                  { label: 'Refonte de Site Web & Migration SEO', url: '/web-development/website-redesign/' },
                  { label: 'Développement React Marrakech & SaaS', url: '/web-development/web-applications/' },
                  { label: 'Développement Mobile iOS & Android', url: '/web-development/mobile-apps/' },
                  { label: 'Création Site E-Commerce CMI', url: '/web-development/ecommerce/' },
                  { label: 'Développement WordPress Sur-Mesure', url: '/web-development/wordpress/' },
                  { label: 'Simulateur de Tarifs en DH', url: '/pricing/' },
                ].map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.url);
                    }}
                    className="font-semibold text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] hover:text-[#171916] cursor-pointer"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {/* 10. Section 8: Light Mint Pricing Anchor Card */}
      <section ref={pricingAnchorRef} className="py-8 max-w-6xl mx-auto px-6 sm:px-8">
        <div className={`relative rounded-3xl overflow-hidden border border-[#C8E5B4] bg-gradient-to-br from-[#EBF6E4] via-[#F3F9EE] to-white p-8 sm:p-10 md:p-12 shadow-[0_12px_40px_rgba(39,106,60,0.06)] hover:shadow-[0_20px_50px_rgba(39,106,60,0.12)] transition-all duration-700 ease-out group ${
          pricingAnchorVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}>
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
                    {isEn ? '$420 · 390 €' : '3 900 DH'}
                  </span>
                </div>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171916] tracking-tight mb-3">
                {content.pricingTitle}
              </h2>

              <p className="text-sm sm:text-base text-[#525650] leading-relaxed mb-6">
                {isEn ? (
                  <>
                    From turnkey showcase websites to complex e-commerce platforms, explore our transparent{' '}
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
                    or schedule an engineering consultation to scope your project.
                  </>
                ) : (
                  <>
                    Du site vitrine clé en main à la plateforme e-commerce CMI à fort volume, découvrez le{' '}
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
                    ou planifiez un échange de cadrage technique pour obtenir un chiffrage immédiat.
                  </>
                )}
              </p>

              {/* 3 Executive Reassurance Pills */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 border border-[#E8EAE5] text-xs font-semibold text-[#171916] shadow-2xs group-hover:border-[#C8E5B4] transition-colors">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#276A3C]" />
                  <span>{isEn ? 'Fixed transparent scopes' : 'Grille tarifaire sans frais cachés'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 border border-[#E8EAE5] text-xs font-semibold text-[#171916] shadow-2xs group-hover:border-[#C8E5B4] transition-colors">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#276A3C]" />
                  <span>{isEn ? '100% source code ownership' : 'Code source 100% propriétaire'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 border border-[#E8EAE5] text-xs font-semibold text-[#171916] shadow-2xs group-hover:border-[#C8E5B4] transition-colors">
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
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/book:translate-x-1" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 11. Section 9: FAQ Accordion with Schema.org FAQPage (Crisp White Background) */}
      <section ref={faqRef} className="bg-white py-16 md:py-24 border-y border-[#E8EAE5]">
        <div className={`max-w-4xl mx-auto px-6 sm:px-8 transition-all duration-700 ease-out ${
          faqVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}>
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-medium tracking-wide mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
              <span>{isEn ? 'FREQUENTLY ASKED QUESTIONS' : 'QUESTIONS FRÉQUENTES'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-4">
              {isEn ? 'Everything You Need to Know About Web Creation in Morocco' : 'Questions Fréquentes sur la Création de Site au Maroc'}
            </h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => {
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
                    <span className="text-sm sm:text-base font-bold text-[#171916] pr-4">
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

      {/* Cross-Silo SEO, Mobile & Guides Bridge */}
      <section className="py-10 bg-[#FAFAF8] border-b border-[#E8EAE5]">
        <div className="max-w-6xl mx-auto px-6 sm:px-8 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm">
          {(isEn
            ? [
                { url: '/en/web-development/mobile-apps/', label: 'Custom mobile app development (iOS & Android)' },
                { url: '/en/web-development/wordpress/', label: 'Custom WordPress engineering' },
                { url: '/en/seo/', label: 'SEO-first search strategy & consulting' },
                { url: '/en/blog/', label: 'Technical engineering & SEO guides' },
              ]
            : [
                { url: '/web-development/mobile-apps/', label: 'Création d’applications mobiles iOS & Android' },
                { url: '/web-development/wordpress/', label: 'Développement WordPress sur mesure' },
                { url: '/seo/', label: 'Stratégie de référencement naturel (SEO)' },
                { url: '/blog/', label: 'Guides techniques refonte, performance & SEO' },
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
      </section>

      {/* 12. Section 10: Obsidian Dark Final CTA Conversion Hub with Atmospheric Glow & Matrix Canvas */}
      <section ref={ctaRef} className="py-16 md:py-24 max-w-6xl mx-auto px-4 sm:px-6 md:px-8 w-full">
        <div className={`bg-[#171B19] rounded-3xl p-6 sm:p-12 md:p-16 text-center text-white relative overflow-hidden shadow-[0_24px_60px_rgba(23,25,22,0.25)] border border-white/10 transition-all duration-700 ease-out ${
          ctaVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}>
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
                  Ready to Build a High-Performance{' '}
                  <span className="text-[#92CC64]">
                    Digital Flagship
                  </span>{' '}
                  ?
                </>
              ) : (
                <>
                  Prêt à Développer un Site Web Qui Vous Rapporte de{' '}
                  <span className="text-[#92CC64]">
                    Vrais Clients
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
                href={bookingPath}
                icon={<ArrowRight className="w-4 h-4 text-[#171916] shrink-0" strokeWidth={2.4} />}
                iconPosition="right"
                iconAnimation="horizontal"
                onClick={(e) => {
                  e.preventDefault();
                  if (onOpenContact) {
                    onOpenContact();
                  } else {
                    onNavigate(bookingPath);
                  }
                }}
                className="w-full sm:w-auto max-w-full text-xs sm:text-sm md:text-[15px] px-4 sm:px-7 h-auto min-h-[48px] sm:h-14 py-3 sm:py-0 whitespace-normal sm:whitespace-nowrap text-center leading-snug shadow-[0_4px_24px_rgba(146,204,100,0.25)] cursor-pointer"
              >
                <span>{content.ctaPrimaryBtn}</span>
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
                      <span className="hidden sm:inline">Or review our transparent development pricing tiers (from $420)</span>
                      <span className="sm:hidden">Consulter les forfaits et tarifs (dès 3 900 DH)</span>
                    </>
                  ) : (
                    <>
                      <span className="hidden sm:inline">Ou consulter les forfaits et tarifs détaillés en ligne (dès 3 900 DH)</span>
                      <span className="sm:hidden">Consulter les forfaits et tarifs (dès 3 900 DH)</span>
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
                <span>{isEn ? 'Preliminary Architecture Scoping' : 'Cadrage préliminaire d’architecture'}</span>
              </span>
              <span aria-hidden="true" className="text-white/30 hidden sm:inline">·</span>
              <span className="flex items-center gap-1.5 text-center sm:text-left justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#92CC64] shrink-0" />
                <span>{isEn ? '100% Code Ownership' : 'Code source 100% garanti'}</span>
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
