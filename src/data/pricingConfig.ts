/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type SupportedCurrency = 'MAD' | 'EUR' | 'USD' | 'GBP' | 'AED';

export interface CurrencyRate {
  symbol: string;
  label: string;
  rateFromMad: number; // Multiply MAD by this to get foreign currency
  format: (amount: number) => string;
}

export const CURRENCY_RATES: Record<SupportedCurrency, CurrencyRate> = {
  MAD: {
    symbol: 'DH',
    label: 'MAD (Dirham Marocain)',
    rateFromMad: 1,
    format: (amount: number) => `${Math.round(amount).toLocaleString('fr-FR')} DH`,
  },
  EUR: {
    symbol: '€',
    label: 'EUR (Euro)',
    rateFromMad: 0.092, // 1500 MAD ≈ 140 EUR
    format: (amount: number) => `${Math.round(amount * 0.092).toLocaleString('fr-FR')} €`,
  },
  USD: {
    symbol: '$',
    label: 'USD (US Dollar)',
    rateFromMad: 0.1, // 1500 MAD ≈ 150 USD
    format: (amount: number) => `$${Math.round(amount * 0.1).toLocaleString('en-US')}`,
  },
  GBP: {
    symbol: '£',
    label: 'GBP (British Pound)',
    rateFromMad: 0.078, // 1500 MAD ≈ 117 GBP
    format: (amount: number) => `£${Math.round(amount * 0.078).toLocaleString('en-GB')}`,
  },
  AED: {
    symbol: 'AED',
    label: 'AED (UAE Dirham)',
    rateFromMad: 0.37, // 3900 MAD ≈ 1443 AED
    format: (amount: number) => `${Math.round(amount * 0.37).toLocaleString('en-US')} AED`,
  },
};

export interface PricingFeature {
  text: { fr: string; en: string };
  included: boolean;
  highlight?: boolean;
}

export interface PricingTier {
  id: string;
  category: 'seo' | 'web';
  name: { fr: string; en: string };
  badge?: { fr: string; en: string };
  description: { fr: string; en: string };
  billingType: 'monthly' | 'fixed';
  billingPeriodText: { fr: string; en: string };
  basePriceMad: number;
  highlighted?: boolean;
  idealFor: { fr: string; en: string };
  features: PricingFeature[];
  deliverables: { fr: string[]; en: string[] };
  ctaAction: string;
}

export interface EstimatorOption {
  value: number;
  label: { fr: string; en: string };
  subtitle?: { fr: string; en: string };
  iconType?: string;
  multiplier: number;
}

export interface EstimatorStep {
  id: string;
  title: { fr: string; en: string };
  description: { fr: string; en: string };
  iconType?: string;
  weight: number;
  options: EstimatorOption[];
}

