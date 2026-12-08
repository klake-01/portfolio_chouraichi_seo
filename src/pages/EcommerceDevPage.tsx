/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { Language } from '../data/portfolioData';
import { DevMotherPageTemplate, DevPageDataContract } from '../templates/DevMotherPageTemplate';

interface EcommerceDevPageProps {
  lang: Language;
  onNavigate: (route: string) => void;
  onOpenContact?: () => void;
}

export const EcommerceDevPage: React.FC<EcommerceDevPageProps> = ({
  lang,
  onNavigate,
  onOpenContact,
}) => {
  const isEn = lang === 'en';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [lang]);

  const data: DevPageDataContract = {
    lang: isEn ? 'en' : 'fr',
    breadcrumb: {
      home: isEn ? 'Home' : 'Accueil',
      parent: {
        label: isEn ? 'Web Development Services' : 'Création de Site Web Maroc',
        path: isEn ? '/en/web-development/' : '/web-development/',
      },
      current: isEn ? 'Ecommerce Website Development' : 'Création Site E-Commerce Maroc',
    },
    h1: isEn
      ? {
          prefix: 'Drive scalable online revenue with bespoke',
          targetWord: 'ecommerce website development',
          suffix: 'and friction-free checkout',
        }
      : {
          prefix: '',
          targetWord: 'Création de Site E-Commerce au Maroc',
          suffix: ': Boutiques Rapides, Paiement CMI & SEO Natif',
        },
    heroDescription: isEn
      ? 'Custom ecommerce storefronts built for instant mobile loading, friction-free checkout, native payment gateways, and automated stock synchronization with zero revenue loss.'
      : 'Création de site e-commerce au Maroc (WooCommerce, Shopify ou React sur-mesure) : passerelle CMI 3D Secure, paiement à la livraison (COD), vitesse mobile 4G, SEO fiches produits et tarifs transparents en DH.',
    heroCta: {
      primaryText: isEn ? 'Launch Your Ecommerce Store' : 'Lancer votre Boutique en Ligne',
      secondaryText: isEn ? 'View Ecommerce Pricing' : 'Consulter les Tarifs E-Commerce',
    },
    heroIndicators: isEn
      ? [
          { title: 'CMI & Stripe Ready', subtitle: 'Local & global payments' },
          { title: 'Sub-450ms Page Loads', subtitle: 'Instant catalog browsing' },
          { title: 'Optimized Mobile Cart', subtitle: 'Friction-free 1-page checkout' },
          { title: 'Full Inventory Sync', subtitle: 'Automated warehouse hooks' },
        ]
      : [
          { title: 'Intégration CMI & Stripe', subtitle: 'Paiement carte Maroc et monde' },
          { title: 'Chargement en < 450ms', subtitle: 'Navigation catalogue instantanée' },
          { title: 'Tunnel d’Achat Mobile', subtitle: 'Commande simplifiée en 1 étape' },
          { title: 'Synchronisation Stocks', subtitle: 'Connexion directe ERP & inventaire' },
        ],
    stats: isEn
      ? [
          { value: '+42%', label: 'Mobile Conversion Lift', sublabel: 'From sub-second checkout speeds' },
          { value: '< 450ms', label: 'Average Catalog LCP', sublabel: 'Benchmarked across 4G mobile networks' },
          { value: '0%', label: 'Revenue Share Tax', sublabel: 'Zero recurring gross merchandise fee' },
        ]
      : [
          { value: '+42%', label: 'Hausse du Taux de Conversion', sublabel: 'Grâce à la fluidité du paiement mobile' },
          { value: '< 450ms', label: 'LCP Moyen sur Catalogue', sublabel: 'Mesuré sur connexions 4G au Maroc' },
          { value: '0%', label: 'Commission sur Ventes', sublabel: 'Zéro pourcentage prélevé sur votre CA' },
        ],
    differentiation: {
      tag: isEn ? 'WHY BESPOKE COMMERCE' : 'POURQUOI LE E-COMMERCE SUR-MESURE',
      h2: isEn
        ? 'Bespoke Commerce Architecture vs Generic Storefronts'
        : 'E-Commerce Sur-Mesure vs Boutiques Clés en Main',
      subtitle: isEn
        ? 'Why top retail brands choose custom headless commerce over slow, bloated SaaS platforms.'
        : 'Pourquoi les marques e-commerce ambitieuses quittent les solutions rigides pour une boutique sur-mesure.',
      colStandard: isEn ? 'Standard Shopify / Monoliths' : 'Boutiques SaaS Standard',
      colBespoke: isEn ? 'Our Bespoke Ecommerce' : 'Notre E-Commerce Sur-Mesure',
      rows: isEn
        ? [
            { aspect: 'Moroccan Payment Integration', standard: 'Complex CMI setup with fragile third-party modules', bespoke: 'Native, homologated CMI gateway with automated webhook callbacks' },
            { aspect: 'Monthly Platform Tax', standard: '2% platform commission + monthly app subscriptions', bespoke: '0% transaction fees, 100% code ownership with zero recurring tax' },
            { aspect: 'Mobile Catalog Speed', standard: 'Heavy JavaScript bundles (> 3s LCP) hurting conversion', bespoke: 'Sub-450ms edge rendering with optimized image pipelines' },
            { aspect: 'Product Structured Data', standard: 'Basic or incomplete Schema.org tags', bespoke: 'Comprehensive Product, Offer, AggregateRating & Breadcrumb schema' },
            { aspect: 'ERP & Stock Integration', standard: 'Limited webhook APIs and synchronization bottlenecks', bespoke: 'Bi-directional real-time sync with local accounting & warehouse ERP' },
          ]
        : [
            { aspect: 'Paiement CMI Maroc', standard: 'Modules tiers instables et homologation laborieuse', bespoke: 'Intégration directe et homologuée du CMI avec webhooks sécurisés' },
            { aspect: 'Frais sur Chiffre d’Affaires', standard: 'Commissions mensuelles et abonnements d’applications cumulés', bespoke: '0% de commission sur vos ventes et code source 100% propriétaire' },
            { aspect: 'Vitesse Mobile du Catalogue', standard: 'Temps de chargement > 3s causé par 20+ scripts tiers', bespoke: 'Affichage en moins de 450ms avec images WebP/AVIF auto-optimisées' },
            { aspect: 'Balisage SEO Produits', standard: 'Données structurées incomplètes ou ignorées par Google', bespoke: 'Microdonnées Schema.org Product, Offer et Avis vérifiées à 100%' },
            { aspect: 'Synchronisation ERP & Stocks', standard: 'Connecteurs rigides limitant la mise à jour des inventaires', bespoke: 'Connexion sur-mesure en temps réel avec votre logiciel de gestion' },
          ],
    },
    pillars: {
      tag: isEn ? 'ECOMMERCE ARCHITECTURE' : 'ARCHITECTURE E-COMMERCE',
      h2: isEn ? 'High-Performance Commerce Pillars' : 'Piliers d’une Boutique Rentable',
      subtitle: isEn
        ? 'Built on an ultra-responsive checkout pipeline designed to maximize average order value and checkout completion.'
        : 'Chaque composant est conçu pour maximiser le panier moyen et éliminer les abandons de commande.',
      items: isEn
        ? [
            {
              title: 'CMI & Multi-Gateway Integration',
              desc: 'Seamless integration with Moroccan CMI card payments, CashPlus, cash on delivery, and global Stripe/PayPal checkout.',
              metric: '99.9%',
              metricLabel: 'Payment Success Rate',
              specs: ['Automated bank authorization callbacks', 'Instant SMS & WhatsApp order confirmations', '3D Secure 2.0 authentication flow'],
            },
            {
              title: 'Friction-Free One-Page Checkout',
              desc: 'Streamlined checkout funnel with auto-complete Moroccan address fields, guest checkout, and instant validation.',
              metric: '-38%',
              metricLabel: 'Cart Abandonment',
              specs: ['Zero mandatory account creation', 'Localized Moroccan cities dropdown', 'Instant mobile phone validation'],
            },
            {
              title: 'Faceted Navigation & Product SEO',
              desc: 'SEO-engineered category filters with proper canonicalization preventing duplicate content penalties in Google.',
              metric: '100%',
              metricLabel: 'Indexation Purity',
              specs: ['Clean crawlable category URLs', 'Automated Schema.org Product injection', 'Dynamic stock availability signals'],
            },
            {
              title: 'Instant Catalog Search & Filters',
              desc: 'Sub-50ms product filtering and multi-attribute search across thousands of SKUs without page refreshes.',
              metric: '< 50ms',
              metricLabel: 'Filter Latency',
              specs: ['Instant price & size faceting', 'Typo-tolerant Moroccan search terms', 'Real-time stock indicators'],
            },
          ]
        : [
            {
              title: 'Passerelle CMI & Paiements Multiples',
              desc: 'Paiement sécurisé par carte bancaire marocaine et internationale via CMI, CashPlus, paiement à la livraison et Stripe.',
              metric: '99,9%',
              metricLabel: 'Taux de Succès Bancaire',
              specs: ['Callbacks bancaires automatisés', 'Notifications commande par WhatsApp & SMS', 'Protocole 3D Secure 2.0 certifié'],
            },
            {
              title: 'Tunnel de Commande en 1 Page',
              desc: 'Processus d’achat fluide optimisé sur smartphone avec remplissage automatique des adresses marocaines et commande express.',
              metric: '-38%',
              metricLabel: 'Abandons de Panier',
              specs: ['Commande sans compte obligatoire', 'Sélecteur précis des villes marocaines', 'Validation immédiate du numéro mobile'],
            },
            {
              title: 'SEO E-Commerce & Silos Produits',
              desc: 'Gestion saine du crawl des facettes de filtres, balisage canonique strict et fiches produits indexables dès la mise en ligne.',
              metric: '100%',
              metricLabel: 'Conformité Googlebot',
              specs: ['URLs de catégories nettoyées', 'Balisage Schema.org Product complet', 'Indicateurs de stock en temps réel'],
            },
            {
              title: 'Recherche & Filtres Instantanés',
              desc: 'Filtres de recherche multi-attributs ultra-rapides répondant en moins de 50ms sans rechargement de page.',
              metric: '< 50ms',
              metricLabel: 'Latence des Filtres',
              specs: ['Filtres par taille, couleur, prix', 'Tolérance aux fautes d’orthographe', 'Affichage immédiat des disponibilités'],
            },
          ],
    },
    techStack: {
      tag: isEn ? 'COMMERCE STACK' : 'STACK TECHNIQUE COMMERCE',
      h2: isEn ? 'Engineered for Scalable Online Sales' : 'Technologies E-Commerce Éprouvées',
      subtitle: isEn
        ? 'High-throughput architecture designed to handle flash sales, holiday traffic surges, and millions in monthly revenue.'
        : 'Une stack technique robuste capable d’encaisser les pics de trafic des soldes sans ralentissement.',
      items: [
        {
          name: 'React & Next.js Storefront',
          badge: 'Frontend',
          title: isEn ? 'Instant Shopping Experience' : 'Navigation Marchande Instantanée',
          desc: isEn
            ? 'Optimized client-side rendering with instant page transitions and server-side product rendering for maximum search visibility.'
            : 'Transitions instantanées entre rayons et rendu serveur des fiches produits pour un référencement optimal.',
        },
        {
          name: 'CMI Moroccan Gateway',
          badge: 'Payment',
          title: isEn ? 'Local Moroccan Processing' : 'Monétique Interbancaire Maroc',
          desc: isEn
            ? 'Direct certified integration with Centre Monétique Interbancaire supporting all Moroccan bank cards with 3D Secure.'
            : 'Intégration certifiée avec le Centre Monétique Interbancaire pour cartes marocaines et internationales.',
        },
        {
          name: 'PostgreSQL Order Engine',
          badge: 'Database',
          title: isEn ? 'ACID Transaction Guarantee' : 'Garantie de Cohérence des Commandes',
          desc: isEn
            ? 'Atomic order processing preventing overselling, concurrent checkout collisions, and stock discrepancies.'
            : 'Traitement transactionnel atomique éliminant tout risque de survente ou d’incohérence de stock.',
        },
        {
          name: 'Redis Stock Cache',
          badge: 'Performance',
          title: isEn ? 'Real-Time Inventory State' : 'État des Stocks en Mémoire',
          desc: isEn
            ? 'Instant product count decrementation and cart lockups to ensure accurate stock during heavy promotion campaigns.'
            : 'Réservation temporaire des paniers et mise à jour immédiate des stocks lors des fortes affluences.',
        },
        {
          name: 'Automated Image CDN',
          badge: 'Media',
          title: isEn ? 'Adaptive WebP & AVIF Delivery' : 'Optimisation Visuelle WebP/AVIF',
          desc: isEn
            ? 'High-resolution zoom without weight penalty: automated WebP image resizing for varying mobile display densities.'
            : 'Zoom haute définition sans impact sur le chargement : conversion et compression automatique en WebP.',
        },
        {
          name: 'WhatsApp Business API',
          badge: 'Engagement',
          title: isEn ? 'Automated Order Alerts' : 'Suivi de Commande WhatsApp',
          desc: isEn
            ? 'Direct customer updates with dispatch tracking numbers and receipt downloads via official WhatsApp business APIs.'
            : 'Envoi automatique de la confirmation de commande et du numéro de suivi colis directement sur WhatsApp.',
        },
      ],
    },
    caseStudies: {
      tag: isEn ? 'PROVEN COMMERCE WINS' : 'ÉTUDES DE CAS E-COMMERCE',
      h2: isEn ? 'Measurable Sales Growth in Production' : 'Croissance Réelle des Ventes en Ligne',
      subtitle: isEn
        ? 'Real benchmarks from retailers who migrated from slow monolithic stores to our custom ecommerce architecture.'
        : 'Résultats réels constatés après migration d’anciennes boutiques vers notre solution sur-mesure.',
      items: isEn
        ? [
            {
              sector: 'Fashion & D2C Apparel',
              city: 'Casablanca & Rabat',
              title: 'Fashion Store Migration from Monolithic WooCommerce',
              problem: 'Store taking 4.8 seconds to load on mobile 4G, suffering from an 82% cart abandonment rate on checkout.',
              solution: 'Re-built with custom React storefront, 1-page checkout, and native CMI gateway integration with SMS confirmations.',
              metrics: [
                { value: '+68%', label: 'Mobile Conversion Rate' },
                { value: '380ms', label: 'Average Catalog LCP' },
                { value: 'x2.4', label: 'Monthly Online Revenue' },
              ],
            },
            {
              sector: 'Organic Cosmetics & Health',
              city: 'Marrakech',
              title: 'Multi-Currency D2C Boutique with Local & Global Shipping',
              problem: 'High foreign exchange drop-offs and inability to accept both Moroccan dirhams (MAD) and euros smoothly.',
              solution: 'Engineered multi-currency checkout engine with automated CMI processing for Morocco and Stripe for international orders.',
              metrics: [
                { value: '+54%', label: 'International Sales Lift' },
                { value: '99.9%', label: 'Payment Success Rate' },
                { value: '0 MAD', label: 'Monthly Platform Fee' },
              ],
            },
          ]
        : [
            {
              sector: 'Prêt-à-Porter & D2C',
              city: 'Casablanca & Rabat',
              title: 'Refonte Complète d’une Marque de Mode',
              problem: 'Ancienne boutique sous WooCommerce lente (4,8s sur mobile 4G) avec 82% d’abandon au panier.',
              solution: 'Développement d’un front-end React avec commande en 1 étape, intégration CMI fluide et alertes SMS.',
              metrics: [
                { value: '+68%', label: 'Taux de Conversion Mobile' },
                { value: '380ms', label: 'LCP sur le Catalogue' },
                { value: 'x2,4', label: 'Chiffre d’Affaires Mensuel' },
              ],
            },
            {
              sector: 'Cosmétique Bio & Soins',
              city: 'Marrakech',
              title: 'Boutique D2C Multi-Devises Maroc & Export',
              problem: 'Pertes de ventes à l’international et difficultés à encaisser simultanément en Dirhams et en Euros.',
              solution: 'Architecture multi-devises avec bascule automatique CMI (Maroc) et Stripe (Europe/USA).',
              metrics: [
                { value: '+54%', label: 'Ventes Internationales' },
                { value: '99,9%', label: 'Taux de Succès Bancaire' },
                { value: '0 MAD', label: 'Abonnement Plateforme Tiers' },
              ],
            },
          ],
    },
    methodology: {
      tag: isEn ? 'STORE LAUNCH PROTOCOL' : 'MÉTHODOLOGIE DE DÉPLOIEMENT',
      h2: isEn ? 'From Concept to First Sale in 5 Phases' : 'Du Cadrage à la Première Vente en 5 Étapes',
      subtitle: isEn
        ? 'A structured commercial launch roadmap with formal banking compliance checks and stress testing.'
        : 'Un protocole rigoureux incluant l’homologation bancaire CMI et des tests de charge réels.',
      phases: isEn
        ? [
            { step: '01', title: 'Product & Logistics Scoping', duration: 'Week 1', desc: 'Catalog taxonomy, delivery zones, shipping rates, and CMI merchant account setup.' },
            { step: '02', title: 'Mobile-First UX/UI Design', duration: 'Week 2', desc: 'Conversion-focused mobile layouts, product card variants, and 1-page checkout flows in Figma.' },
            { step: '03', title: 'Storefront & CMI Engineering', duration: 'Weeks 3-4', desc: 'Frontend catalog build, cart state handling, payment webhook integration, and ERP hooks.' },
            { step: '04', title: 'Banking Homologation & QA', duration: 'Week 5', desc: 'Simulated credit card testing, CMI production certification, and checkout stress test.' },
            { step: '05', title: 'Production Launch & Training', duration: 'Week 6', desc: 'Domain cutover, Google Search Console indexing, order dashboard training, and sales monitoring.' },
          ]
        : [
            { step: '01', title: 'Cadrage Catalogue & Logistique', duration: 'Semaine 1', desc: 'Arborescence des catégories, zones de livraison, grilles tarifaires et dossier CMI.' },
            { step: '02', title: 'Design UX/UI Mobile-First', duration: 'Semaine 2', desc: 'Conception des maquettes Figma centrées conversion, fiches produits et tunnel d’achat.' },
            { step: '03', title: 'Développement & Intégration CMI', duration: 'Semaines 3-4', desc: 'Intégration du catalogue, gestion du panier en mémoire, passerelle CMI et synchronisation ERP.' },
            { step: '04', title: 'Homologation Bancaire & Recette', duration: 'Semaine 5', desc: 'Tests de paiement en environnement sandbox, certification CMI et tests de charge.' },
            { step: '05', title: 'Mise en Ligne & Formation', duration: 'Semaine 6', desc: 'Bascule DNS, indexation Google Search Console, formation au tableau de bord et suivi des ventes.' },
          ],
    },
    siblings: {
      tag: isEn ? 'ECOMMERCE ACCELERATION' : 'ÉCOSYSTÈME COMMERCE & EXPANSION',
      h2: isEn
        ? 'Complementary Services to Accelerate Store Conversions'
        : 'Prestations Complémentaires pour Accélérer vos Ventes en Ligne',
      subtitle: isEn
        ? 'A high-converting online shop needs friction-free UX design, robust custom business logic, and continuous 24/7 uptime maintenance.'
        : 'Une boutique en ligne rentable repose sur une ergonomie UX fluide, une architecture sur-mesure robuste et un monitoring continu.',
      items: isEn
        ? [
            {
              title: 'Bespoke Web Software Development',
              desc: 'Custom backend architectures and proprietary APIs with zero SaaS transaction commissions.',
              url: '/en/web-development/custom-development/',
              iconType: 'custom',
            },
            {
              title: 'Website Maintenance & Speed',
              desc: '24/7 uptime monitoring, critical transaction webhook protection, and 90+ Lighthouse speeds.',
              url: '/en/web-development/maintenance-performance/',
              iconType: 'maintenance',
            },
            {
              title: 'UX/UI Conversion Design',
              desc: 'Mobile-first product pages and frictionless checkout funnels tested for maximum buyer conversion.',
              url: '/en/web-development/ux-ui-design/',
              iconType: 'ux',
            },
            {
              title: 'React Web Applications',
              desc: 'Interactive customer portals, loyalty dashboards, and custom wholesale B2B ordering suites.',
              url: '/en/web-development/web-applications/',
              iconType: 'webapps',
            },
            {
              title: 'E-Commerce SEO Optimization',
              desc: 'Drive organic buyer traffic to your category and product pages with faceted-crawl and Schema engineering.',
              url: '/en/seo/ecommerce-seo/',
              iconType: 'ecommerce',
            },
            {
              title: 'Custom WordPress & WooCommerce',
              desc: 'Lightweight Gutenberg & WooCommerce builds engineered for speed, security, and easy team publishing.',
              url: '/en/web-development/wordpress/',
              iconType: 'wordpress',
            },
            {
              title: 'Full-Stack Web Development Hub',
              desc: 'Discover our complete web engineering practice across e-commerce, custom apps, and SEO-first redesigns.',
              url: '/en/web-development/',
              iconType: 'custom',
            },
          ]
        : [
            {
              title: 'Développement Web Sur Mesure',
              desc: 'Architectures logicielles métier et APIs sans commission prélevée sur votre chiffre d’affaires.',
              url: '/web-development/custom-development/',
              iconType: 'custom',
            },
            {
              title: 'Maintenance & Performance Web',
              desc: 'Surveillance 24/7 des passerelles de paiement, sécurité CMI et maintien d’un score Lighthouse 90+.',
              url: '/web-development/maintenance-performance/',
              iconType: 'maintenance',
            },
            {
              title: 'Conception UX/UI Design',
              desc: 'Tunnels d’achat simplifiés, ergonomie mobile et design d’interfaces taillées pour convertir.',
              url: '/web-development/ux-ui-design/',
              iconType: 'ux',
            },
            {
              title: 'Applications Web React',
              desc: 'Portails clients personnalisés, plateformes B2B de commande en gros et tableaux de bord.',
              url: '/web-development/web-applications/',
              iconType: 'webapps',
            },
          ],
    },
    faq: {
      tag: isEn ? 'ECOMMERCE QUESTIONS' : 'QUESTIONS COMMERCE',
      h2: isEn ? 'Ecommerce Development FAQ' : 'Questions sur la Création E-Commerce',
      subtitle: isEn
        ? 'Everything you need to know about Moroccan payment gateways, order management, and store ownership.'
        : 'Tout ce qu’il faut savoir sur le paiement CMI, les livraisons et la propriété de votre boutique.',
      items: isEn
        ? [
            {
              q: 'Which payment gateways do you integrate for online stores in Morocco?',
              a: 'We integrate official CMI (Centre Monétique Interbancaire) for all Moroccan and international Visa/Mastercard transactions, CashPlus for local cash agency checkout, and Stripe/PayPal for international buyers.',
            },
            {
              q: 'Do you charge transaction fees or monthly revenue cuts?',
              a: 'Never. You own 100% of your store and database. Unlike SaaS platforms that levy a 1-2% fee on every sale, we charge zero platform commission.',
            },
            {
              q: 'How does your custom store solve cart abandonment on mobile?',
              a: 'By eliminating slow redirects and multi-step forms. Our 1-page checkout offers auto-complete for Moroccan cities, instant phone validation, and sub-450ms speeds.',
            },
            {
              q: 'Can we connect our existing accounting or inventory software (ERP)?',
              a: 'Yes. We build bi-directional APIs that automatically sync stock levels, invoices, and shipping details with your existing software in real time.',
            },
          ]
        : [
            {
              q: 'Quelles passerelles de paiement marocaines intégrez-vous ?',
              a: 'Nous intégrons le CMI (Centre Monétique Interbancaire) pour cartes bancaires marocaines et internationales, CashPlus, ainsi que les passerelles globales Stripe et PayPal.',
            },
            {
              q: "Comment optimisez-vous le SEO d'une boutique e-commerce ?",
              a: 'Nous concevons une architecture en silos sémantiques, gérons proprement le crawl des facettes de filtres, et injectons les microdonnées Schema.org Product et Offer.',
            },
            {
              q: 'Combien coûte la création d’un site e-commerce au Maroc en 2026 ?',
              a: 'Une boutique e-commerce professionnelle WooCommerce ou Shopify avec COD/CMI démarre entre 9 500 et 15 000 DH HT. Une boutique avancée multi-devises ou sur-mesure React/Headless se situe entre 16 000 et 35 000+ DH HT.',
            },
            {
              q: 'Le site peut-il être connecté à notre logiciel de gestion ou ERP ?',
              a: 'Oui. Nous développons des connecteurs API sur-mesure pour synchroniser automatiquement les stocks, commandes et factures avec votre ERP existant.',
            },
          ],
    },
    pricingAnchor: {
      tag: isEn ? 'TRANSPARENT INVESTMENT' : 'INVESTISSEMENT TRANSPARENT',
      h2: isEn ? 'Predictable Ecommerce Store Pricing' : 'Tarifs Clairs & Forfaits E-Commerce',
      desc: isEn
        ? 'Turnkey custom ecommerce builds starting at clear fixed-price sprint packages. Zero monthly platform fees or transaction commission.'
        : 'Des forfaits e-commerce transparents en DH avec intégration CMI / COD, optimisation mobile 4G et SEO fiches produits inclus. Zéro commission sur vos ventes.',
      buttonText: isEn ? 'View Ecommerce Pricing & Packages' : 'Consulter les Tarifs E-Commerce',
    },
    ...(isEn
      ? {}
      : {
          diagnosticSignals: {
            tag: 'PAIEMENT CMI, COD & LOGISTIQUE MAROC',
            h2: 'Paiement CMI, COD & Logistique E-Commerce au Maroc : L’Architecture qui Convertit',
            subtitle:
              'Vendre en ligne au Maroc demande une maîtrise précise des moyens de paiement locaux, de la confirmation des commandes COD et des performances sur réseau mobile 4G.',
            items: [
              {
                title: 'Passerelle CMI 3D Secure, Stripe & Multi-Devises',
                desc: 'Accompagnement complet jusqu’à l’homologation bancaire CMI (cartes marocaines et internationales), couplé à Stripe / PayPal pour encaisser en EUR ou USD à l’export sans blocage.',
              },
              {
                title: 'Paiement à la Livraison (COD) & Confirmation WhatsApp',
                desc: 'Tunnel de commande en 1 page pensé pour le marché marocain : sélection rapide ville/quartier, validation numéro de téléphone et notification WhatsApp automatique pour réduire le taux de retour.',
              },
              {
                title: 'Connecteurs Transporteurs Marocains & ERP',
                desc: 'Synchronisation fluide des étiquettes d’expédition, statuts de livraison et niveaux de stock avec Amana, Aramex, Cathedis, Ozons ou votre logiciel de facturation interne.',
              },
              {
                title: 'SEO E-Commerce Natif & Données Structurées Product',
                desc: 'Architecture en silos catégories, gestion propre des filtres à facettes (zéro duplicate content) et balisage Schema.org Product/Offer pour afficher prix et disponibilité dès Google.',
              },
            ],
          },
          scenarioMatrix: {
            tag: 'BUDGETS E-COMMERCE MAROC 2026',
            h2: 'Combien Coûte la Création d’un Site E-Commerce au Maroc en 2026 ?',
            subtitle:
              'Comparez nos 4 niveaux de boutiques en ligne (WooCommerce, Shopify ou React Headless) avec des fourchettes transparentes en DH HT et zéro commission cachée.',
            columns: ['Formule E-Commerce', 'Architecture & Inclusions Clés', 'Délai Moyen', 'Budget Indicatif (HT)'],
            rows: [
              {
                scenario: 'Boutique Starter (WooCommerce / Shopify)',
                seoRisk: 'Design mobile-first, paiement COD + CMI, jusqu’à 100 produits & SEO de base',
                timeline: '2 à 3 semaines',
                budget: '9 500 – 15 000 DH',
              },
              {
                scenario: 'E-Commerce Pro CMI & SEO Catalogue',
                seoRisk: 'Thème sur-mesure ultra-rapide, CMI + Stripe, multi-devises, filtres SEO & Schema Product',
                timeline: '4 à 6 semaines',
                budget: '16 000 – 28 000 DH',
              },
              {
                scenario: 'Refonte & Migration E-Commerce Sans Perte',
                seoRisk: 'Redirections 301 complètes, reprise clients/commandes & accélération Core Web Vitals 4G',
                timeline: '3 à 5 semaines',
                budget: '12 000 – 22 000 DH',
              },
              {
                scenario: 'Boutique Headless React / Marketplace B2B',
                seoRisk: 'Architecture sur-mesure React/Next.js + API Node/PostgreSQL, ERP temps réel & SLA',
                timeline: '8 à 12 semaines',
                budget: 'Sur devis (35k+ DH)',
              },
            ],
          },
          contextualGuides: {
            tag: 'ACCÉLÉREZ VOS VENTES EN LIGNE',
            h2: 'Accélérez Vos Ventes : SEO E-Commerce, WordPress & Tarifs',
            subtitle:
              'Associez votre boutique en ligne à une stratégie de référencement e-commerce ciblée et à des fondations techniques conçues pour durer.',
            links: [
              {
                title: 'Référencement Site E-Commerce Maroc (SEO Boutique)',
                desc: 'Multipliez votre trafic organique sur vos pages catégories et fiches produits sur Google.ma.',
                url: '/seo/seo-ecommerce/',
                anchor: 'Voir le SEO e-commerce →',
              },
              {
                title: 'Développeur WordPress & WooCommerce Sur-Mesure',
                desc: 'Découvrez notre approche WordPress sans plugin lourd pour des boutiques WooCommerce 95+ PageSpeed.',
                url: '/web-development/wordpress/',
                anchor: 'Explorer WordPress sur-mesure →',
              },
              {
                title: 'Création de Site Web & Ingénierie au Maroc',
                desc: 'Parcourez l’ensemble de nos solutions web, refontes SEO et applications sur-mesure.',
                url: '/web-development/',
                anchor: 'Voir le pôle Web Dev →',
              },
              {
                title: 'Tarifs & Simulateur E-Commerce en DH',
                desc: 'Estimez instantanément le budget de votre boutique CMI / COD et demandez votre devis sous 24h.',
                url: '/pricing/',
                anchor: 'Consulter les tarifs →',
              },
            ],
          },
        }),
    finalCta: {
      h2: isEn ? 'Ready to Scale Your Online Store Revenue?' : 'Prêt à Développer une Boutique E-Commerce Rentable ?',
      desc: isEn
        ? 'Schedule a direct commercial architecture consultation or receive a detailed technical proposal within 24 hours.'
        : 'Planifiez un échange stratégique direct ou recevez un devis technique complet sous 24h. Zéro intermédiaire, échangez avec un expert.',
      primaryButton: isEn ? 'Schedule Ecommerce Consultation' : 'Planifier un Échange E-Commerce',
      secondaryButton: isEn ? 'Review Rates & Deliverables' : 'Consulter nos Tarifs',
      guarantees: isEn
        ? ['Sub-450ms mobile load speed', 'CMI payment gateway certified', '0% revenue commission', 'Detailed quote within 24h']
        : ['Vitesse mobile sub-450ms', 'Certification CMI intégrée', '0% de commission sur les ventes', 'Devis écrit sous 24 heures'],
    },
  };

  return (
    <DevMotherPageTemplate
      data={data}
      onNavigate={onNavigate}
    />
  );
};
