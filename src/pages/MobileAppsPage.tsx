/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { Language } from '../data/portfolioData';
import { DevMotherPageTemplate, DevPageDataContract } from '../templates/DevMotherPageTemplate';

interface MobileAppsPageProps {
  lang: Language;
  onNavigate: (route: string) => void;
  onOpenContact?: () => void;
}

export const MobileAppsPage: React.FC<MobileAppsPageProps> = ({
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
      current: isEn ? 'Mobile App Development' : 'Développement Mobile Marrakech',
    },
    h1: isEn
      ? {
          prefix: 'Cross-platform',
          targetWord: 'mobile app development services',
          suffix: 'for scalable digital products on iOS and Android',
        }
      : {
          prefix: '',
          targetWord: 'Développement Mobile à Marrakech & au Maroc',
          suffix: ': Applications iOS, Android & React Native',
        },
    heroDescription: isEn
      ? 'Custom mobile application engineering for iOS and Android. High-performance React Native and Flutter builds with native device capabilities, offline sync, and App Store approval.'
      : 'Développement d’applications mobiles iOS et Android à Marrakech et au Maroc (React Native, Flutter) : architecture API sécurisée, paiement CMI/Stripe, mode hors-ligne, design UX tactile et publication certifiée sur App Store et Google Play.',
    heroCta: {
      primaryText: isEn ? 'Launch Your Mobile App' : 'Lancer votre Application Mobile',
      secondaryText: isEn ? 'Explore Mobile Rates' : 'Consulter les Tarifs Mobiles',
    },
    heroIndicators: isEn
      ? [
          { title: 'iOS & Android Native', subtitle: 'Single shared codebase' },
          { title: '60 FPS Fluidity', subtitle: 'Zero jank gesture UI' },
          { title: 'Offline-First Sync', subtitle: 'Local SQLite data caching' },
          { title: 'App Store Certified', subtitle: '100% store review approval' },
        ]
      : [
          { title: 'iOS & Android Natif', subtitle: 'Codebase unique partagée' },
          { title: 'Fluidité 60 FPS', subtitle: 'Animations tactiles sans saccade' },
          { title: 'Mode Hors-Ligne', subtitle: 'Synchronisation locale SQLite' },
          { title: 'Validation Stores', subtitle: 'Homologation Apple & Google' },
        ],
    stats: isEn
      ? [
          { value: '60 FPS', label: 'Constant Frame Rate', sublabel: 'Smooth native animations & gestures' },
          { value: '90%', label: 'Shared Codebase', sublabel: 'Single development stream for iOS & Android' },
          { value: '100%', label: 'Store Approval Rate', sublabel: 'Adhering to strict Apple & Google guidelines' },
        ]
      : [
          { value: '60 FPS', label: 'Fluidité d’Affichage', sublabel: 'Gestes tactiles et animations fluides' },
          { value: '90%', label: 'Code Mutualisé', sublabel: 'Un seul socle de code pour iOS et Android' },
          { value: '100%', label: 'Validation sur les Stores', sublabel: 'Respect strict des chartes Apple & Google' },
        ],
    differentiation: {
      tag: isEn ? 'WHY CROSS-PLATFORM' : 'NATIF VS MULTIPLATEFORME',
      h2: isEn
        ? 'Cross-Platform React Native vs Two Separate Native Builds'
        : 'Application Native (Swift / Kotlin) vs. Multiplateforme (React Native / Flutter) : Quel Choix ?',
      subtitle: isEn
        ? 'Why forward-thinking tech companies choose modern cross-platform engineering for their mobile apps.'
        : 'Comment choisir la bonne architecture mobile à Marrakech et au Maroc selon votre budget, vos délais de lancement et vos exigences de performance iOS / Android.',
      colStandard: isEn ? 'Two Monolithic Native Teams' : 'Option Native (Swift & Kotlin Séparés)',
      colBespoke: isEn ? 'Our Cross-Platform Engineering' : 'Option Multiplateforme (React Native / Flutter)',
      rows: isEn
        ? [
            { aspect: 'Development Timeline', standard: 'Double engineering effort with disconnected Swift & Kotlin sprints', bespoke: 'Single unified TypeScript sprint delivering iOS and Android simultaneously' },
            { aspect: 'Maintenance & Upgrades', standard: 'Every feature must be written, debugged, and tested twice', bespoke: 'Synchronized feature parity: write once, test once, deploy to both stores' },
            { aspect: 'Performance Baseline', standard: 'Native speed, but costly synchronization overhead', bespoke: 'True 60 FPS performance leveraging native platform UI threads directly' },
            { aspect: 'Backend API Integration', standard: 'Two teams implementing divergent data models', bespoke: 'Single typed contract connecting your mobile app to backend Fastify APIs' },
            { aspect: '5-Year Total Cost', standard: 'Prohibitive multi-team overhead and high technical debt', bespoke: 'Up to 50% lower total cost of ownership across the application lifecycle' },
          ]
        : [
            { aspect: 'Délais de Livraison', standard: 'Deux chantiers distincts en Swift et Kotlin doublant le temps de mise sur le marché', bespoke: 'Un sprint TypeScript unifié produisant les versions iOS et Android en simultané' },
            { aspect: 'Maintenance & Évolutions', standard: 'Chaque correctif ou nouvelle fonctionnalité doit être codé et testé deux fois', bespoke: 'Parité fonctionnelle garantie : une mise à jour déployée instantanément sur les deux OS' },
            { aspect: 'Fluidité des Animations', standard: 'Excellente vitesse, mais coûts de coordination disproportionnés', bespoke: 'Fluidité native à 60 FPS grâce aux bridges compilés directement en code machine' },
            { aspect: 'Connexion aux APIs', standard: 'Risque de désynchronisation entre les modèles de données iOS et Android', bespoke: 'Contrat d’API TypeScript partagé et typé entre backend et application mobile' },
            { aspect: 'Coût Global sur 5 Ans', standard: 'Coût exorbitant d’entretien de deux équipes de développeurs spécialisés', bespoke: 'Économie jusqu’à 50% sur l’ensemble du cycle de vie sans compromis de qualité' },
          ],
    },
    pillars: {
      tag: isEn ? 'MOBILE ENGINEERING' : 'INGÉNIERIE MOBILE',
      h2: isEn ? 'Core Mobile Architecture Pillars' : 'Piliers d’Architecture Mobile',
      subtitle: isEn
        ? 'Engineered for real-world network conditions, low-battery consumption, and effortless mobile workflows.'
        : 'Conçu pour fonctionner de manière fiable même sur réseau mobile instable ou hors connexion.',
      items: isEn
        ? [
            {
              title: 'Native Device Hardware Access',
              desc: 'Seamless integration with camera, GPS geolocation, biometric FaceID / fingerprint sensors, and push notifications.',
              metric: '< 20ms',
              metricLabel: 'Hardware Call Latency',
              specs: ['Biometric FaceID / TouchID authentication', 'Background geolocation tracking', 'Native Bluetooth & BLE sensor pairing'],
            },
            {
              title: 'Offline-First SQLite Cache',
              desc: 'Users can interact, submit entries, and browse data offline; changes automatically sync to cloud when connection resumes.',
              metric: '100%',
              metricLabel: 'Offline Availability',
              specs: ['Optimistic local UI updates', 'Automatic background sync retry queue', 'Conflict-resolution data handlers'],
            },
            {
              title: 'Automated CI/CD Store Pipelines',
              desc: 'Fastlane automated build pipelines compiling, signing certificates, and pushing release binaries to App Store and Google Play.',
              metric: '0',
              metricLabel: 'Manual Build Steps',
              specs: ['Automated keystore & certificate signing', 'Instant TestFlight & Google Beta distribution', 'Crashlytics error tracking integration'],
            },
            {
              title: 'Push Notifications & Deep Linking',
              desc: 'Personalized transactional push alerts with Firebase Cloud Messaging and smart deep linking straight into exact app screens.',
              metric: '> 98%',
              metricLabel: 'Delivery Rate',
              specs: ['Rich media notifications with action buttons', 'Universal Links & App Links setup', 'Segmented user notification channels'],
            },
          ]
        : [
            {
              title: 'Accès Matériel & Capteurs Natifs',
              desc: 'Connexion fluide avec l’appareil photo, la géolocalisation GPS, les capteurs biométriques (FaceID) et notifications push.',
              metric: '< 20ms',
              metricLabel: 'Latence d’Accès Matériel',
              specs: ['Authentification biométrique FaceID/TouchID', 'Géolocalisation en arrière-plan optimisée', 'Connexion Bluetooth & périphériques externes'],
            },
            {
              title: 'Mode Hors-Ligne & Synchronisation',
              desc: 'L’utilisateur continue d’utiliser l’application sans réseau : les modifications sont mises en mémoire locale puis synchronisées.',
              metric: '100%',
              metricLabel: 'Continuité de Service',
              specs: ['Mises à jour optimistes de l’interface', 'File d’attente automatique des requêtes', 'Résolution intelligente des conflits de données'],
            },
            {
              title: 'Pipeline CI/CD & Déploiement Stores',
              desc: 'Automatisation complète avec Fastlane pour compiler, signer les certificats et soumettre aux comités Apple et Google.',
              metric: '0',
              metricLabel: 'Action Manuelle au Build',
              specs: ['Signature automatique des certificats de production', 'Distribution immédiate sur TestFlight & Google Beta', 'Monitoring des plantages avec Crashlytics'],
            },
            {
              title: 'Notifications Push & Liens Profonds',
              desc: 'Alertes transactionnelles personnalisées via Firebase et liens profonds (Deep Links) redirigeant directement vers l’écran cible.',
              metric: '> 98%',
              metricLabel: 'Taux de Délivrabilité',
              specs: ['Notifications enrichies avec boutons d’action', 'Configuration Universal Links & App Links', 'Segmentation ciblée des audiences'],
            },
          ],
    },
    techStack: {
      tag: isEn ? 'MOBILE STACK' : 'STACK TECHNIQUE MOBILE',
      h2: isEn ? 'Production Mobile Technologies' : 'Technologies Mobiles de Pointe',
      subtitle: isEn
        ? 'High-performance frameworks providing near-native execution speed with enterprise code maintainability.'
        : 'Des frameworks modernes garantissant des vitesses d’exécution natives et une maintenance simple.',
      items: [
        {
          name: 'React Native & Expo',
          badge: 'Framework',
          title: isEn ? 'Native Cross-Platform Core' : 'Cœur Multi-Plateforme Natif',
          desc: isEn
            ? 'Unified TypeScript framework compiling directly to native UIKit and Android View widgets for genuine native UI response.'
            : 'Framework TypeScript unifié compilé directement vers les widgets natifs iOS et Android pour une fluidité sans concession.',
        },
        {
          name: 'Flutter (Dart)',
          badge: 'Engine',
          title: isEn ? 'Custom Graphical Engine' : 'Moteur Graphique Sur-Mesure',
          desc: isEn
            ? 'Google high-performance rendering engine drawing every pixel directly with Skia/Impeller for pixel-perfect brand layouts.'
            : 'Moteur de rendu haute performance de Google garantissant un rendu graphique identique au pixel près sur tous les téléphones.',
        },
        {
          name: 'SQLite & WatermelonDB',
          badge: 'Storage',
          title: isEn ? 'Local Reactive Storage' : 'Stockage Local Réactif',
          desc: isEn
            ? 'High-volume offline database capable of handling tens of thousands of local records with sub-millisecond query responses.'
            : 'Base de données locale ultra-légère permettant de stocker des milliers d’enregistrements accessibles sans connexion.',
        },
        {
          name: 'Firebase Cloud Messaging',
          badge: 'Push Alerts',
          title: isEn ? 'Instant Push Pipeline' : 'Réseau de Notifications Push',
          desc: isEn
            ? 'Guaranteed real-time message delivery across Apple APNs and Google FCM networks with granular segment targeting.'
            : 'Distribution instantanée des alertes sur les réseaux APNs (Apple) et FCM (Google) avec ciblage par profil utilisateur.',
        },
        {
          name: 'Fastlane CI/CD',
          badge: 'Automation',
          title: isEn ? 'Continuous Store Releases' : 'Automatisation des Déploiements',
          desc: isEn
            ? 'Open-source automation taking care of provisioning profiles, app screenshot generation, and store submission builds.'
            : 'Automatisation des profils de provisionnement, génération des captures d’écran et téléversement sur l’App Store et Google Play.',
        },
        {
          name: 'Sentry & Crashlytics',
          badge: 'Monitoring',
          title: isEn ? 'Real-Time Crash Telemetry' : 'Surveillance Télémétrique des Erreurs',
          desc: isEn
            ? 'Instant stack trace reporting and memory leak diagnostics to identify and resolve device-specific edge case crashes.'
            : 'Détection instantanée des plantages et fuites de mémoire pour corriger rapidement les anomalies sur tout type d’appareil.',
        },
      ],
    },
    caseStudies: {
      tag: isEn ? 'MOBILE CASE STUDIES' : 'RÉALISATIONS MOBILES',
      h2: isEn ? 'Proven Mobile Products in Production' : 'Applications Mobiles en Production',
      subtitle: isEn
        ? 'Real benchmarks from mobile products deployed across iOS App Store and Google Play Console.'
        : 'Résultats réels constatés sur des applications mobiles publiées sur l’App Store et Google Play.',
      items: isEn
        ? [
            {
              sector: 'On-Demand Delivery & Courier',
              city: 'Casablanca & Rabat',
              title: 'Driver Dispatch & Real-Time Tracking Mobile App',
              problem: 'Legacy third-party delivery app draining driver smartphone batteries within 3 hours and crashing on GPS loss.',
              solution: 'Re-engineered using React Native with low-power background location polling, offline queuing, and direct WhatsApp alerts.',
              metrics: [
                { value: '+4h', label: 'Battery Life Extension' },
                { value: '4.8/5', label: 'Driver App Store Rating' },
                { value: '99.9%', label: 'Order Delivery Tracking' },
              ],
            },
            {
              sector: 'Fitness & Member Management',
              city: 'Casablanca',
              title: 'Club Member Access & Class Reservation App',
              problem: 'High front-desk congestion with members queuing for check-ins, manual payment processing, and paper class signups.',
              solution: 'Built a sleek branded member app with QR-code turnstile access, class bookings, and integrated Moroccan card payments.',
              metrics: [
                { value: '88%', label: 'Turnstile Digital Adoption' },
                { value: '-70%', label: 'Front-Desk Queue Time' },
                { value: 'x2.8', label: 'Personal Training Bookings' },
              ],
            },
          ]
        : [
            {
              sector: 'Livraison Express & Logistique',
              city: 'Casablanca & Rabat',
              title: 'Application Chauffeurs & Suivi GPS en Temps Réel',
              problem: 'Ancienne application de livraison vidant la batterie des téléphones en 3 heures et plantant lors des pertes de signal réseau.',
              solution: 'Reconception complète sous React Native avec géolocalisation basse consommation, mode hors-ligne et alertes WhatsApp.',
              metrics: [
                { value: '+4h', label: 'Autonomie Batterie Chauffeur' },
                { value: '4,8/5', label: 'Note sur le Play Store' },
                { value: '99,9%', label: 'Taux de Traçabilité Colis' },
              ],
            },
            {
              sector: 'Sport & Bien-Être Haut de Gamme',
              city: 'Casablanca',
              title: 'Application Membres & Réservation de Cours',
              problem: 'Engorgement quotidien de l’accueil avec files d’attente pour les accès aux salles, paiements manuels et plannings papier.',
              solution: 'Développement d’une application membre avec badge d’accès QR-code aux tourniquets, planning interactif et paiement en ligne.',
              metrics: [
                { value: '88%', label: 'Adoption Digitale Membres' },
                { value: '-70%', label: 'Attente à l’Accueil' },
                { value: 'x2,8', label: 'Réservations de Coaching' },
              ],
            },
          ],
    },
    methodology: {
      tag: isEn ? 'MOBILE ROADMAP' : 'CYCLE DE DÉVELOPPEMENT MOBILE',
      h2: isEn ? '5-Phase Mobile Launch Protocol' : 'Protocole de Lancement Mobile en 5 Étapes',
      subtitle: isEn
        ? 'From interactive prototype to guaranteed App Store and Google Play publication.'
        : 'Du prototype interactif jusqu’à la validation officielle sur l’App Store et Google Play.',
      phases: isEn
        ? [
            { step: '01', title: 'Mobile Scoping & User Stories', duration: 'Week 1', desc: 'Hardware requirement matrix, user navigation flows, API payloads, and Apple/Google guidelines review.' },
            { step: '02', title: 'Mobile UX/UI Design in Figma', duration: 'Weeks 2-3', desc: 'Touch ergonomics, component design tokens, micro-interactions, and clickable prototype testing.' },
            { step: '03', title: 'Cross-Platform Build & APIs', duration: 'Weeks 4-6', desc: 'React Native / Flutter engineering, SQLite offline storage, Fastify API wiring, and push alerts.' },
            { step: '04', title: 'Device Testing & QA Matrix', duration: 'Week 7', desc: 'Testing across real physical devices: iPhones, iPads, and varied Android screen dimensions and versions.' },
            { step: '05', title: 'Store Submission & Handover', duration: 'Week 8', desc: 'App Store Connect and Google Play Console submission, review approvals, and analytics tracking handover.' },
          ]
        : [
            { step: '01', title: 'Cadrage Mobile & User Stories', duration: 'Semaine 1', desc: 'Cartographie des écrans, besoins matériels (GPS, caméra), contrats d’API et conformité des stores.' },
            { step: '02', title: 'Design UX/UI Tactile sur Figma', duration: 'Semaines 2-3', desc: 'Ergonomie tactile pensée pour le pouce, micro-interactions, prototypes interactifs et validation client.' },
            { step: '03', title: 'Développement Multi-Plateforme', duration: 'Semaines 4-6', desc: 'Intégration React Native ou Flutter, base locale SQLite, connexion aux APIs et notifications push.' },
            { step: '04', title: 'Tests sur Appareils Réels & QA', duration: 'Semaine 7', desc: 'Bancs d’essais sur terminaux physiques iOS et Android récents et anciens pour éliminer tout bug.' },
            { step: '05', title: 'Soumission aux Stores & Lancement', duration: 'Semaine 8', desc: 'Publication officielle sur l’App Store et Google Play, gestion des revues et transfert des accès d’édition.' },
          ],
    },
    siblings: {
      tag: isEn ? 'MOBILE & WEB SYNCHRONIZATION' : 'ÉCOSYSTÈME MOBILE & DIGITAL',
      h2: isEn
        ? 'Complementary Services to Power Your Mobile App'
        : 'Prestations Complémentaires pour Accompagner votre Application Mobile',
      subtitle: isEn
        ? 'A successful mobile product connects with a responsive web portal, leverages dedicated UX research, and relies on dependable cloud infrastructure.'
        : 'Une application mobile performante s’articule avec une application web miroir, une ergonomie pensée pour l’utilisateur et des APIs fiables.',
      items: isEn
        ? [
            {
              title: 'React Web Applications',
              desc: 'Companion web portals, admin control dashboards, and cloud databases synchronizing with your app.',
              url: '/en/web-development/web-applications/',
              iconType: 'webapps',
            },
            {
              title: 'UX/UI Product Design',
              desc: 'Figma interactive prototypes, touch target ergonomics, and design system components for mobile.',
              url: '/en/web-development/ux-ui-design/',
              iconType: 'ux',
            },
            {
              title: 'Bespoke Web Software Development',
              desc: 'Custom REST & GraphQL endpoints, webhook dispatchers, and sovereign backend servers.',
              url: '/en/web-development/custom-development/',
              iconType: 'custom',
            },
            {
              title: 'Maintenance & App Store Monitoring',
              desc: 'Continuous OS compatibility updates for iOS & Android, crash telemetry, and server uptime monitoring.',
              url: '/en/web-development/maintenance-performance/',
              iconType: 'maintenance',
            },
          ]
        : [
            {
              title: 'Applications Web React',
              desc: 'Portails web compagnons, tableaux de bord de gestion et bases de données synchronisées.',
              url: '/web-development/web-applications/',
              iconType: 'webapps',
            },
            {
              title: 'Conception UX/UI Design',
              desc: 'Prototypes interactifs Figma, ergonomie gestuelle et composants graphiques taillés pour le tactile.',
              url: '/web-development/ux-ui-design/',
              iconType: 'ux',
            },
            {
              title: 'Développement Web Sur Mesure',
              desc: 'APIs REST et GraphQL performantes pour alimenter vos applications avec un temps de réponse instantané.',
              url: '/web-development/custom-development/',
              iconType: 'custom',
            },
            {
              title: 'Maintenance & Mises à Jour OS',
              desc: 'Maintien de la compatibilité continue lors des mises à jour majeures iOS et Android et suivi des crashs.',
              url: '/web-development/maintenance-performance/',
              iconType: 'maintenance',
            },
          ],
    },
    faq: {
      tag: isEn ? 'MOBILE FAQ' : 'QUESTIONS MOBILES',
      h2: isEn ? 'Mobile App Development FAQ' : 'Questions sur le Développement Mobile',
      subtitle: isEn
        ? 'Clear details on cross-platform frameworks, store approvals, and code intellectual property.'
        : 'Réponses sur les technologies de développement, la validation par Apple et la propriété du code.',
      items: isEn
        ? [
            {
              q: 'Should I choose cross-platform React Native or native mobile development?',
              a: 'Cross-platform development with React Native delivers up to 90% shared codebase between iOS and Android, cutting delivery timelines and maintenance costs in half without compromising native 60 FPS performance.',
            },
            {
              q: 'Do you assist with Apple App Store and Google Play store approvals?',
              a: 'We handle 100% of the submission pipeline on Apple App Store Connect and Google Play Console, including privacy declarations, screenshot assets, and compliance with developer guidelines.',
            },
            {
              q: 'Will the mobile app continue working when the user has no internet connection?',
              a: 'Yes. We engineer offline-first architectures with local SQLite databases. Users can view previously loaded content and perform actions that automatically synchronize once back online.',
            },
            {
              q: 'Do I own the mobile app source code and developer accounts?',
              a: 'Yes. 100% of the source code, assets, and build pipelines are transferred to your company. The apps are published directly under your own organization developer accounts.',
            },
          ]
        : [
            {
              q: 'Quelle est la différence entre React Native et Flutter pour mon projet ?',
              a: "React Native permet un partage optimal de code avec les applications web React. Flutter offre des performances graphiques natives très poussées. Nous vous orientons selon votre cas d'usage.",
            },
            {
              q: "Prenez-vous en charge la publication sur l'App Store et Google Play ?",
              a: "Oui, nous gérons l'ensemble du processus de validation technique, de signature des certificats et de déploiement sur les deux stores.",
            },
            {
              q: 'Combien coûte le développement d’une application mobile à Marrakech et au Maroc ?',
              a: 'Un MVP mobile iOS et Android démarre à partir de 20 000 DH HT. Une application métier ou de réservation complète avec API et paiement CMI/Stripe se situe entre 45 000 et 90 000 DH HT selon le périmètre fonctionnel.',
            },
            {
              q: 'Serai-je propriétaire de l’application et des comptes développeurs ?',
              a: 'Absolument. Le code source vous appartient à 100% et les applications sont publiées directement sous les comptes développeur officiels de votre entreprise chez Apple et Google.',
            },
          ],
    },
    pricingAnchor: {
      tag: isEn ? 'TRANSPARENT INVESTMENT' : 'INVESTISSEMENT TRANSPARENT',
      h2: isEn ? 'Predictable Mobile Engineering Packages' : 'Tarifs Clairs & Forfaits Mobiles au Sprint',
      desc: isEn
        ? 'Custom mobile applications delivered with clear fixed-price milestones. Includes both iOS and Android stores with zero monthly license fees.'
        : 'Des forfaits d’ingénierie mobile transparents en DH couvrant simultanément iOS et Android, avec architecture API et publication sur les stores incluses.',
      buttonText: isEn ? 'View Mobile Development Rates' : 'Consulter les Tarifs Mobiles',
    },
    ...(isEn
      ? {}
      : {
          diagnosticSignals: {
            tag: 'CONTEXTE MARRAKCHI & HOMOLOGATION STORES',
            h2: 'Développement Mobile à Marrakech : Secteurs Clés & Publication App Store / Google Play',
            subtitle:
              'Le marché marrakchi combine une double exigence : des applications locales rapides pour les commerces et opérations terrain, et une expérience internationale irréprochable pour le tourisme, l’hôtellerie et l’immobilier.',
            items: [
              {
                title: 'Hôtellerie, Riads, Conciergerie & Tourisme Multilingue',
                desc: 'Applications mobiles FR/EN/AR pour la réservation directe d’expériences, check-in digital, conciergerie in-app et paiement sécurisé international par Stripe ou Apple Pay / Google Pay.',
              },
              {
                title: 'Livraison, E-Commerce Local & Paiement CMI / Cash',
                desc: 'Parcours de commande ultra-fluide avec géolocalisation temps réel, suivi livreur sur carte, notifications push ciblées et intégration native des passerelles CMI Maroc et paiement à la livraison.',
              },
              {
                title: 'Applications Métier B2B, Immobilier & Mode Hors-Ligne',
                desc: 'Outils terrain pour forces de vente, maintenance, logistique et visites immobilières : capture photo compressée, signature électronique et synchronisation SQLite automatique dès le retour du réseau 4G/Wi-Fi.',
              },
              {
                title: 'Checklist Complète Apple App Store & Google Play Console',
                desc: 'Gestion de bout en bout des comptes développeurs, certificats de signature, fiches de confidentialité CNDP/Apple Privacy Labels, tests TestFlight / Closed Testing et validation sans rejet sur les deux stores.',
              },
            ],
          },
          scenarioMatrix: {
            tag: 'BUDGETS TRANSPARENTS EN DIRHAMS (2026)',
            h2: 'Combien Coûte une Application Mobile au Maroc en 2026 ? (Facteurs & Budgets)',
            subtitle:
              'Le budget d’une application mobile dépend du nombre d’écrans, des intégrations API/paiement et du niveau de personnalisation UX. Voici nos fourchettes transparentes en DH HT.',
            columns: ['Niveau de Projet', 'Périmètre Fonctionnel & Technique', 'Délai Moyen', 'Budget Indicatif (HT)'],
            rows: [
              {
                scenario: 'MVP Mobile iOS & Android',
                seoRisk: 'React Native / Flutter, 8-12 écrans, auth, push notifications & publication Stores',
                timeline: '4 à 6 semaines',
                budget: 'Dès 20 000 DH',
              },
              {
                scenario: 'App Métier / Réservation / Tourisme',
                seoRisk: 'UX Figma sur-mesure, API Node/PostgreSQL, multilingue, géolocalisation & back-office',
                timeline: '6 à 10 semaines',
                budget: '45 000 – 90 000 DH',
              },
              {
                scenario: 'App E-Commerce / Livraison Temps Réel',
                seoRisk: 'Paiement CMI/Stripe, suivi GPS livreur, double app client/chauffeur & alertes push',
                timeline: '8 à 12 semaines',
                budget: '65 000 – 130 000 DH',
              },
              {
                scenario: 'Plateforme SaaS Web + Mobile & SLA',
                seoRisk: 'Codebase partagée React/React Native, mode hors-ligne SQLite, CI/CD & astreinte 24/7',
                timeline: '12 à 16 semaines',
                budget: 'Sur devis (130k+ DH)',
              },
            ],
          },
          contextualGuides: {
            tag: 'ÉCOSYSTÈME PRODUIT & TARIFICATION',
            h2: 'Connectez votre Application Mobile à un Socle Web & UX Performant',
            subtitle:
              'Mutualisez votre backend, votre design system et vos coûts d’acquisition entre votre plateforme web et votre application mobile.',
            links: [
              {
                title: 'Développement React Marrakech & Apps Web SaaS',
                desc: 'Partagez vos modèles TypeScript et votre API Fastify/PostgreSQL entre votre plateforme web React et votre app mobile.',
                url: '/web-development/web-applications/',
                anchor: 'Voir le développement React →',
              },
              {
                title: 'Création de Site Web & Ingénierie au Maroc',
                desc: 'Découvrez notre pôle complet d’ingénierie web, architectures sur-mesure et refontes orientées conversion.',
                url: '/web-development/',
                anchor: 'Explorer le pôle Web Dev →',
              },
              {
                title: 'Conception UX/UI Design & Prototypage Figma',
                desc: 'Validez vos parcours tactiles et vos maquettes interactives avant la première ligne de code mobile.',
                url: '/web-development/ux-ui-design/',
                anchor: 'Découvrir le design UX/UI →',
              },
              {
                title: 'Tarifs Développement Web & Mobile au Maroc',
                desc: 'Comparez nos forfaits transparents en DH et EUR pour cadrer sereinement votre MVP ou votre refonte.',
                url: '/pricing/',
                anchor: 'Consulter les tarifs →',
              },
            ],
          },
        }),
    finalCta: {
      h2: isEn ? 'Ready to Build a High-Performance Mobile Product?' : 'Prêt à Créer une Application Mobile Performante ?',
      desc: isEn
        ? 'Schedule a direct mobile engineering consultation or request a detailed written proposal within 24 hours. Direct senior technical dialogue.'
        : 'Échangez directement avec un ingénieur mobile senior ou recevez une proposition détaillée sous 24h. Zéro intermédiaire, des réponses techniques concrètes.',
      primaryButton: isEn ? 'Schedule Mobile Consultation' : 'Planifier un Échange Mobile',
      secondaryButton: isEn ? 'Review Rates & Deliverables' : 'Consulter nos Tarifs',
      guarantees: isEn
        ? ['Native 60 FPS mobile fluidity', 'Unified iOS & Android codebase', '100% store review approval', 'Binding written quote in 24h']
        : ['Fluidité native à 60 FPS', 'Socle unifié iOS & Android', 'Validation garantie sur les stores', 'Devis écrit sous 24 heures'],
    },
  };

  return (
    <DevMotherPageTemplate
      data={data}
      onNavigate={onNavigate}
    />
  );
};