export const SEO_PRICING_TIERS: PricingTier[] = [
  {
    id: 'seo-starter',
    category: 'seo',
    name: {
      fr: 'Starter Local & Audit Express',
      en: 'Local Starter & Quick Audit',
    },
    badge: {
      fr: 'Démarrage Accessible',
      en: 'Entry Level',
    },
    description: {
      fr: 'Idéal pour artisans, commerces de proximité et TPE souhaitant amorcer leur visibilité locale sur Google.',
      en: 'Ideal for local businesses and professionals establishing their first organic presence on Google.',
    },
    billingType: 'fixed',
    billingPeriodText: {
      fr: 'Forfait ponctuel',
      en: 'One-time investment',
    },
    basePriceMad: 1500, // Starts from 1500 DH as requested!
    highlighted: false,
    idealFor: {
      fr: 'Commerces locaux, cabinets, TPE et prestataires régionaux',
      en: 'Local shops, clinics, freelancers, and regional services',
    },
    features: [
      { text: { fr: 'Audit technique express (25 points de contrôle)', en: 'Quick technical audit (25 checkpoints)' }, included: true },
      { text: { fr: 'Optimisation complète Google Business Profile (Maps)', en: 'Complete Google Business Profile optimization' }, included: true },
      { text: { fr: 'Harmonisation NAP (Nom, Adresse, Téléphone)', en: 'NAP consistency across primary regional directories' }, included: true },
      { text: { fr: 'Ciblage de 5 requêtes locales prioritaires', en: 'Targeting of 5 high-intent local search queries' }, included: true },
      { text: { fr: 'Rapport synthétique et recommandations actionnables', en: 'Actionable executive summary and next steps' }, included: true },
      { text: { fr: 'Accompagnement continu mensuel', en: 'Ongoing monthly retainer' }, included: false },
      { text: { fr: 'Optimisation de code source avancée', en: 'Deep source code implementation' }, included: false },
    ],
    deliverables: {
      fr: [
        'Fiche Google Business Profile certifiée et enrichie',
        'Rapport PDF d’audit technique express',
        'Guide des bonnes pratiques locales',
      ],
      en: [
        'Verified & enhanced Google Business Profile',
        'Express technical audit PDF report',
        'Local SEO operational handbook',
      ],
    },
    ctaAction: 'Réserver cet audit',
  },
  {
    id: 'seo-growth',
    category: 'seo',
    name: {
      fr: 'Croissance Organique & Accompagnement',
      en: 'Organic Growth Retainer',
    },
    badge: {
      fr: 'Formule Recommandée',
      en: 'Most Popular',
    },
    description: {
      fr: 'Accompagnement mensuel stratégique pour PME ambitieuses visant les premières positions sur leurs requêtes clés.',
      en: 'Comprehensive monthly partnership for ambitious businesses scaling organic rankings and qualified leads.',
    },
    billingType: 'monthly',
    billingPeriodText: {
      fr: 'Par mois · Sans engagement long terme',
      en: 'Per month · Flexible contract',
    },
    basePriceMad: 4500,
    highlighted: true,
    idealFor: {
      fr: 'PME en expansion, prestataires B2B et sites de génération de prospects',
      en: 'Growing SMEs, B2B companies, and lead generation platforms',
    },
    features: [
      { text: { fr: 'Audit technique approfondi et résolutions directes dans le code', en: 'Full technical audit and direct source code fixes' }, included: true, highlight: true },
      { text: { fr: 'Stratégie de mots-clés transactionnels (25 requêtes)', en: 'Transactional keyword targeting (25 keywords)' }, included: true },
      { text: { fr: 'Optimisation on-page continue et balisage Schema.org', en: 'Continuous on-page tuning and Schema.org markup' }, included: true },
      { text: { fr: 'Rédaction et structuration de 2 cocons sémantiques mensuels', en: '2 monthly content briefs and semantic architecture' }, included: true },
      { text: { fr: 'Stratégie d’autorité et netlinking qualitatif', en: 'Authority building and premium editorial backlinks' }, included: true },
      { text: { fr: 'Tableau de bord de télémétrie en temps réel (Looker Studio)', en: 'Real-time telemetry dashboard (Looker Studio)' }, included: true },
      { text: { fr: 'Point stratégique mensuel direct avec Yassine CHOURAICHI', en: 'Monthly strategic review call with Yassine CHOURAICHI' }, included: true, highlight: true },
    ],
    deliverables: {
      fr: [
        'Interventions directes dans votre CMS ou code source',
        'Tableau de bord live de suivi de positions',
        'Compte-rendu mensuel d’avancement et de retour sur investissement',
      ],
      en: [
        'Direct source code and CMS implementations',
        'Live Looker Studio rankings dashboard',
        'Monthly ROI and conversion report',
      ],
    },
    ctaAction: 'Sélectionner ce forfait',
  },
  {
    id: 'seo-enterprise',
    category: 'seo',
    name: {
      fr: 'E-commerce & Expansion Internationale',
      en: 'Ecommerce & International Scale',
    },
    badge: {
      fr: 'Haute Envergure',
      en: 'Enterprise Grade',
    },
    description: {
      fr: 'Programme d’ingénierie SEO avancé pour plateformes multi-pays, gros catalogues e-commerce et applications SaaS.',
      en: 'Advanced SEO engineering for multi-region websites, complex ecommerce catalogues, and SaaS applications.',
    },
    billingType: 'monthly',
    billingPeriodText: {
      fr: 'Par mois · Dimensionné sur mesure',
      en: 'Per month · Custom tailored',
    },
    basePriceMad: 9500,
    highlighted: false,
    idealFor: {
      fr: 'Boutiques e-commerce (1000+ produits), multi-pays (UAE, UK, USA, Maroc), plateformes SaaS',
      en: 'Large ecommerce, multi-region platforms (UAE, UK, USA, Morocco), SaaS businesses',
    },
    features: [
      { text: { fr: 'Architecture technique multi-devises et balisage hreflang parfait', en: 'Multi-region hreflang architecture and international routing' }, included: true, highlight: true },
      { text: { fr: 'Gestion du crawl budget et optimisation de navigation à facettes', en: 'Crawl budget optimization and faceted navigation control' }, included: true },
      { text: { fr: 'Stratégie GEO (Generative Engine Optimization pour ChatGPT & Perplexity)', en: 'GEO strategy for AI search engines (ChatGPT, Perplexity)' }, included: true, highlight: true },
      { text: { fr: 'Optimisation Core Web Vitals au score 95+ sur mobile', en: 'Core Web Vitals optimization achieving 95+ mobile scores' }, included: true },
      { text: { fr: 'Balisage e-commerce avancé (Product, Offer, Merchant Listings)', en: 'Rich ecommerce schemas (Product, AggregateOffer, Merchant)' }, included: true },
      { text: { fr: 'Canal Slack / WhatsApp dédié et support prioritaire', en: 'Dedicated Slack / WhatsApp channel with priority response' }, included: true },
      { text: { fr: 'Revue bi-mensuelle et ajustements algorithmiques continus', en: 'Bi-weekly strategic reviews and rapid algorithm adaptation' }, included: true },
    ],
    deliverables: {
      fr: [
        'Feuille de route technique internationale complète',
        'Scripts d’automatisation et de maillage interne',
        'Monitoring algorithmique continu avec alertes',
      ],
      en: [
        'Comprehensive international SEO roadmap',
        'Internal linking automation scripts',
        'Continuous algorithmic monitoring with alert system',
      ],
    },
    ctaAction: 'Planifier une session d’évaluation',
  },
];

