/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Language } from '../portfolioData';
import { enrichJsonLdWithMedia } from '../routeMedia';
import { RouteType } from '../../router/routeParser';

export function updateJsonLd(route: RouteType, lang: Language) {
  if (typeof document === 'undefined') return;
  if (route === 'blog-article') return;
  let script = document.querySelector('script[type="application/ld+json"]');
  if (!script) {
    script = document.createElement('script');
    script.setAttribute('type', 'application/ld+json');
    document.head.appendChild(script);
  }

  populateRawJsonLd(script, route, lang);

  try {
    const raw = JSON.parse(script.textContent || '{}');
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    const canonicalUrl = canonicalEl?.getAttribute('href') || window.location.href;
    const descEl = document.querySelector('meta[name="description"]');
    const enriched = enrichJsonLdWithMedia(raw, {
      pageKey: route,
      canonicalUrl,
      lang,
      title: document.title || undefined,
      description: descEl?.getAttribute('content') || undefined,
    });
    script.textContent = JSON.stringify(enriched, null, 2);
  } catch {
    // Keep raw JSON-LD if parsing fails
  }
}

function populateRawJsonLd(script: Element, route: RouteType, lang: Language) {
  const isEn = lang === 'en';

  if (route === 'web-development') {
    const canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/web-development/'
      : 'https://www.yassinechouraichi.com/web-development/';
    const data = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: isEn ? 'Senior Web Engineer & Technical SEO Consultant' : 'Développeur Web Full-Stack & Consultant SEO Senior',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi'
          ]
        },
        {
          '@type': 'Service',
          '@id': `${canonical}#service`,
          name: isEn ? 'Web Development Services Morocco' : 'Création de Site Web au Maroc',
          serviceType: 'Web Development & Web Architecture',
          provider: {
            '@id': 'https://www.yassinechouraichi.com/#person'
          },
          description: isEn
            ? 'Full-stack custom web development services in Morocco: corporate showcase websites, e-commerce with payment integrations, and web apps.'
            : 'Services professionnels de création de site web au Maroc : sites vitrines, e-commerce avec paiement CMI et plateformes sur-mesure.',
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'City', name: 'Casablanca' },
            { '@type': 'City', name: 'Marrakech' },
            { '@type': 'City', name: 'Tanger' }
          ]
        },
        {
          '@type': 'WebPage',
          '@id': `${canonical}#webpage`,
          url: canonical,
          name: isEn
            ? 'Web Development Services Morocco | Fast & Custom Sites'
            : 'Création Site Web Maroc : Agence Digital & Tarifs 2026',
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: isEn ? 'en' : 'fr'
        },
        {
          '@type': 'BreadcrumbList',
          '@id': `${canonical}#breadcrumb`,
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: isEn ? 'Home' : 'Accueil',
              item: isEn ? 'https://www.yassinechouraichi.com/en/' : 'https://www.yassinechouraichi.com/'
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: isEn ? 'Web Development Services Morocco' : 'Création de Site Web Maroc',
              item: canonical
            }
          ]
        },
        {
          '@type': 'FAQPage',
          '@id': `${canonical}#faq`,
          mainEntity: isEn
            ? [
                {
                  '@type': 'Question',
                  name: 'What is the average timeline for custom website development in Morocco?',
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'A high-performance corporate showcase site is typically delivered in 2 to 3 weeks. An e-commerce platform with Moroccan CMI card payments requires 3 to 5 weeks.'
                  }
                },
                {
                  '@type': 'Question',
                  name: 'Are developed websites compliant with Moroccan data privacy regulations (CNDP)?',
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'Yes. Every platform strictly adheres to Moroccan Law 09-08 and CNDP guidelines, incorporating auditable consent registries and local data handling standards.'
                  }
                },
                {
                  '@type': 'Question',
                  name: 'Which payment gateways can be integrated for Moroccan e-commerce?',
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'We natively integrate official CMI (Centre Monétique Interbancaire) gateways for Moroccan and international debit/credit cards, CashPlus, Stripe, and PayPal.'
                  }
                },
                {
                  '@type': 'Question',
                  name: 'Why choose bespoke engineering over a standard WordPress or page-builder theme?',
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'Generic WordPress themes suffer from heavy plugin bloat and slow server response times. Bespoke engineering guarantees sub-500ms loads, 95+ PageSpeed scores, zero plugin subscription lock-in, and full source code ownership.'
                  }
                },
                {
                  '@type': 'Question',
                  name: 'Do you work with businesses across all Moroccan cities (Casablanca, Marrakech, Tangier)?',
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'Yes, we collaborate with ambitious businesses and enterprises across Casablanca, Marrakech, Tangier, Rabat, Fez, Agadir, and internationally.'
                  }
                }
              ]
            : [
                {
                  '@type': 'Question',
                  name: "Quel est le délai moyen pour la création d'un site web professionnel au Maroc ?",
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: "Un site vitrine professionnel est généralement conçu et mis en ligne en 2 à 3 semaines. Une boutique e-commerce avec intégration CMI prend entre 3 et 5 semaines."
                  }
                },
                {
                  '@type': 'Question',
                  name: 'Mon site internet sera-t-il 100% conforme à la loi CNDP au Maroc ?',
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'Absolument. Chaque site est conçu en stricte conformité avec la loi 09-08 relative à la protection des données personnelles au Maroc : mentions légales et registre de consentement conforme CNDP.'
                  }
                },
                {
                  '@type': 'Question',
                  name: 'Quelles solutions de paiement en ligne puis-je intégrer au Maroc ?',
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'Nous intégrons les passerelles officielles du CMI (Centre Monétique Interbancaire) pour cartes marocaines et internationales, CashPlus ainsi que Stripe et PayPal.'
                  }
                },
                {
                  '@type': 'Question',
                  name: 'Pourquoi privilégier le développement sur-mesure face à un thème WordPress classique ?',
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'Les thèmes WordPress génériques empilent 30+ extensions qui ralentissent le chargement. Notre stack moderne charge en moins de 500 ms, obtient 95+ sur Google PageSpeed et vous garantit 100% de propriété du code.'
                  }
                },
                {
                  '@type': 'Question',
                  name: 'Intervenez-vous auprès des entreprises partout au Maroc (Casablanca, Marrakech, Tanger) ?',
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: "Oui, nous collaborons avec des PME et professionnels à Casablanca, Marrakech, Tanger, Rabat, Fès et dans tout le Maroc, ainsi qu'à l'international."
                  }
                }
              ]
        }
      ]
    };
    script.textContent = JSON.stringify(data, null, 2);
    return;
  }

  // Web Development Child Silos Schemas
  const WEB_DEV_CHILD_SCHEMAS: Record<string, {
    canonicalFr: string;
    canonicalEn: string;
    nameFr: string;
    nameEn: string;
    serviceType: string;
    descFr: string;
    descEn: string;
    pageTitleFr: string;
    pageTitleEn: string;
    breadcrumbFr: string;
    breadcrumbEn: string;
    faqsFr: { q: string; a: string }[];
    faqsEn: { q: string; a: string }[];
  }> = {
    'web-dev-custom': {
      canonicalFr: 'https://www.yassinechouraichi.com/web-development/custom-development/',
      canonicalEn: 'https://www.yassinechouraichi.com/en/web-development/custom-development/',
      nameFr: 'Développement Web Sur Mesure au Maroc',
      nameEn: 'Bespoke Web Software Development',
      serviceType: 'Custom Web Engineering & Software Architecture',
      descFr: 'Ingénierie web sur mesure au Maroc : architectures performantes, zéro CMS lock-in, code propriétaire et conformité CNDP.',
      descEn: 'Bespoke web software development for scaling startups and enterprises. Clean TypeScript, decoupled APIs, zero vendor lock-in, and full code ownership.',
      pageTitleFr: 'Développement Web Sur Mesure Maroc | Code Propriétaire',
      pageTitleEn: 'Bespoke Web Software Development | Tailored Engineering',
      breadcrumbFr: 'Développement Sur Mesure',
      breadcrumbEn: 'Custom Development',
      faqsFr: [
        {
          q: "Quels sont les avantages d'un développement sur-mesure par rapport à un CMS ?",
          a: "Un site sur-mesure élimine tout code superflu, offre un temps de chargement sous 500 ms, garantit 100% de propriété intellectuelle du code source et ne dépend d'aucun abonnement mensuel propriétaire."
        },
        {
          q: 'Comment assurez-vous la conformité CNDP Loi 09-08 ?',
          a: 'Toutes nos architectures intègrent le chiffrement des données de bout en bout, le consentement granulaire aux traceurs et le stockage sécurisé respectant la réglementation marocaine CNDP.'
        }
      ],
      faqsEn: [
        {
          q: 'What are the benefits of bespoke web software over generic CMS?',
          a: 'Bespoke development removes plugin bloat, guarantees sub-500ms response times, grants 100% intellectual property ownership of your source code, and eliminates recurring SaaS license traps.'
        },
        {
          q: 'How do you guarantee data protection compliance?',
          a: 'We build security by design with end-to-end encryption, decoupled authentication layers, and full GDPR / CNDP regulatory compliance.'
        }
      ]
    },
    'web-dev-ecommerce': {
      canonicalFr: 'https://www.yassinechouraichi.com/web-development/ecommerce/',
      canonicalEn: 'https://www.yassinechouraichi.com/en/web-development/ecommerce/',
      nameFr: 'Création Site E-Commerce au Maroc',
      nameEn: 'Ecommerce Website Development',
      serviceType: 'Ecommerce Engineering & Payment Integration',
      descFr: 'Conception de boutiques e-commerce à forte conversion au Maroc : passerelle CMI, paiement carte bancaire, vitesse sub-seconde et SEO de fiches produits.',
      descEn: 'Custom ecommerce website development engineered for high sales conversion: instant page loads, international payment gateways, and friction-free checkout.',
      pageTitleFr: 'Création Site E-Commerce Maroc | Paiement CMI & Ventes',
      pageTitleEn: 'Ecommerce Website Development | Fast & High Conversion',
      breadcrumbFr: 'E-Commerce',
      breadcrumbEn: 'Ecommerce',
      faqsFr: [
        {
          q: 'Quelles passerelles de paiement marocaines intégrez-vous ?',
          a: 'Nous intégrons le CMI (Centre Monétique Interbancaire) pour cartes bancaires marocaines et internationales, CashPlus, ainsi que les passerelles globales Stripe et PayPal.'
        },
        {
          q: "Comment optimisez-vous le SEO d'une boutique e-commerce ?",
          a: 'Nous concevons une architecture en silos sémantiques, gérons proprement le crawl des facettes de filtres, et injectons les microdonnées Schema.org Product et Offer.'
        }
      ],
      faqsEn: [
        {
          q: 'Which payment gateways do you support for international ecommerce?',
          a: 'We integrate Stripe, PayPal, Apple Pay, Google Pay, and localized gateways including Moroccan CMI with automated currency conversion.'
        },
        {
          q: 'How do you optimize ecommerce product SEO?',
          a: 'Through semantic silo architecture, clean faceted navigation handling with canonical tags, and structured Schema.org Product markup.'
        }
      ]
    },
    'web-dev-web-applications': {
      canonicalFr: 'https://www.yassinechouraichi.com/web-development/web-applications/',
      canonicalEn: 'https://www.yassinechouraichi.com/en/web-development/web-applications/',
      nameFr: 'Développement Application Web React & SaaS',
      nameEn: 'React Web Application Development',
      serviceType: 'Web Application & SaaS Engineering',
      descFr: 'Développement d’applications web React, Next.js et TypeScript au Maroc. Plateformes SaaS, portails clients B2B et interfaces ultra-rapides et sécurisées.',
      descEn: 'React and Next.js web application development: responsive dashboards, SaaS client portals, real-time interfaces, and resilient TypeScript backends.',
      pageTitleFr: 'Application Web React & SaaS Maroc | Ingénierie Full-Stack',
      pageTitleEn: 'React Web Application Development | Modern SaaS Portals',
      breadcrumbFr: 'Applications Web',
      breadcrumbEn: 'Web Applications',
      faqsFr: [
        {
          q: 'Quelle stack technologique utilisez-vous pour les applications web ?',
          a: 'Nous développons avec React, Next.js, TypeScript, Tailwind CSS pour le front-end, et Fastify ou Node.js avec PostgreSQL et Redis pour les backends haute performance.'
        },
        {
          q: 'Pouvez-vous migrer une application legacy vers React ?',
          a: "Oui, nous réalisons des migrations progressives ou complètes avec maintien de l'intégrité des données et continuité de service."
        }
      ],
      faqsEn: [
        {
          q: 'What technology stack do you deploy for SaaS web applications?',
          a: 'We engineer with React, Next.js, TypeScript, Tailwind CSS on the frontend, paired with Fastify/Node.js, PostgreSQL, and Redis caching layers.'
        },
        {
          q: 'Do you provide end-to-end authentication and RBAC?',
          a: 'Yes, all applications feature secure role-based access control (RBAC), JWT/cookie session handling, and encrypted API contracts.'
        }
      ]
    },
    'web-dev-mobile-apps': {
      canonicalFr: 'https://www.yassinechouraichi.com/web-development/mobile-apps/',
      canonicalEn: 'https://www.yassinechouraichi.com/en/web-development/mobile-apps/',
      nameFr: 'Développement Application Mobile iOS & Android',
      nameEn: 'Mobile App Development Services',
      serviceType: 'Mobile Application Development',
      descFr: 'Développement d’applications mobiles iOS et Android au Maroc. Applications React Native et Flutter, design UX mobile et intégration API temps réel.',
      descEn: 'Full-cycle mobile app development services for iOS and Android. Cross-platform React Native and Flutter engineering with seamless backend integrations.',
      pageTitleFr: 'Développement Application Mobile Maroc | iOS & Android',
      pageTitleEn: 'Mobile App Development Services | iOS & Android Apps',
      breadcrumbFr: 'Applications Mobiles',
      breadcrumbEn: 'Mobile Apps',
      faqsFr: [
        {
          q: 'Quelle est la différence entre React Native et Flutter pour mon projet ?',
          a: "React Native permet un partage optimal de code avec les applications web React. Flutter offre des performances graphiques natives très poussées. Nous vous orientons selon votre cas d'usage."
        },
        {
          q: "Prenez-vous en charge la publication sur l'App Store et Google Play ?",
          a: "Oui, nous gérons l'ensemble du processus de validation technique, de signature des certificats et de déploiement sur les deux stores."
        }
      ],
      faqsEn: [
        {
          q: 'Should I choose cross-platform React Native or native mobile development?',
          a: 'Cross-platform development with React Native delivers up to 90% shared codebase between iOS and Android, cutting delivery timelines in half without compromising native responsiveness.'
        },
        {
          q: 'Do you assist with store deployment and review approval?',
          a: 'We handle 100% of the submission pipeline on Apple App Store and Google Play Console, including compliance checks and automated CI/CD builds.'
        }
      ]
    },
    'web-dev-wordpress': {
      canonicalFr: 'https://www.yassinechouraichi.com/web-development/wordpress/',
      canonicalEn: 'https://www.yassinechouraichi.com/en/web-development/wordpress/',
      nameFr: 'Développement WordPress Sur Mesure',
      nameEn: 'Custom WordPress Development',
      serviceType: 'WordPress Engineering & Headless CMS',
      descFr: 'Développement WordPress sur mesure au Maroc : thèmes Gutenberg personnalisés, zéro constructeur lourd, sécurité blindée et PageSpeed 95+ garanti.',
      descEn: 'Custom WordPress development built for high-performance publishing: custom Gutenberg blocks, zero plugin bloat, sub-second TTFB, and rock-solid security.',
      pageTitleFr: 'Développement WordPress Sur Mesure | Thèmes & ACF Maroc',
      pageTitleEn: 'Custom WordPress Development | Headless & Lightweight',
      breadcrumbFr: 'WordPress Sur Mesure',
      breadcrumbEn: 'WordPress Development',
      faqsFr: [
        {
          q: 'Pourquoi éviter les constructeurs de pages comme Elementor ?',
          a: "Les constructeurs visuels injectent des dizaines de scripts et feuilles de style inutiles qui dégradent le score PageSpeed et l'expérience mobile. Nos blocs Gutenberg sur-mesure chargent instantanément."
        },
        {
          q: 'Comment sécurisez-vous un site WordPress ?',
          a: "Nous appliquons des règles de durcissement serveur strictes, désactivons l'exécution XML-RPC non sollicitée, isolons la base de données et configurons un pare-feu applicatif."
        }
      ],
      faqsEn: [
        {
          q: 'Why do you avoid visual page builders like Elementor or Divi?',
          a: 'Visual builders inject massive CSS/JS bloat that severely harms Core Web Vitals. Our bespoke Gutenberg blocks render native lightweight markup with sub-second speeds.'
        },
        {
          q: 'Can WordPress be used as a Headless CMS with React?',
          a: 'Yes, we build headless decoupled architectures where WordPress serves as an intuitive content editor via REST/GraphQL, powering a lightning-fast React frontend.'
        }
      ]
    },
    'web-dev-ux-ui-design': {
      canonicalFr: 'https://www.yassinechouraichi.com/web-development/ux-ui-design/',
      canonicalEn: 'https://www.yassinechouraichi.com/en/web-development/ux-ui-design/',
      nameFr: 'Conception UX UI Design Web',
      nameEn: 'UX UI Design Services',
      serviceType: 'UI/UX Design & Design Systems',
      descFr: 'Design UX/UI stratégique au Maroc : wireframes interactifs, prototypes Figma, design systems scalables et optimisation du taux de conversion (CRO).',
      descEn: 'User-centric UX UI design services: deep user journey research, Figma interactive design systems, responsive wireframes, and measurable conversion lift.',
      pageTitleFr: 'Conception UX UI Design Maroc | Figma & Conversion Web',
      pageTitleEn: 'UX UI Design Services | High-Conversion Product Design',
      breadcrumbFr: 'UX / UI Design',
      breadcrumbEn: 'UX/UI Design',
      faqsFr: [
        {
          q: 'Quel est le livrable de la phase UX/UI Design ?',
          a: 'Vous recevez un fichier Figma complet comprenant le Design System (typographie, couleurs, composants), les maquettes responsives desktop/mobile et les prototypes interactifs.'
        },
        {
          q: "Vos designs respectent-ils les normes d'accessibilité WCAG ?",
          a: "Oui, tous nos designs respectent le standard WCAG 2.2 niveau AA avec des contrastes vérifiés, des zones de toucher adaptées et une navigabilité accessible."
        }
      ],
      faqsEn: [
        {
          q: 'What deliverables are included in your UX/UI design phase?',
          a: 'You receive a complete Figma production file with design tokens, component library, responsive desktop and mobile screen layouts, and interactive user flows.'
        },
        {
          q: 'How do you approach conversion rate optimization (CRO) in design?',
          a: 'We engineer visual hierarchies that eliminate friction points in checkout and inquiry funnels, backed by user testing and competitor benchmarks.'
        }
      ]
    },
    'web-dev-maintenance-performance': {
      canonicalFr: 'https://www.yassinechouraichi.com/web-development/maintenance-performance/',
      canonicalEn: 'https://www.yassinechouraichi.com/en/web-development/maintenance-performance/',
      nameFr: 'Maintenance Site Web & Optimisation Performance',
      nameEn: 'Website Maintenance and Optimization',
      serviceType: 'Web Maintenance & Core Web Vitals Optimization',
      descFr: 'Contrats de maintenance web au Maroc : infogérance, mises à jour critiques, monitoring 24/7, optimisation Core Web Vitals et conformité CNDP continue.',
      descEn: 'Proactive website maintenance and optimization: 24/7 uptime monitoring, security patching, Core Web Vitals speed tuning, and SLA-backed support.',
      pageTitleFr: 'Maintenance Site Web & Performance | Support 24/7 Maroc',
      pageTitleEn: 'Website Maintenance & Optimization | 24/7 SLA Support',
      breadcrumbFr: 'Maintenance & Performance',
      breadcrumbEn: 'Maintenance & Optimization',
      faqsFr: [
        {
          q: 'Que comprend un contrat de maintenance web mensuel ?',
          a: "Il couvre les sauvegardes automatisées quotidiennes, les correctifs de sécurité prioritaires, la surveillance de disponibilité 24/7 et l'optimisation continue des Core Web Vitals."
        },
        {
          q: "Quel est votre délai d'intervention en cas d'incident critique ?",
          a: "Nos contrats SLA garantissent une intervention prioritaire sous 2 heures en cas de coupure de service ou d'anomalie bloquante."
        }
      ],
      faqsEn: [
        {
          q: 'What is included in a monthly website maintenance retainer?',
          a: 'Automated daily cloud backups, proactive vulnerability patching, 24/7 uptime monitoring, database optimization, and continuous Core Web Vitals tuning.'
        },
        {
          q: 'What is your emergency SLA response time?',
          a: 'Our high-priority SLA guarantees engineer intervention within 2 hours for critical incidents.'
        }
      ]
    },
    'web-dev-website-redesign': {
      canonicalFr: 'https://www.yassinechouraichi.com/web-development/website-redesign/',
      canonicalEn: 'https://www.yassinechouraichi.com/en/web-development/website-redesign/',
      nameFr: 'Refonte de Site Web au Maroc (SEO & UX/UI)',
      nameEn: 'SEO Website Redesign Services',
      serviceType: 'Website Redesign & SEO Migration',
      descFr: 'Refonte de site web au Maroc avec migration SEO sécurisée : audit pré-refonte, redirections 301, UX/UI moderne et Core Web Vitals. Devis clair sous 24h.',
      descEn: 'Strategic SEO website redesign services: modern full-stack UI overhaul, 301 redirect architecture, and seamless migration with zero organic traffic loss.',
      pageTitleFr: 'Refonte Site Web SEO Maroc | Modernisation & Trafic Garanti',
      pageTitleEn: 'SEO Website Redesign Services | Zero Ranking Loss Plan',
      breadcrumbFr: 'Refonte de Site Web',
      breadcrumbEn: 'Website Redesign',
      faqsFr: [
        {
          q: 'Comment garantissez-vous zéro perte de trafic SEO lors d’une refonte ?',
          a: "Nous réalisons un crawl exhaustif de l'ancien site, établissons une matrice de redirection 301 sans rupture d'URL, préservons les balises title et H1 historiques et vérifions l'indexation post-lancement."
        },
        {
          q: 'Quand faut-il envisager une refonte technique plutôt qu’un rafraîchissement graphique ?',
          a: "Dès lors que la stack technique est obsolète, que le site est lent sur mobile (LCP > 3s) ou qu'il est impossible d'ajouter de nouvelles fonctionnalités sans instabilité."
        }
      ],
      faqsEn: [
        {
          q: 'How do you protect organic rankings during a complete website redesign?',
          a: 'We crawl 100% of historical URLs, author a 1-to-1 301 redirect matrix, mirror canonical keyword signals, and perform real-time post-launch Search Console audits.'
        },
        {
          q: 'Can we modernize the frontend stack while preserving our existing database?',
          a: 'Yes, we decouple modern frontends and integrate with existing databases and APIs with zero downtime.'
        }
      ]
    },
    'web-dev-pricing': {
      canonicalFr: 'https://www.yassinechouraichi.com/web-development/pricing/',
      canonicalEn: 'https://www.yassinechouraichi.com/en/web-development/pricing/',
      nameFr: 'Tarifs Création de Site Web au Maroc',
      nameEn: 'Web Development Cost Estimate',
      serviceType: 'Engineering Pricing & Cost Estimation',
      descFr: 'Guide transparent des tarifs de création de site web au Maroc en 2026 : site vitrine, e-commerce, application sur-mesure. Devis clair sous 24h.',
      descEn: 'Web development cost estimate & transparent pricing guide: showcase websites, custom web apps, and ecommerce. Transparent written quotes in 24 hours.',
      pageTitleFr: 'Tarif Création Site Web Maroc 2026 | Prix Réels & Devis',
      pageTitleEn: 'Web Development Cost Estimate | Transparent Rates 2026',
      breadcrumbFr: 'Tarifs Création Web',
      breadcrumbEn: 'Development Pricing',
      faqsFr: [
        {
          q: 'Combien coûte la création d’un site web au Maroc en 2026 ?',
          a: 'Un site vitrine professionnel haute performance démarre à partir de 8 000 MAD. Une boutique e-commerce avec CMI se situe entre 15 000 et 35 000 MAD, et une application web sur-mesure fait l’objet d’un devis au forfait.'
        },
        {
          q: 'Y a-t-il des frais récurrents ou des abonnements obligatoires ?',
          a: 'Aucun abonnement logiciel captif. Vous êtes propriétaire à 100% de votre code source et libre d’héberger votre site sur le serveur de votre choix.'
        }
      ],
      faqsEn: [
        {
          q: 'How do you structure web development project pricing?',
          a: 'We operate on clear, fixed-price sprint milestones based on detailed functional specifications. You receive a binding written quote with zero hidden fees.'
        },
        {
          q: 'Do you charge ongoing monthly licensing fees?',
          a: 'No. You own 100% of the proprietary source code upon project completion. We charge zero software licensing fees.'
        }
      ]
    }
  };

  if (route in WEB_DEV_CHILD_SCHEMAS) {
    const config = WEB_DEV_CHILD_SCHEMAS[route];
    const canonical = isEn ? config.canonicalEn : config.canonicalFr;
    const motherHub = isEn ? 'https://www.yassinechouraichi.com/en/web-development/' : 'https://www.yassinechouraichi.com/web-development/';
    const motherHubName = isEn ? 'Web Development Services' : 'Création de Site Web';
    const breadcrumbName = isEn ? config.breadcrumbEn : config.breadcrumbFr;
    const faqs = isEn ? config.faqsEn : config.faqsFr;

    const data = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: isEn ? 'Senior Web Engineer & Technical SEO Consultant' : 'Développeur Web Full-Stack & Consultant SEO Senior',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi'
          ]
        },
        {
          '@type': 'Service',
          '@id': `${canonical}#service`,
          name: isEn ? config.nameEn : config.nameFr,
          serviceType: config.serviceType,
          provider: {
            '@id': 'https://www.yassinechouraichi.com/#person'
          },
          description: isEn ? config.descEn : config.descFr,
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'City', name: 'Casablanca' },
            { '@type': 'City', name: 'Marrakech' },
            { '@type': 'City', name: 'Tanger' },
            { '@type': 'City', name: 'Rabat' }
          ]
        },
        {
          '@type': 'WebPage',
          '@id': `${canonical}#webpage`,
          url: canonical,
          name: isEn ? config.pageTitleEn : config.pageTitleFr,
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: isEn ? 'en' : 'fr'
        },
        {
          '@type': 'BreadcrumbList',
          '@id': `${canonical}#breadcrumb`,
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: isEn ? 'Home' : 'Accueil',
              item: isEn ? 'https://www.yassinechouraichi.com/en/' : 'https://www.yassinechouraichi.com/'
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: motherHubName,
              item: motherHub
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: breadcrumbName,
              item: canonical
            }
          ]
        },
        {
          '@type': 'FAQPage',
          '@id': `${canonical}#faq`,
          mainEntity: faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.a
            }
          }))
        }
      ]
    };
    script.textContent = JSON.stringify(data, null, 2);
    return;
  }

  if (route === 'seo') {
    const canonical = isEn ? 'https://www.yassinechouraichi.com/en/seo/' : 'https://www.yassinechouraichi.com/seo/';
    const data = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: isEn ? 'Senior Technical SEO Consultant' : 'Consultant Senior en Référencement Naturel',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi'
          ]
        },
        {
          '@type': 'Service',
          '@id': `${canonical}#service`,
          name: isEn ? 'International SEO Consulting & Strategy' : 'Conseil et Stratégie SEO au Maroc',
          provider: {
            '@id': 'https://www.yassinechouraichi.com/#person'
          },
          serviceType: 'Search Engine Optimization',
          description: isEn
            ? 'Strategic organic search consulting, deep technical audits, transactional keyword architecture, and Core Web Vitals optimization.'
            : 'Accompagnement SEO stratégique, audits techniques approfondis, architecture de mots-clés transactionnels et optimisation Core Web Vitals.',
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'France' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'United States' }
          ]
        },
        {
          '@type': 'WebPage',
          '@id': `${canonical}#webpage`,
          url: canonical,
          name: isEn
            ? 'International SEO Consulting | Senior Organic Search Strategist | Yassine Chouraichi'
            : 'Consultant SEO au Maroc | Expert Référencement Naturel | Yassine Chouraichi',
          description: isEn
            ? 'Scale your organic search visibility with senior SEO consulting by Yassine Chouraichi. Technical audits, commercial intent clustering, Core Web Vitals, and compound ROI.'
            : 'Développez votre acquisition organique avec un accompagnement SEO stratégique sur mesure par Yassine Chouraichi. Audits techniques, cocons sémantiques et rentabilité pérenne.',
          inLanguage: isEn ? 'en' : 'fr',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi'
          }
        }
      ]
    };
    script.textContent = JSON.stringify(data, null, 2);
    return;
  }

  if (route === 'local-seo') {
    const canonical = isEn ? 'https://www.yassinechouraichi.com/en/seo/local-seo/' : 'https://www.yassinechouraichi.com/seo/referencement-local/';
    const data = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: isEn ? 'Senior Technical SEO Consultant' : 'Consultant Senior en Référencement Naturel',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi'
          ]
        },
        {
          '@type': 'LocalBusiness',
          '@id': `${canonical}#localbusiness`,
          name: 'Yassine Chouraichi - Consultant SEO & Développement Web',
          url: canonical,
          telephone: '+212681345765',
          priceRange: '$$$',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Casablanca',
            addressCountry: 'MA'
          },
          geo: {
            '@type': 'GeoCoordinates',
            latitude: 33.5731,
            longitude: -7.5898
          },
          areaServed: [
            { '@type': 'City', name: 'Casablanca' },
            { '@type': 'City', name: 'Rabat' },
            { '@type': 'City', name: 'Marrakech' },
            { '@type': 'City', name: 'Tanger' },
            { '@type': 'Country', name: 'Morocco' }
          ]
        },
        {
          '@type': 'Service',
          '@id': `${canonical}#service`,
          name: isEn ? 'Local SEO & Google Maps Optimization' : 'SEO Local Maroc & Casablanca : Google Maps et Google Business Profile',
          provider: {
            '@id': 'https://www.yassinechouraichi.com/#person'
          },
          serviceType: 'Local SEO Services',
          description: isEn
            ? 'Drive high-intent local customers to your business. Comprehensive Google Business Profile optimization, citation audits, and prominent map pack rankings.'
            : 'Référencement local au Maroc (Casablanca, Rabat, Marrakech) : optimisation fiche Google Business Profile, Google Maps, avis clients et NAP.',
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'United Kingdom' },
            { '@type': 'Country', name: 'United States' }
          ]
        },
        {
          '@type': 'WebPage',
          '@id': `${canonical}#webpage`,
          url: canonical,
          name: isEn
            ? 'Local SEO Services | Google Map Pack & Maps · Y.CHOURAICHI'
            : 'SEO Local au Maroc | Google Business Profile · Y.CHOURAICHI',
          description: isEn
            ? 'Drive high-intent local customers to your business. Comprehensive Google Business Profile optimization, citation audits, and prominent map pack rankings.'
            : 'Optimisez votre visibilité locale au Maroc sur Google Maps et dans les recherches de proximité. Attirez des clients dans votre zone de chalandise.',
          inLanguage: isEn ? 'en' : 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi'
          }
        }
      ]
    };
    script.textContent = JSON.stringify(data, null, 2);
    return;
  }

  if (route === 'technical-seo') {
    const canonical = isEn ? 'https://www.yassinechouraichi.com/en/seo/technical-seo/' : 'https://www.yassinechouraichi.com/seo/referencement-technique/';
    const data = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: isEn ? 'Senior Technical SEO Consultant & Software Engineer' : 'Consultant Senior SEO Technique & Développeur Web',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi'
          ]
        },
        {
          '@type': 'Service',
          '@id': `${canonical}#service`,
          name: isEn ? 'Technical SEO Consulting & Engineering' : 'Prestations de SEO Technique & Vitesse Web',
          provider: {
            '@id': 'https://www.yassinechouraichi.com/#person'
          },
          serviceType: 'Technical Search Engine Optimization',
          description: isEn
            ? 'Resolve complex technical bottlenecks preventing indexation. Advanced crawl budget audits, JavaScript rendering optimization, and Core Web Vitals fixes.'
            : 'Éliminez les blocages techniques qui freinent Googlebot. Optimisation du crawl budget, de l’indexabilité, des Core Web Vitals et du rendu JavaScript.',
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'France' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'United Kingdom' },
            { '@type': 'Country', name: 'United States' }
          ]
        },
        {
          '@type': 'WebPage',
          '@id': `${canonical}#webpage`,
          url: canonical,
          name: isEn
            ? 'Technical SEO Consultant | Crawl & Speed · Y.CHOURAICHI'
            : 'SEO Technique & Performance Web | Audit · Y.CHOURAICHI',
          description: isEn
            ? 'Resolve complex technical bottlenecks preventing indexation. Advanced crawl budget audits, JavaScript rendering optimization, and Core Web Vitals fixes.'
            : 'Éliminez les blocages techniques qui freinent Googlebot. Optimisation du crawl budget, de l’indexabilité, des Core Web Vitals et du rendu JavaScript.',
          inLanguage: isEn ? 'en' : 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi'
          }
        }
      ]
    };
    script.textContent = JSON.stringify(data, null, 2);
    return;
  }

  if (route === 'seo-audit') {
    const canonical = isEn ? 'https://www.yassinechouraichi.com/en/seo/seo-audit/' : 'https://www.yassinechouraichi.com/seo/audit-seo/';
    const data = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: isEn ? 'Senior Technical SEO Consultant & Forensic Auditor' : 'Consultant Senior SEO & Auditeur Technique',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi'
          ]
        },
        {
          '@type': 'Service',
          '@id': `${canonical}#service`,
          name: isEn ? 'Comprehensive SEO Audit & Architecture Diagnostic' : 'Audit SEO Approfondi & Diagnostic Stratégique',
          provider: {
            '@id': 'https://www.yassinechouraichi.com/#person'
          },
          serviceType: 'Forensic SEO Audit',
          description: isEn
            ? 'Exhaustive 360-degree SEO audit covering crawlability, indexation architecture, topical intent modeling, Core Web Vitals, and commercial opportunities.'
            : 'Audit SEO complet à 360° : crawl, indexabilité, cocons sémantiques, vitesse de chargement et feuille de route corrective priorisée.',
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'France' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'United Kingdom' },
            { '@type': 'Country', name: 'United States' }
          ]
        },
        {
          '@type': 'WebPage',
          '@id': `${canonical}#webpage`,
          url: canonical,
          name: isEn
            ? 'Comprehensive SEO Audit | In-Depth Diagnostic · Y.CHOURAICHI'
            : 'Audit SEO au Maroc | Diagnostic & Plan · Y.CHOURAICHI',
          description: isEn
            ? 'Uncover hidden ranking barriers and revenue opportunities with an exhaustive SEO audit. Technical, semantic, and competitor analysis with a clear roadmap.'
            : 'Audit SEO approfondi de votre site web par Yassine Chouraichi. Diagnostic technique, sémantique et concurrentiel avec feuille de route opérationnelle.',
          inLanguage: isEn ? 'en' : 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi'
          }
        }
      ]
    };
    script.textContent = JSON.stringify(data, null, 2);
    return;
  }

  if (route === 'ecommerce-seo') {
    const canonical = isEn ? 'https://www.yassinechouraichi.com/en/seo/ecommerce-seo/' : 'https://www.yassinechouraichi.com/seo/seo-ecommerce/';
    const data = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: isEn ? 'Senior E-Commerce SEO Consultant & Software Engineer' : 'Consultant Senior SEO E-Commerce & Ingénieur Web',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi'
          ]
        },
        {
          '@type': 'Service',
          '@id': `${canonical}#service`,
          name: isEn ? 'E-Commerce SEO Services & Category Architecture' : 'Prestations de SEO E-Commerce & Architecture de Catalogue',
          provider: {
            '@id': 'https://www.yassinechouraichi.com/#person'
          },
          serviceType: 'E-commerce Search Engine Optimization',
          description: isEn
            ? 'Transform organic search traffic into recurring revenue. Strategic category architecture, clean faceted navigation handling, and high-impact product page SEO.'
            : 'Générez plus de ventes en ligne grâce à un référencement e-commerce optimisé. Gestion du crawl des filtres, balisage Schema et positionnement des catégories.',
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'France' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'United Kingdom' },
            { '@type': 'Country', name: 'United States' }
          ]
        },
        {
          '@type': 'WebPage',
          '@id': `${canonical}#webpage`,
          url: canonical,
          name: isEn
            ? 'Ecommerce SEO Services | Scale Online Revenue · Y.CHOURAICHI'
            : 'SEO E-commerce au Maroc | Visibilité Boutique · Y.CHOURAICHI',
          description: isEn
            ? 'Turn search queries into steady online orders. Strategic category architecture, clean faceted navigation handling, and high-impact product page SEO.'
            : 'Générez plus de ventes en ligne grâce à un référencement e-commerce optimisé. Gestion du crawl des filtres, balisage Schema et positionnement des catégories.',
          inLanguage: isEn ? 'en' : 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi'
          }
        }
      ]
    };
    script.textContent = JSON.stringify(data, null, 2);
    return;
  }

  if (route === 'international-seo') {
    const canonical = isEn ? 'https://www.yassinechouraichi.com/en/seo/international-seo/' : 'https://www.yassinechouraichi.com/seo/seo-international/';
    const data = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: isEn ? 'Senior International SEO Consultant & Architect' : 'Consultant Senior SEO International & Architecte Web',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi'
          ]
        },
        {
          '@type': 'Service',
          '@id': `${canonical}#service`,
          name: isEn ? 'Multilingual SEO Strategy & International Expansion' : 'Prestations de SEO International & Stratégie Multilingue',
          provider: {
            '@id': 'https://www.yassinechouraichi.com/#person'
          },
          serviceType: 'International Search Engine Optimization',
          description: isEn
            ? 'Expand seamlessly into foreign markets. Flawless reciprocal hreflang architecture, localized search intent alignment, and international domain strategy.'
            : 'Développez votre audience sur les marchés étrangers. Déploiement rigoureux des balises hreflang, architecture multi-pays et ciblage sémantique localisé.',
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'France' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'United Kingdom' },
            { '@type': 'Country', name: 'United States' }
          ]
        },
        {
          '@type': 'WebPage',
          '@id': `${canonical}#webpage`,
          url: canonical,
          name: isEn
            ? 'Multilingual SEO Strategy | Global Growth · Y.CHOURAICHI'
            : 'SEO International & Multilingue | Hreflang · Y.CHOURAICHI',
          description: isEn
            ? 'Expand seamlessly into foreign markets. Flawless reciprocal hreflang architecture, localized search intent alignment, and international domain strategy.'
            : 'Développez votre audience sur les marchés étrangers. Déploiement rigoureux des balises hreflang, architecture multi-pays et ciblage sémantique localisé.',
          inLanguage: isEn ? 'en' : 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi'
          }
        }
      ]
    };
    script.textContent = JSON.stringify(data, null, 2);
    return;
  }

  if (route === 'keyword-research-content') {
    const canonical = isEn ? 'https://www.yassinechouraichi.com/en/seo/keyword-research-content/' : 'https://www.yassinechouraichi.com/seo/recherche-mots-cles-contenu/';
    const data = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: isEn ? 'Senior SEO Consultant & Web Software Engineer' : 'Consultant Senior SEO & Ingénieur Web',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi'
          ]
        },
        {
          '@type': 'Service',
          '@id': `${canonical}#service`,
          name: isEn ? 'Search Intent Keyword Research & Topical Clusters' : 'Recherche de Mots-Clés SEO & Cocons Sémantiques',
          provider: {
            '@id': 'https://www.yassinechouraichi.com/#person'
          },
          serviceType: 'Search Intent Keyword Research',
          description: isEn
            ? 'Target high-intent search queries that drive commercial conversions. Exhaustive keyword mapping, buyer intent clustering, and topical authority silos.'
            : 'Ciblez les requêtes à fort potentiel de conversion. Cartographie sémantique complète, analyse de l’intention d’achat et cocons sémantiques interconnectés.',
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'France' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'United Kingdom' },
            { '@type': 'Country', name: 'United States' }
          ]
        },
        {
          '@type': 'WebPage',
          '@id': `${canonical}#webpage`,
          url: canonical,
          name: isEn
            ? 'Search Intent Keyword Research | Topic Maps · Y.CHOURAICHI'
            : 'Recherche de Mots-Clés & Contenu SEO · Y.CHOURAICHI',
          description: isEn
            ? 'Target the exact search queries that drive commercial conversions. Exhaustive keyword mapping, buyer intent clustering, and topical authority silos.'
            : 'Ciblez les requêtes à fort potentiel de conversion. Cartographie sémantique complète, analyse de l’intention d’achat et cocons sémantiques interconnectés.',
          inLanguage: isEn ? 'en' : 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi'
          }
        }
      ]
    };
    script.textContent = JSON.stringify(data, null, 2);
    return;
  }

  if (route === 'geo-ai-search') {
    const canonical = isEn ? 'https://www.yassinechouraichi.com/en/seo/geo-ai-search/' : 'https://www.yassinechouraichi.com/seo/geo-recherche-ia/';
    const data = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: isEn ? 'Senior SEO Consultant & AI Search Engineer' : 'Consultant Senior SEO & Ingénieur Moteurs IA',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi'
          ]
        },
        {
          '@type': 'Service',
          '@id': `${canonical}#service`,
          name: isEn ? 'Generative Engine Optimization (GEO) & AI Search' : 'GEO & Référencement Moteurs IA (AEO)',
          provider: {
            '@id': 'https://www.yassinechouraichi.com/#person'
          },
          serviceType: 'Generative Engine Optimization',
          description: isEn
            ? 'Position your brand prominently within generative AI search engines. Authoritative entity management and direct answer formatting for ChatGPT, Perplexity, and Gemini.'
            : 'Positionnez votre marque dans les réponses des moteurs d’intelligence artificielle : ChatGPT, Perplexity et Google AI Overviews.',
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'France' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'United Kingdom' },
            { '@type': 'Country', name: 'United States' }
          ]
        },
        {
          '@type': 'WebPage',
          '@id': `${canonical}#webpage`,
          url: canonical,
          name: isEn
            ? 'Generative Engine Optimization | AI Search · Y.CHOURAICHI'
            : 'GEO & AEO | Référencement Moteurs IA & Search · Y.CHOURAICHI',
          description: isEn
            ? 'Position your brand prominently within AI search engines. Authoritative entity management, direct answer formatting for ChatGPT, Perplexity, and Gemini.'
            : 'Positionnez votre marque dans les réponses des moteurs d intelligence artificielle : ChatGPT, Perplexity et Google AI Overviews. Visibilité d avenir.',
          inLanguage: isEn ? 'en' : 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi'
          }
        }
      ]
    };
    script.textContent = JSON.stringify(data, null, 2);
    return;
  }

  if (route === 'seo-maroc') {
    const canonical = isEn ? 'https://www.yassinechouraichi.com/en/seo/seo-morocco/' : 'https://www.yassinechouraichi.com/seo/seo-maroc/';
    const data = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: isEn ? 'Senior SEO Specialist & Web Developer' : 'Consultant Senior SEO & Développeur Web',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi'
          ]
        },
        {
          '@type': 'Service',
          '@id': `${canonical}#service`,
          name: isEn ? 'SEO Services in Morocco' : 'Référencement Naturel au Maroc (SEO PME & B2B)',
          provider: {
            '@id': 'https://www.yassinechouraichi.com/#person'
          },
          serviceType: 'Search Engine Optimization',
          description: isEn
            ? 'Dedicated SEO and organic growth services for Moroccan businesses and international companies targeting Morocco. Sustainable Google rankings and qualified traffic.'
            : 'Référencement naturel dédié aux entreprises et PME au Maroc. Développez une présence pérenne sur Google face aux concurrents de votre secteur d activité.',
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'City', name: 'Casablanca' },
            { '@type': 'City', name: 'Rabat' },
            { '@type': 'City', name: 'Marrakech' },
            { '@type': 'City', name: 'Tangier' }
          ]
        },
        {
          '@type': 'WebPage',
          '@id': `${canonical}#webpage`,
          url: canonical,
          name: isEn
            ? 'SEO Services in Morocco | Organic Growth · Y.CHOURAICHI'
            : 'Référencement Naturel au Maroc | PME & B2B · Y.CHOURAICHI',
          description: isEn
            ? 'Dedicated SEO and organic growth services for Moroccan businesses and international companies targeting Morocco. Sustainable Google rankings and qualified traffic.'
            : 'Référencement naturel dédié aux entreprises et PME au Maroc. Développez une présence pérenne sur Google face aux concurrents de votre secteur d activité.',
          inLanguage: isEn ? 'en' : 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi'
          }
        }
      ]
    };
    script.textContent = JSON.stringify(data, null, 2);
    return;
  }

  if (route === 'consulting-pricing') {
    const canonical = isEn ? 'https://www.yassinechouraichi.com/en/seo/consulting-pricing/' : 'https://www.yassinechouraichi.com/seo/tarifs-consultant-seo/';
    const data = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: isEn ? 'Senior SEO Specialist & Web Developer' : 'Consultant Senior SEO & Développeur Web',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi'
          ]
        },
        {
          '@type': 'Service',
          '@id': `${canonical}#service`,
          name: isEn ? 'SEO Consulting Pricing & Retainers' : 'Tarifs SEO & Forfaits de Conseil au Maroc',
          provider: {
            '@id': 'https://www.yassinechouraichi.com/#person'
          },
          serviceType: 'SEO Consulting and Strategy',
          description: isEn
            ? 'Transparent SEO consulting pricing, monthly retainers, and technical roadmaps tailored for businesses in Morocco and internationally. High ROI search engineering.'
            : 'Tarification claire et sans frais cachés pour votre accompagnement SEO au Maroc. Forfaits mensuels, audits stratégiques et calcul prédictif de retour sur investissement.',
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: isEn ? 'USD' : 'MAD',
            lowPrice: isEn ? '150' : '1500',
            highPrice: isEn ? '950' : '9500',
            offerCount: '4'
          },
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'France' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'United Kingdom' },
            { '@type': 'Country', name: 'United States' }
          ]
        },
        {
          '@type': 'WebPage',
          '@id': `${canonical}#webpage`,
          url: canonical,
          name: isEn
            ? 'SEO Consulting Pricing & Monthly Retainers · Y.CHOURAICHI'
            : 'Tarifs SEO Maroc | Forfaits & Conseil Stratégique · Y.CHOURAICHI',
          description: isEn
            ? 'Discover transparent SEO consulting fees and monthly retainers in Morocco. Predictable investment with documented ROI for SMEs and international brands.'
            : 'Combien coûte le SEO au Maroc ? Diagnostic dès 1 500 DH, accompagnement mensuel dès 4 500 DH, sans engagement. Forfaits et facteurs de prix détaillés.',
          inLanguage: isEn ? 'en' : 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi'
          }
        }
      ]
    };
    script.textContent = JSON.stringify(data, null, 2);
    return;
  }

  if (route === 'pricing') {
    const canonical = isEn ? 'https://www.yassinechouraichi.com/en/pricing/' : 'https://www.yassinechouraichi.com/pricing/';
    const data = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Product',
          '@id': `${canonical}#pricing`,
          image: 'https://www.yassinechouraichi.com/Yassine_chouraichi_website.webp',
          name: isEn ? 'SEO & Web Development Services Pricing' : 'Tarifs des Services SEO & Développement Web',
          description: isEn
            ? 'Transparent SEO and web development pricing starting from 1,500 DH. Tailored monthly retainers and technical audits.'
            : 'Tarification transparente des prestations SEO dès 1 500 DH. Forfaits mensuels et audits techniques.',
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: isEn ? 'USD' : 'MAD',
            lowPrice: isEn ? '150' : '1500',
            highPrice: isEn ? '2500' : '24000',
            offerCount: '6'
          }
        }
      ]
    };
    script.textContent = JSON.stringify(data, null, 2);
    return;
  }

  // Default Homepage Schema
  const canonicalUrl = isEn ? 'https://www.yassinechouraichi.com/en/' : 'https://www.yassinechouraichi.com/';
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': 'https://www.yassinechouraichi.com/#person',
        name: 'Yassine CHOURAICHI',
        jobTitle: isEn ? 'SEO Specialist & Web Developer' : 'Consultant SEO & Développeur Web',
        description: isEn
          ? 'Independent SEO consultant and web developer helping businesses improve search visibility and attract qualified clients.'
          : "Consultant SEO et développeur web. J'accompagne les entreprises au Maroc et à l'international pour développer leur visibilité organique sur Google.",
        url: 'https://www.yassinechouraichi.com/',
        knowsAbout: [
          'Search Engine Optimization (SEO)',
          'Technical SEO',
          'Web Development',
          'E-commerce SEO',
          'Local SEO',
          'Core Web Vitals',
          'Information Architecture'
        ]
      },
      {
        '@type': 'WebSite',
        '@id': 'https://www.yassinechouraichi.com/#website',
        name: 'Yassine Chouraichi Portfolio',
        url: 'https://www.yassinechouraichi.com/',
        inLanguage: ['fr', 'en']
      },
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: isEn
          ? 'SEO Consultant | Yassine Chouraichi'
          : 'Consultant SEO au Maroc | Yassine Chouraichi',
        description: isEn
          ? 'Work with Yassine Chouraichi to improve search visibility, attract qualified organic traffic and build a stronger online presence.'
          : 'Yassine Chouraichi, consultant SEO au Maroc. Améliorez votre visibilité sur Google, attirez des visiteurs qualifiés et développez votre activité.',
        isPartOf: {
          '@id': 'https://www.yassinechouraichi.com/#website'
        },
        about: {
          '@id': 'https://www.yassinechouraichi.com/#person'
        },
        inLanguage: isEn ? 'en' : 'fr'
      }
    ]
  };
  script.textContent = JSON.stringify(data, null, 2);
}
