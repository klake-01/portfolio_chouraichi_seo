/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { Language } from '../data/portfolioData';
import { DevMotherPageTemplate, DevPageDataContract } from '../templates/DevMotherPageTemplate';

interface UxUiDesignPageProps {
  lang: Language;
  onNavigate: (route: string) => void;
  onOpenContact?: () => void;
}

export const UxUiDesignPage: React.FC<UxUiDesignPageProps> = ({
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
      current: isEn ? 'UX UI Design Services' : 'Conception UX UI Design',
    },
    h1: isEn
      ? {
          prefix: 'Transform complex user journeys with strategic',
          targetWord: 'UX UI design services',
          suffix: 'engineered for conversion lift',
        }
      : {
          prefix: '',
          targetWord: 'Conception UX UI design',
          suffix: 'stratégique & interfaces à forte conversion au Maroc',
        },
    heroDescription: isEn
      ? 'User-centric product and website design rooted in conversion psychology. Interactive Figma prototypes, scalable design systems, and friction-free user flows.'
      : 'Design d’interfaces web et mobiles centré sur la conversion et la psychologie utilisateur : prototypes Figma interactifs, design systems scalables et ergonomie sans friction.',
    heroCta: {
      primaryText: isEn ? 'Explore UX/UI Collaboration' : 'Lancer votre Projet UX/UI',
      secondaryText: isEn ? 'View Design Pricing' : 'Consulter les Tarifs Design',
    },
    heroIndicators: isEn
      ? [
          { title: 'Figma Production Files', subtitle: 'Component-tokenized libraries' },
          { title: 'WCAG 2.2 AA Standard', subtitle: 'Universal web accessibility' },
          { title: 'CRO Psychology', subtitle: 'Friction-free checkout flows' },
          { title: 'Developer Handoff', subtitle: 'Clean CSS and token exports' },
        ]
      : [
          { title: 'Fichiers Figma Source', subtitle: 'Librairies de composants tokenisées' },
          { title: 'Norme WCAG 2.2 AA', subtitle: 'Accessibilité numérique universelle' },
          { title: 'Psychologie CRO', subtitle: 'Tunnels de conversion sans friction' },
          { title: 'Transfert Développeur', subtitle: 'Spécifications et tokens CSS prêts' },
        ],
    stats: isEn
      ? [
          { value: '+48%', label: 'Average Conversion Lift', sublabel: 'Following UX journey re-engineering' },
          { value: '100%', label: 'WCAG 2.2 AA Compliance', sublabel: 'Tested contrast & touch ergonomics' },
          { value: '0px', label: 'Layout Shifting Gaps', sublabel: 'Pixel-perfect development handoff' },
        ]
      : [
          { value: '+48%', label: 'Hausse du Taux de Conversion', sublabel: 'Après refonte ergonomique des parcours' },
          { value: '100%', label: 'Conformité WCAG 2.2 AA', sublabel: 'Contrastes et cibles tactiles vérifiés' },
          { value: '0px', label: 'Écart d’Intégration', sublabel: 'Passation technique fluide développeurs' },
        ],
    differentiation: {
      tag: isEn ? 'WHY STRATEGIC UX' : 'POURQUOI L’APPROCHE CRO',
      h2: isEn
        ? 'Strategic UX/UI Engineering vs Surface-Level Graphic Decoration'
        : 'Design UX/UI Stratégique vs Simple Décoration Graphique',
      subtitle: isEn
        ? 'Why high-converting digital products prioritize user psychology and workflow clarity over fleeting trends.'
        : 'Pourquoi les entreprises performantes conçoivent des interfaces basées sur la conversion plutôt que sur des effets de mode.',
      colStandard: isEn ? 'Decorative Art Direction' : 'Décoration Visuelle Classique',
      colBespoke: isEn ? 'Our Conversion-Driven UX/UI' : 'Notre Design UX/UI Orienté CRO',
      rows: isEn
        ? [
            { aspect: 'Design Methodology', standard: 'Subjective aesthetic choices without user behavioral research', bespoke: 'Data-informed user journey mapping and conversion funnel analysis' },
            { aspect: 'Design System Scale', standard: 'Disconnected static mockups with inconsistent styles', bespoke: 'Reusable Figma component tokens directly mapped to Tailwind CSS' },
            { aspect: 'Mobile Ergonomics', standard: 'Desktop views shrunk awkwardly for mobile screens', bespoke: 'Thumb-zone friendly mobile navigation and touch target spacing' },
            { aspect: 'Accessibility Standards', standard: 'Failing color contrast and inaccessible screen reader states', bespoke: 'Strict adherence to WCAG 2.2 level AA accessibility standards' },
            { aspect: 'Engineering Handoff', standard: 'Flat images leaving spacing and edge cases to developers', bespoke: 'Interactive prototypes with auto-layout specs, hover states, and tokens' },
          ]
        : [
            { aspect: 'Méthodologie de Design', standard: 'Choix esthétiques subjectifs sans étude des comportements utilisateurs', bespoke: 'Cartographie précise des parcours basée sur les données et la conversion' },
            { aspect: 'Évolutivité Design System', standard: 'Maquettes figées et incohérences visuelles entre les pages', bespoke: 'Composants Figma réutilisables synchronisés avec Tailwind CSS' },
            { aspect: 'Ergonomie sur Mobile', standard: 'Écrans desktop réduits à la va-vite sans repenser les gestes tactiles', bespoke: 'Navigation pensée pour la zone du pouce avec cibles tactiles confortables' },
            { aspect: 'Normes d’Accessibilité', standard: 'Contrastes faibles et oubli des utilisateurs en situation de handicap', bespoke: 'Respect rigoureux des standards internationaux WCAG 2.2 niveau AA' },
            { aspect: 'Passation Technique', standard: 'Simples images obligeant les développeurs à improviser les détails', bespoke: 'Prototypes interactifs avec états de survol, micro-animations et tokens' },
          ],
    },
    pillars: {
      tag: isEn ? 'DESIGN SYSTEM PILLARS' : 'PILIERS MÉTHODOLOGIQUES',
      h2: isEn ? 'Core UX/UI Design Pillars' : 'Piliers d’un Design System Scalable',
      subtitle: isEn
        ? 'Engineered to reduce cognitive friction, accelerate development cycles, and maximize business conversion.'
        : 'Chaque composant est conçu pour guider l’attention de l’utilisateur et accélérer l’intégration technique.',
      items: isEn
        ? [
            {
              title: 'User Journey & Funnel Architecture',
              desc: 'Deep analysis of customer pain points, navigational friction, and decision triggers to structure high-converting funnels.',
              metric: '-32%',
              metricLabel: 'Funnel Drop-Off',
              specs: ['Behavioral heuristic audits', 'Competitor interaction benchmarking', 'Decision path optimization'],
            },
            {
              title: 'Scalable Figma Design Systems',
              desc: 'Tokenized component architecture covering typography scales, elevation shadows, spacing grids, and form controls.',
              metric: 'x2.5',
              metricLabel: 'Dev Speed Velocity',
              specs: ['Figma variables and auto-layout', 'Strict 8pt spacing grid system', 'Synchronized color tokens'],
            },
            {
              title: 'Mobile-First Touch Ergonomics',
              desc: 'Layouts engineered specifically for mobile device thumb reach, readable micro-typography, and seamless scroll cadence.',
              metric: '48px',
              metricLabel: 'Min Touch Target',
              specs: ['Thumb-friendly bottom navigation', 'Single-tap form inputs', 'Zero horizontal scroll overflow'],
            },
            {
              title: 'Interactive Prototype Validation',
              desc: 'High-fidelity clickable Figma prototypes allowing your executive team and real users to test flows before coding starts.',
              metric: '100%',
              metricLabel: 'Pre-Code Clarity',
              specs: ['Clickable desktop & mobile flows', 'Micro-interaction animations', 'User usability test recordings'],
            },
          ]
        : [
            {
              title: 'Architecture des Parcours & CRO',
              desc: 'Analyse approfondie des points de friction et des leviers psychologiques pour concevoir des tunnels d’acquisition rentables.',
              metric: '-32%',
              metricLabel: 'Pertes en Cours de Tunnel',
              specs: ['Audits heuristiques d’ergonomie', 'Benchmark concurrentiel des interfaces', 'Optimisation des chemins de décision'],
            },
            {
              title: 'Design System Figma Scalable',
              desc: 'Bibliothèque tokenisée de composants réutilisables : échelles typographiques, grilles d’espacement, boutons et formulaires.',
              metric: 'x2,5',
              metricLabel: 'Vitesse d’Intégration Dev',
              specs: ['Variables Figma et Auto-Layout', 'Système de grille stricte 8px', 'Tokens de couleurs documentés'],
            },
            {
              title: 'Ergonomie Tactile Mobile-First',
              desc: 'Interfaces pensées pour la gestuelle naturelle sur smartphone, avec typographie lisible et zones d’action accessibles.',
              metric: '48px',
              metricLabel: 'Cible Tactile Minimale',
              specs: ['Barre de navigation en bas d’écran', 'Formulaires à saisie simplifiée', 'Zéro débordement horizontal'],
            },
            {
              title: 'Prototypage Interactif & Tests',
              desc: 'Prototypes Figma cliquables haute fidélité permettant à votre direction et vos utilisateurs de tester avant d’écrire une ligne de code.',
              metric: '100%',
              metricLabel: 'Validation Avant Code',
              specs: ['Parcours complets sur mobile et PC', 'Animations de transition soignées', 'Retours utilisateurs documentés'],
            },
          ],
    },
    techStack: {
      tag: isEn ? 'DESIGN TOOLKIT' : 'OUTILS & ENVIRONNEMENT',
      h2: isEn ? 'Industry-Standard Design Stack' : 'Outils de Conception de Référence',
      subtitle: isEn
        ? 'We work with modern, collaborative product design tools ensuring seamless communication between design and code.'
        : 'Nous utilisons les standards industriels collaboratifs facilitant les allers-retours entre design et ingénierie.',
      items: [
        {
          name: 'Figma Enterprise',
          badge: 'Design',
          title: isEn ? 'Collaborative Prototyping' : 'Conception & Prototypage',
          desc: isEn
            ? 'Real-time collaborative design platform with automated component variants, layout constraints, and token libraries.'
            : 'Environnement collaboratif en direct avec variantes de composants, contraintes de mise en page et librairies partagées.',
        },
        {
          name: 'Design Tokens Architecture',
          badge: 'System',
          title: isEn ? 'Code-Synced Design Tokens' : 'Tokens Synchronisés au Code',
          desc: isEn
            ? 'Single source of truth for colors, typography, and spacing exported directly into Tailwind CSS configuration.'
            : 'Source unique de vérité pour les couleurs et espacements, directement exploitable dans la configuration Tailwind CSS.',
        },
        {
          name: 'Stark Accessibility Suite',
          badge: 'Compliance',
          title: isEn ? 'WCAG 2.2 Automated QA' : 'Vérification Accessibilité WCAG',
          desc: isEn
            ? 'Automated contrast ratio validation, color-blind simulation, and screen reader focus order auditing.'
            : 'Validation automatique des contrastes de couleurs, simulation des daltonismes et vérification de la navigation clavier.',
        },
        {
          name: 'Lottie Animations',
          badge: 'Motion',
          title: isEn ? 'Lightweight Vector Motion' : 'Micro-Animations Vectorielles',
          desc: isEn
            ? 'Buttery-smooth vector micro-interactions delivered via lightweight JSON files without performance penalties.'
            : 'Animations vectorielles fluides et ultra-légères en format JSON, n’alourdissant pas le chargement de l’interface.',
        },
        {
          name: 'Hotjar & Clarity Behavioral Maps',
          badge: 'Analytics',
          title: isEn ? 'User Interaction Heatmaps' : 'Cartes de Chaleur & Clics',
          desc: isEn
            ? 'Real visual recordings of user clicks, scrolls, and hesitation zones to guide iterative interface refinements.'
            : 'Enregistrements visuels réels des clics et défilements utilisateurs pour guider les optimisations ergonomiques.',
        },
        {
          name: 'FigJam Strategic Workshops',
          badge: 'Strategy',
          title: isEn ? 'Interactive User Journey Mapping' : 'Ateliers de Cadrage Interactifs',
          desc: isEn
            ? 'Structured whiteboarding sessions to map customer personas, pain points, and product wireframe flows.'
            : 'Sessions de travail collaboratives pour formaliser les personas, les parcours d’achat et l’arborescence des écrans.',
        },
      ],
    },
    caseStudies: {
      tag: isEn ? 'PROVEN CRO GAINS' : 'RÉSULTATS DE CONVERSION',
      h2: isEn ? 'Measurable Conversion Uplifts' : 'Gains de Conversion Constatés',
      subtitle: isEn
        ? 'Real benchmarks from digital products that underwent complete UX/UI redesigns with our design team.'
        : 'Résultats mesurés chez des clients ayant repensé leur interface avec notre équipe UX/UI.',
      items: isEn
        ? [
            {
              sector: 'FinTech & B2B Loan Brokerage',
              city: 'Casablanca',
              title: 'Loan Application Funnel UX Overhaul',
              problem: 'Multi-step commercial loan application with confusing terminology suffering a 64% user drop-off on step 3.',
              solution: 'Re-designed funnel into a conversational 3-step interface with visual progress markers, clear micro-copy, and instant feedback.',
              metrics: [
                { value: '+52%', label: 'Completed Applications' },
                { value: '-40%', label: 'Application Time' },
                { value: '4.9/5', label: 'User Satisfaction Score' },
              ],
            },
            {
              sector: 'Luxury Travel & Private Concierge',
              city: 'Marrakech & Dubai',
              title: 'Mobile-First Booking Platform & Design System',
              problem: 'Cluttered interface failing to convey high-end brand value and creating confusion around luxury package pricing.',
              solution: 'Crafted an atmospheric minimalist design system with rich typography, generous spacing, and an effortless inquiry flow.',
              metrics: [
                { value: '+74%', label: 'Qualified Inquiries' },
                { value: 'x2.1', label: 'Average Time on Site' },
                { value: '100%', label: 'WCAG 2.2 AA Score' },
              ],
            },
          ]
        : [
            {
              sector: 'FinTech & Courtage B2B',
              city: 'Casablanca',
              title: 'Refonte du Tunnel de Demande de Financement',
              problem: 'Formulaire de prêt complexe et confus enregistrant 64% d’abandon dès la troisième étape.',
              solution: 'Conception d’un tunnel conversationnel en 3 étapes avec indicateurs visuels de progression et validation instantanée.',
              metrics: [
                { value: '+52%', label: 'Dossiers Finalisés' },
                { value: '-40%', label: 'Temps de Saisie Moyen' },
                { value: '4,9/5', label: 'Satisfaction Utilisateurs' },
              ],
            },
            {
              sector: 'Voyage Haut de Gamme & Conciergerie',
              city: 'Marrakech & Dubaï',
              title: 'Plateforme Mobile-First & Design System de Luxe',
              problem: 'Interface surchargée ne reflétant pas le standing de la marque et générant des doutes sur les tarifs.',
              solution: 'Création d’un Design System épuré et raffiné avec typographie élégante, grands espaces et demande de devis fluide.',
              metrics: [
                { value: '+74%', label: 'Demandes de Devis Reçues' },
                { value: 'x2,1', label: 'Temps Passé sur le Site' },
                { value: '100%', label: 'Score Accessibilité WCAG' },
              ],
            },
          ],
    },
    methodology: {
      tag: isEn ? 'DESIGN ROADMAP' : 'MÉTHODOLOGIE DESIGN',
      h2: isEn ? '5-Phase UX/UI Design Protocol' : 'Protocole Design en 5 Étapes Structurées',
      subtitle: isEn
        ? 'From user research to developer handoff, every phase delivers production-ready design assets.'
        : 'De la recherche utilisateur au transfert développeurs, chaque livrable est directement exploitable.',
      phases: isEn
        ? [
            { step: '01', title: 'User Research & Personas', duration: 'Week 1', desc: 'Competitor benchmark, behavioral interviews, target personas, and information architecture.' },
            { step: '02', title: 'Low-Fi Wireframing', duration: 'Week 2', desc: 'Structural screen layouts, user journey flowcharts, and validation of information hierarchy.' },
            { step: '03', title: 'Figma Design System & Hi-Fi', duration: 'Weeks 3-4', desc: 'Color palettes, typography tokens, component library, and responsive desktop/mobile layouts.' },
            { step: '04', title: 'Interactive Prototype & CRO', duration: 'Week 5', desc: 'Clickable prototype user testing, accessibility validation (WCAG), and friction-point elimination.' },
            { step: '05', title: 'Developer Handoff & Specs', duration: 'Week 6', desc: 'Complete Figma file handoff with token export, layout spacing guidelines, and developer walk-through.' },
          ]
        : [
            { step: '01', title: 'Recherche & Personas Utilisateurs', duration: 'Semaine 1', desc: 'Benchmark concurrentiel, entretiens ciblés, formalisation des personas et arborescence de l’information.' },
            { step: '02', title: 'Wireframes & Cadrage Fonctionnel', duration: 'Semaine 2', desc: 'Schémas d’écrans basse fidélité, validation de la hiérarchie visuelle et élimination des frictions.' },
            { step: '03', title: 'Design System & Maquettes Hi-Fi', duration: 'Semaines 3-4', desc: 'Palette chromatique, typographie, création des composants modulaires et déclinaisons mobile/PC.' },
            { step: '04', title: 'Prototypage Cliquable & Tests', duration: 'Semaine 5', desc: 'Tests de navigation sur prototype interactif, validation WCAG 2.2 et ajustements ergonomiques.' },
            { step: '05', title: 'Passation Technique Développeurs', duration: 'Semaine 6', desc: 'Transfert des fichiers Figma organisés, export des tokens CSS et réunion d’alignement avec l’équipe de dev.' },
          ],
    },
    siblings: {
      tag: isEn ? 'DESIGN-TO-CODE CONTINUITY' : 'DE LA MAQUETTE AU CODE',
      h2: isEn
        ? 'Complementary Services to Build Out Your Designs'
        : 'Prestations Complémentaires pour Concrétiser votre Design',
      subtitle: isEn
        ? 'Exceptional Figma designs achieve full business impact when implemented with high-speed frontend code and robust backend systems.'
        : 'Un design d’exception ne prend toute sa valeur que lorsqu’il est traduit dans un code frontend réactif et une infrastructure rapide.',
      items: isEn
        ? [
            {
              title: 'React Web Applications',
              desc: 'Turn Figma components into interactive, scalable React 19 and Next.js applications.',
              url: '/en/web-development/web-applications/',
              iconType: 'webapps',
            },
            {
              title: 'Ecommerce Storefront Development',
              desc: 'High-converting custom e-shops with integrated Moroccan CMI and international checkout flows.',
              url: '/en/web-development/ecommerce/',
              iconType: 'ecommerce',
            },
            {
              title: 'SEO Website Redesign',
              desc: 'Modernize legacy websites with conversion-tested UX while strictly guarding existing Google rankings.',
              url: '/en/web-development/website-redesign/',
              iconType: 'redesign',
            },
            {
              title: 'Bespoke Web Software Development',
              desc: 'Custom software architecture, proprietary business rules, and API integrations for modern brands.',
              url: '/en/web-development/custom-development/',
              iconType: 'custom',
            },
            {
              title: 'Mobile App UX & Engineering',
              desc: 'Native-feel iOS & Android applications built from your Figma design system with React Native & Flutter.',
              url: '/en/web-development/mobile-apps/',
              iconType: 'mobile',
            },
            {
              title: 'Full-Stack Web Development Hub',
              desc: 'Discover our complete web engineering capabilities from UX/UI prototypes to production deployments.',
              url: '/en/web-development/',
              iconType: 'custom',
            },
          ]
        : [
            {
              title: 'Applications Web React',
              desc: 'Traduction fidèle de vos composants Figma en applications web ultra-réactives avec React 19 et Next.js.',
              url: '/web-development/web-applications/',
              iconType: 'webapps',
            },
            {
              title: 'Boutiques E-Commerce Haute Vitesse',
              desc: 'Boutiques sur-mesure au design orienté conversion avec intégration de paiement CMI sécurisé.',
              url: '/web-development/ecommerce/',
              iconType: 'ecommerce',
            },
            {
              title: 'Refonte de Site Web Sécurisée',
              desc: 'Modernisation visuelle et refonte complète de l’expérience utilisateur sans risque de perte SEO.',
              url: '/web-development/website-redesign/',
              iconType: 'redesign',
            },
            {
              title: 'Développement Web Sur Mesure',
              desc: 'Ingénierie logicielle sur mesure et APIs découplées pour donner vie à vos projets numériques.',
              url: '/web-development/custom-development/',
              iconType: 'custom',
            },
            {
              title: 'Interfaces & Applications Mobiles',
              desc: 'Conception et développement d’applications mobiles iOS & Android fidèles à votre Design System Figma.',
              url: '/web-development/mobile-apps/',
              iconType: 'mobile',
            },
            {
              title: 'Pôle Développement Web Maroc',
              desc: 'Découvrez l’ensemble de notre pôle d’ingénierie web, du prototype UX/UI à la mise en production.',
              url: '/web-development/',
              iconType: 'custom',
            },
          ],
    },
    faq: {
      tag: isEn ? 'UX/UI FAQ' : 'QUESTIONS DESIGN',
      h2: isEn ? 'UX/UI Design FAQ' : 'Questions sur la Conception UX/UI',
      subtitle: isEn
        ? 'Clear answers regarding deliverables, toolsets, and collaboration with software engineers.'
        : 'Tout ce qu’il faut savoir sur les livrables Figma, les délais et la passation technique.',
      items: isEn
        ? [
            {
              q: 'What concrete deliverables are provided at the end of the UX/UI phase?',
              a: 'You receive an organized, production-grade Figma file containing your complete Design System (tokens, components, typography), high-fidelity desktop and mobile layouts, and a clickable interactive prototype.',
            },
            {
              q: 'How does your UX/UI design increase our website conversion rate (CRO)?',
              a: 'By removing cognitive friction points in inquiry and checkout funnels, establishing unambiguous visual hierarchies, and placing calls-to-action in natural thumb-reach zones on mobile.',
            },
            {
              q: 'Can our internal engineering team implement the designs easily?',
              a: 'Yes. Our Figma files are built using Auto-Layout and strict spacing variables that map 1-to-1 to modern CSS frameworks like Tailwind CSS, preventing developer guesswork.',
            },
            {
              q: 'Do you ensure full web accessibility compliance (WCAG 2.2 AA)?',
              a: 'Every design undergoes automated and manual accessibility audits verifying color contrast ratios, focus indicator visibility, and minimum touch target sizes (48x48px).',
            },
          ]
        : [
            {
              q: 'Quels sont les livrables exacts fournis à l’issue de la phase UX/UI ?',
              a: 'Vous recevez un fichier Figma complet et structuré comprenant votre Design System (tokens, composants, typographie), l’ensemble des maquettes responsives desktop/mobile et un prototype cliquable interactif.',
            },
            {
              q: 'Comment votre approche UX/UI améliore-t-elle le taux de conversion (CRO) ?',
              a: 'En éliminant les hésitations dans les formulaires et tunnels d’achat, en créant une hiérarchie visuelle limpide et en plaçant les boutons d’action dans les zones de préhension naturelles sur mobile.',
            },
            {
              q: 'Nos développeurs internes pourront-ils intégrer les maquettes sans difficulté ?',
              a: 'Absolument. Nos maquettes utilisent l’Auto-Layout de Figma et des grilles de 8px qui se traduisent directement en classes Tailwind CSS, évitant toute approximation technique.',
            },
            {
              q: 'Vos designs respectent-ils les normes d’accessibilité web (WCAG 2.2 AA) ?',
              a: 'Chaque maquette fait l’objet de contrôles stricts validant les contrastes de couleurs, la lisibilité des polices et la taille minimale des zones de toucher (48x48px).',
            },
          ],
    },
    pricingAnchor: {
      tag: isEn ? 'TRANSPARENT INVESTMENT' : 'INVESTISSEMENT TRANSPARENT',
      h2: isEn ? 'Predictable UX/UI Design Sprints' : 'Tarifs & Forfaits de Conception UX/UI',
      desc: isEn
        ? 'Fixed-price product design sprints covering research, interactive Figma prototypes, and complete design system tokenization.'
        : 'Des forfaits clairs et prévisibles pour concevoir votre interface ou Design System complet sous Figma sans coût imprévu.',
      buttonText: isEn ? 'View UX/UI Design Packages' : 'Consulter les Tarifs UX/UI',
    },
    finalCta: {
      h2: isEn ? 'Ready to Elevate Your Digital Product Experience?' : 'Prêt à Transformer l’Expérience de votre Produit Digital ?',
      desc: isEn
        ? 'Schedule a direct design consultation or request a detailed written proposal within 24 hours. Actionable user journey insights from day one.'
        : 'Échangez directement avec un designer produit senior ou demandez une proposition détaillée sous 24h. Des recommandations concrètes dès le premier échange.',
      primaryButton: isEn ? 'Schedule UX/UI Consultation' : 'Planifier un Cadrage Design',
      secondaryButton: isEn ? 'Review Rates & Deliverables' : 'Consulter nos Tarifs',
      guarantees: isEn
        ? ['Conversion-engineered funnels', '100% WCAG 2.2 AA accessibility', 'Clean tokenized Figma files', 'Binding written quote in 24h']
        : ['Tunnels orientés conversion', 'Conformité accessibilité WCAG 2.2', 'Fichiers Figma tokenisés complets', 'Devis écrit sous 24 heures'],
    },
  };

  return (
    <DevMotherPageTemplate
      data={data}
      onNavigate={onNavigate}
    />
  );
};