export const WEB_PRICING_TIERS: PricingTier[] = [
  {
    id: 'web-showcase',
    category: 'web',
    name: {
      fr: 'Site Vitrine Haute Performance',
      en: 'High-Performance Business Website',
    },
    badge: {
      fr: 'Clé en main',
      en: 'Turnkey Solution',
    },
    description: {
      fr: 'Conception d’un site web ultra-rapide, pensé pour la conversion commerciale et nativement optimisé pour Google.',
      en: 'Ultra-fast business website engineered for high conversion rates and native search engine indexing.',
    },
    billingType: 'fixed',
    billingPeriodText: {
      fr: 'Investissement forfaitaire',
      en: 'Fixed investment',
    },
    basePriceMad: 5500,
    highlighted: false,
    idealFor: {
      fr: 'Entreprises, cabinets d’avocats, consultants et professionnels de santé',
      en: 'Consultancies, law firms, healthcare, and corporate service providers',
    },
    features: [
      { text: { fr: 'Design sur-mesure responsive (Desktop, Tablette, Mobile)', en: 'Custom responsive design (Desktop, Tablet, Mobile)' }, included: true },
      { text: { fr: 'Architecture React / Next.js avec rendu instantané', en: 'Modern React / Next.js architecture with instant rendering' }, included: true },
      { text: { fr: 'Score Core Web Vitals 95+ garanti', en: 'Guaranteed 95+ Core Web Vitals score' }, included: true, highlight: true },
      { text: { fr: 'Balisage sémantique et données structurées intégrées', en: 'Integrated Schema.org structured data' }, included: true },
      { text: { fr: 'Conformité légale et RGPD internationale (Bandeau cookies, politiques)', en: 'International GDPR and cookie consent compliance' }, included: true },
      { text: { fr: 'Module de prise de rendez-vous en ligne synchronisé', en: 'Integrated booking module with calendar sync' }, included: true },
    ],
    deliverables: {
      fr: [
        'Code source propre et documenté',
        'Déploiement sur CDN mondial sécurisé (Cloudflare / Netlify)',
        'Formation vidéo à la gestion du contenu',
      ],
      en: [
        'Clean, documented source code repository',
        'Deployment on secure global CDN',
        'Video walkthrough for content administration',
      ],
    },
    ctaAction: 'Demander une proposition',
  },
  {
    id: 'web-ecommerce',
    category: 'web',
    name: {
      fr: 'Boutique E-commerce & Conversion',
      en: 'Ecommerce Storefront & Conversion',
    },
    badge: {
      fr: 'Orientation Ventes',
      en: 'Sales Driven',
    },
    description: {
      fr: 'Boutique en ligne conçue pour maximiser le panier moyen, la fluidité du tunnel d’achat et l’acquisition organique.',
      en: 'Complete ecommerce experience crafted to maximize average order value, checkout velocity, and organic sales.',
    },
    billingType: 'fixed',
    billingPeriodText: {
      fr: 'Investissement forfaitaire',
      en: 'Fixed investment',
    },
    basePriceMad: 12500,
    highlighted: true,
    idealFor: {
      fr: 'Marques D2C, boutiques physiques en digitalisation et grossistes B2B',
      en: 'D2C brands, retail digital transitions, and B2B distributors',
    },
    features: [
      { text: { fr: 'Plateforme WooCommerce ou Shopify headless personnalisée', en: 'Custom WooCommerce or headless Shopify build' }, included: true },
      { text: { fr: 'Passerelles de paiement locales et internationales (CMI, Stripe, PayPal)', en: 'Multi-currency checkout (CMI, Stripe, Apple Pay, PayPal)' }, included: true, highlight: true },
      { text: { fr: 'Optimisation SEO native des fiches produits et filtres de navigation', en: 'Native SEO architecture for product pages and facets' }, included: true },
      { text: { fr: 'Tunnel de commande optimisé sans friction d’abandon', en: 'Frictionless one-page checkout optimized for conversion' }, included: true },
      { text: { fr: 'Synchronisation des stocks et notifications automatisées', en: 'Automated stock management and transactional email workflows' }, included: true },
      { text: { fr: 'Télémétrie e-commerce GA4 avancée configurée', en: 'Full GA4 Enhanced Ecommerce telemetry setup' }, included: true },
    ],
    deliverables: {
      fr: [
        'Boutique opérationnelle prête à encaisser',
        'Guide de gestion des commandes et du catalogue',
        '30 jours de support technique inclus post-lancement',
      ],
      en: [
        'Production-ready store with active payment gateways',
        'Operational catalogue management manual',
        '30 days of dedicated post-launch technical warranty',
      ],
    },
    ctaAction: 'Lancer ma boutique',
  },
  {
    id: 'web-saas',
    category: 'web',
    name: {
      fr: 'Application Web Sur-Mesure / SaaS',
      en: 'Custom Web Application & SaaS',
    },
    badge: {
      fr: 'Ingénierie Avancée',
      en: 'Full Engineering',
    },
    description: {
      fr: 'Développement d’applications web complexes, portails clients, outils internes et plateformes SaaS scalables.',
      en: 'Complex custom software, customer portals, internal tooling, and scalable SaaS web applications.',
    },
    billingType: 'fixed',
    billingPeriodText: {
      fr: 'Sur devis et cahier des charges',
      en: 'Milestone-based project',
    },
    basePriceMad: 24000,
    highlighted: false,
    idealFor: {
      fr: 'Startups, éditeurs de logiciels, portails métiers et plateformes sur abonnement',
      en: 'Tech startups, software companies, client portals, subscription platforms',
    },
    features: [
      { text: { fr: 'Architecture logicielle modulaire (React / TypeScript / Node / PostgreSQL)', en: 'Modular architecture (React / TypeScript / Node / PostgreSQL)' }, included: true },
      { text: { fr: 'Authentification sécurisée (OAuth, rôles RBAC, session tokens)', en: 'Enterprise authentication (OAuth, RBAC roles, secure tokens)' }, included: true },
      { text: { fr: 'Intégration d’APIs tierces et webhooks en temps réel', en: 'Third-party API integrations and real-time webhook handlers' }, included: true },
      { text: { fr: 'Tableaux de bord d’administration interactifs et analytics', en: 'Interactive analytics and administrative control dashboards' }, included: true },
      { text: { fr: 'Tests automatisés et pipeline CI/CD automatisé', en: 'Automated test suite and streamlined CI/CD deployment' }, included: true },
      { text: { fr: 'Documentation d’architecture et cession complète des droits', en: 'Architecture blueprint and full intellectual property handover' }, included: true, highlight: true },
    ],
    deliverables: {
      fr: [
        'Dépôt de code privé avec historique complet',
        'Infrastructure cloud déployée et dimensionnée',
        'Accompagnement au déploiement de production',
      ],
      en: [
        'Private GitHub repository with full Git history',
        'Scalable cloud infrastructure configured',
        'Hands-on production deployment assistance',
      ],
    },
    ctaAction: 'Discuter de l’architecture',
  },
];

export const ESTIMATOR_STEPS_SEO: EstimatorStep[] = [
  {
    id: 'scope',
    title: {
      fr: 'Envergure et type de site internet',
      en: 'Website scope and structure',
    },
    description: {
      fr: 'Taille du site et complexité technique.',
      en: 'Platform scale and technical codebase complexity.',
    },
    iconType: 'scope',
    weight: 0.25,
    options: [
      {
        value: 1,
        label: { fr: 'Site vitrine ou professionnel (1 à 15 pages)', en: 'Small business website (1 to 15 pages)' },
        subtitle: { fr: 'Site de présentation d’entreprise, services et contact.', en: 'Corporate website, services presentation, and direct contact.' },
        iconType: 'monitor',
        multiplier: 1.0,
      },
      {
        value: 2,
        label: { fr: 'Site moyen ou catalogue de services (15 à 60 pages)', en: 'Medium corporate site (15 to 60 pages)' },
        subtitle: { fr: 'Site plus riche avec plusieurs services, contenus et pages.', en: 'Multi-service catalogue, content hubs, and lead gen pages.' },
        iconType: 'layers',
        multiplier: 1.25,
      },
      {
        value: 3,
        label: { fr: 'Boutique e-commerce (100 à 1 000 produits)', en: 'Ecommerce store (100 to 1,000 products)' },
        subtitle: { fr: 'Vente en ligne avec catalogue, fiches produits et tunnel de conversion.', en: 'Online store with catalog, product pages, and checkout funnel.' },
        iconType: 'shopping',
        multiplier: 1.6,
      },
      {
        value: 4,
        label: { fr: 'Grande plateforme ou portail multi-régional (1 000+ pages)', en: 'Large portal or multi-region platform (1,000+ pages)' },
        subtitle: { fr: 'Site à forte volumétrie et couverture multi-villes ou multi-pays.', en: 'High volume platform with multi-city or multi-country coverage.' },
        iconType: 'network',
        multiplier: 2.1,
      },
    ],
  },
  {
    id: 'market',
    title: {
      fr: 'Marché géographique et langues cibles',
      en: 'Target geographic market & languages',
    },
    description: {
      fr: 'Zone de ciblage et couverture linguistique.',
      en: 'Target regional territory and multilingual breadth.',
    },
    iconType: 'market',
    weight: 0.25,
    options: [
      {
        value: 1,
        label: { fr: 'Marché local au Maroc (une ville ou région)', en: 'Local market in Morocco (single city or region)' },
        subtitle: { fr: 'Ciblage de proximité Casablanca, Rabat, Marrakech ou Tanger.', en: 'Local zone targeting Casablanca, Rabat, Marrakech, or Tangier.' },
        iconType: 'pin',
        multiplier: 1.0,
      },
      {
        value: 2,
        label: { fr: 'Marché national marocain ou francophone', en: 'National Moroccan or Francophone market' },
        subtitle: { fr: 'Visibilité sur l’ensemble du pays et requêtes commerciales nationales.', en: 'Nationwide visibility and primary commercial search queries.' },
        iconType: 'compass',
        multiplier: 1.3,
      },
      {
        value: 3,
        label: { fr: 'Marchés européens (France, Belgique, Suisse) ou Royaume-Uni', en: 'European markets (France, UK, EU)' },
        subtitle: { fr: 'Concurrence forte sur les marchés francophones et européens.', en: 'High search competition across France, UK, and European regions.' },
        iconType: 'globe',
        multiplier: 1.7,
      },
      {
        value: 4,
        label: { fr: 'Multi-marchés internationaux (USA, Émirats Arabes Unis, Europe)', en: 'Multi-region global expansion (USA, UAE, Europe)' },
        subtitle: { fr: 'Architecture internationale complexe, multi-devises et multi-langues.', en: 'Complex multi-region architecture, currencies, and languages.' },
        iconType: 'rocket',
        multiplier: 2.2,
      },
    ],
  },
  {
    id: 'objective',
    title: {
      fr: 'Objectif prioritaire de l’accompagnement',
      en: 'Primary engagement objective',
    },
    description: {
      fr: 'Livrable clé et nature de l’intervention.',
      en: 'Core expected operational milestone and deliverable.',
    },
    iconType: 'objective',
    weight: 0.25,
    options: [
      {
        value: 1,
        label: { fr: 'Audit technique express et diagnostic des freins', en: 'Quick technical diagnostic & barrier audit' },
        subtitle: { fr: '25 points de contrôle pour détecter les erreurs bloquantes.', en: '25 critical checkpoints to identify urgent crawl and index barriers.' },
        iconType: 'search',
        multiplier: 1.0,
      },
      {
        value: 2,
        label: { fr: 'Optimisation de visibilité locale Google Maps', en: 'Google Maps local visibility enhancement' },
        subtitle: { fr: 'Pack Local Maps, cohérence NAP et fiches d’établissement.', en: 'Google Map Pack dominance, citation sync, and profile ranking.' },
        iconType: 'map',
        multiplier: 1.2,
      },
      {
        value: 3,
        label: { fr: 'Accompagnement mensuel complet (Technique + Mots-clés + Contenu)', en: 'Full monthly retainer (Technical + Keywords + Content)' },
        subtitle: { fr: 'Partenariat continu avec interventions directes dans votre code source.', en: 'Ongoing monthly partnership with direct source code implementation.' },
        iconType: 'chart',
        multiplier: 1.8,
      },
      {
        value: 4,
        label: { fr: 'Refonte globale, migration SEO et optimisation IA (GEO)', en: 'Complete SEO migration, re-architecture & AI search (GEO)' },
        subtitle: { fr: 'Sécurisation de trafic, migration sans perte et visibilité ChatGPT.', en: 'Zero-loss traffic migration and brand citations in AI engines.' },
        iconType: 'zap',
        multiplier: 2.4,
      },
    ],
  },
  {
    id: 'urgency',
    title: {
      fr: 'Rythme de déploiement et calendrier souhaité',
      en: 'Desired deployment velocity and timeline',
    },
    description: {
      fr: 'Délai d’exécution opérationnel souhaité pour les interventions.',
      en: 'Operational delivery pace for recommendations and implementations.',
    },
    iconType: 'urgency',
    weight: 0.25,
    options: [
      {
        value: 1,
        label: { fr: 'Déploiement progressif régulier (3 à 6 mois)', en: 'Steady progressive rollout (3 to 6 months)' },
        subtitle: { fr: 'Rythme méthodique pour asseoir une autorité pérenne et stable.', en: 'Methodical cadence to build solid long-term organic authority.' },
        iconType: 'clock',
        multiplier: 1.0,
      },
      {
        value: 2,
        label: { fr: 'Intervention prioritaire sous 30 jours', en: 'Priority intervention within 30 days' },
        subtitle: { fr: 'Accélération des livrables pour un lancement ou saisonnalité clé.', en: 'Accelerated deliverables for upcoming commercial launch window.' },
        iconType: 'calendar',
        multiplier: 1.25,
      },
      {
        value: 3,
        label: { fr: 'Plan d’urgence technique ou levée de pénalité immédiate', en: 'Urgent technical rescue or penalty remediation' },
        subtitle: { fr: 'Prise en charge immédiate pour restaurer un trafic en chute critique.', en: 'Immediate incident triage to recover from traffic drops and penalties.' },
        iconType: 'flame',
        multiplier: 1.5,
      },
    ],
  },
];

export const COMMERCIAL_FAQS = [
  {
    q: {
      fr: 'Pourquoi vos tarifs démarrent-ils à 1 500 DH pour le référencement naturel ?',
      en: 'Why do your SEO services start from 1,500 DH (approx. 140 € / $150)?',
    },
    a: {
      fr: 'Cette formule d’entrée permet aux commerces locaux et artisans d’assainir leurs fondations essentielles (Google Business Profile, cohérence NAP, audit express) sans engager un budget de grande entreprise. Pour les PME en quête de leadership national ou international, des accompagnements continus plus dimensionnés sont proposés.',
      en: 'This accessible starting tier enables local businesses and professionals to establish solid foundational assets (Google Business Profile, NAP consistency, express technical audit) without enterprise expenditure. Ambitious companies scaling regionally or internationally can opt for tailored monthly partnerships.',
    },
  },
  {
    q: {
      fr: 'Quelle est la différence entre un audit ponctuel et un forfait mensuel d’accompagnement ?',
      en: 'What is the difference between a one-time audit and a monthly retainer?',
    },
    a: {
      fr: 'L’audit ponctuel dresse un état des lieux chirurgical et fournit un cahier des charges d’actions correctives. Le forfait mensuel inclut l’exécution opérationnelle continue directement dans votre code source, la rédaction de cocons sémantiques, le suivi des positions et l’adaptation permanente aux mises à jour des algorithmes de Google.',
      en: 'A one-time audit provides an exhaustive diagnostic and prioritized remediation roadmap. A monthly retainer includes hands-on implementation directly in your codebase or CMS, semantic content architecture, proactive link acquisition, and ongoing adaptation to Google algorithm updates.',
    },
  },
  {
    q: {
      fr: 'Dans quelles devises puis-je régler les prestations ?',
      en: 'Which currencies are accepted for invoice settlements?',
    },
    a: {
      fr: 'Les règlements sont acceptés en Dirhams marocains (MAD) pour les entreprises basées au Maroc, ainsi qu’en Euros (EUR), Dollars américains (USD) et Livres sterling (GBP) pour les clients basés en Europe, au Royaume-Uni, aux Émirats Arabes Unis et aux États-Unis, par virement bancaire sécurisé ou carte bancaire.',
      en: 'Payments are accepted in Moroccan Dirhams (MAD) for Moroccan organizations, as well as in Euros (EUR), US Dollars (USD), and British Pounds (GBP) for international clients across Europe, the UK, the UAE, and the USA via direct wire transfer or international cards.',
    },
  },
  {
    q: {
      fr: 'Les estimations du simulateur sont-elles contractuelles ?',
      en: 'Are the estimates generated by the Project Cost Estimator binding quotes?',
    },
    a: {
      fr: 'Non, le simulateur délivre une fourchette indicative réaliste basée sur des pondérations de complexité. Une consultation stratégique gratuite de 30 minutes permet de valider le périmètre exact de votre site et d’établir une proposition chiffrée ferme et transparente.',
      en: 'No, the estimator provides an accurate indicative bracket based on objective complexity weightings. A free 30-minute strategic consultation allows us to inspect your exact platform and deliver a definitive, customized proposal.',
    },
  },
  {
    q: {
      fr: 'Existe-t-il une durée minimale d’engagement pour les forfaits mensuels ?',
      en: 'Is there a minimum contract duration for monthly SEO engagements?',
    },
    a: {
      fr: 'Nos collaborations reposent sur un accompagnement trimestriel initial recommandé pour observer les premières hausses de positionnement durable, sans reconduction tacite contraignante. Vous restez totalement maître de votre investissement.',
      en: 'We recommend an initial three-month commitment to allow Google to index optimizations and demonstrate tangible organic traction, without predatory lock-in clauses. You retain complete control over your ongoing investment.',
    },
  },
];

