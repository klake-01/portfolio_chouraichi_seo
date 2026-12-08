/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import type { Plugin } from 'vite';
import { enrichJsonLdWithMedia, getRouteMediaLocalized } from '../src/data/routeMedia.ts';

interface PageSeoMeta {
  lang: 'fr' | 'en';
  title: string;
  description: string;
  canonical: string;
  ogLocale: string;
  h1: string;
  heroDesc: string;
  alternateFr?: string;
  alternateEn?: string;
  noindex?: boolean;
  jsonLd: Record<string, unknown>;
}

// 768 px variants of the desktop hero images (scripts/optimize-hero-images.cjs): the preload must
// announce the same candidates as the <img srcset>, or the browser downloads both files.
const HERO_IMAGE_SIZES = '(min-width: 1280px) 560px, (min-width: 641px) 45vw, 100vw';
const HERO_IMAGE_VARIANTS: Record<string, { variant: string; width: number }> = (() => {
  try {
    return JSON.parse(fs.readFileSync(path.join(process.cwd(), 'scripts', 'hero-image-variants.json'), 'utf8'));
  } catch {
    return {};
  }
})();

const HERO_PRELOAD_MAP: Record<string, { desktop: string; mobile: string }> = {
  'home-fr': {
    desktop: '/silver-laptop-showing-search-console-dashboard.webp',
    mobile: '/silver-laptop-showing-search-console-dashboard-m.webp',
  },
  'home-en': {
    desktop: '/silver-laptop-showing-search-console-dashboard.webp',
    mobile: '/silver-laptop-showing-search-console-dashboard-m.webp',
  },
  'seo-fr': {
    desktop: '/pages_componente/page-of-seo/seo-performance-dashboard.webp',
    mobile: '/pages_componente/page-of-seo/seo-performance-dashboard-m.webp',
  },
  'seo-en': {
    desktop: '/pages_componente/page-of-seo/seo-performance-dashboard.webp',
    mobile: '/pages_componente/page-of-seo/seo-performance-dashboard-m.webp',
  },
  'local-seo-fr': {
    desktop: '/pages_componente/page-of-local-seo/local-seo-maps-dashboard.webp',
    mobile: '/pages_componente/page-of-local-seo/local-seo-maps-dashboard-m.webp',
  },
  'local-seo-en': {
    desktop: '/pages_componente/page-of-local-seo/local-seo-maps-dashboard.webp',
    mobile: '/pages_componente/page-of-local-seo/local-seo-maps-dashboard-m.webp',
  },
  'technical-seo-fr': {
    desktop: '/pages_componente/page-of-technical-seo/technical-seo-performance-audit.webp',
    mobile: '/pages_componente/page-of-technical-seo/technical-seo-performance-audit-m.webp',
  },
  'technical-seo-en': {
    desktop: '/pages_componente/page-of-technical-seo/technical-seo-performance-audit.webp',
    mobile: '/pages_componente/page-of-technical-seo/technical-seo-performance-audit-m.webp',
  },
  'seo-audit-fr': {
    desktop: '/pages_componente/page-of-seo-audit/seo-audit-diagnostic-dashboard.webp',
    mobile: '/pages_componente/page-of-seo-audit/seo-audit-diagnostic-dashboard-m.webp',
  },
  'seo-audit-en': {
    desktop: '/pages_componente/page-of-seo-audit/seo-audit-diagnostic-dashboard.webp',
    mobile: '/pages_componente/page-of-seo-audit/seo-audit-diagnostic-dashboard-m.webp',
  },
  'ecommerce-seo-fr': {
    desktop: '/pages_componente/ecommerce-seo/ecommerce-seo-dashboard.webp',
    mobile: '/pages_componente/ecommerce-seo/ecommerce-seo-dashboard-m.webp',
  },
  'ecommerce-seo-en': {
    desktop: '/pages_componente/ecommerce-seo/ecommerce-seo-dashboard.webp',
    mobile: '/pages_componente/ecommerce-seo/ecommerce-seo-dashboard-m.webp',
  },
  'international-seo-fr': {
    desktop: '/pages_componente/international-seo/international-seo-dashboard.webp',
    mobile: '/pages_componente/international-seo/international-seo-dashboard-m.webp',
  },
  'international-seo-en': {
    desktop: '/pages_componente/international-seo/international-seo-dashboard.webp',
    mobile: '/pages_componente/international-seo/international-seo-dashboard-m.webp',
  },
  'keyword-research-fr': {
    desktop: '/pages_componente/keyword-research/keyword-research-dashboard.webp',
    mobile: '/pages_componente/keyword-research/keyword-research-dashboard-m.webp',
  },
  'keyword-research-en': {
    desktop: '/pages_componente/keyword-research/keyword-research-dashboard.webp',
    mobile: '/pages_componente/keyword-research/keyword-research-dashboard-m.webp',
  },
  'geo-ai-fr': {
    desktop: '/pages_componente/geo-ai-search/geo-ai-dashboard.webp',
    mobile: '/pages_componente/geo-ai-search/geo-ai-dashboard-m.webp',
  },
  'geo-ai-en': {
    desktop: '/pages_componente/geo-ai-search/geo-ai-dashboard.webp',
    mobile: '/pages_componente/geo-ai-search/geo-ai-dashboard-m.webp',
  },
  'seo-maroc-fr': {
    desktop: '/pages_componente/seo-maroc/seo-morocco-storefront-performance.webp',
    mobile: '/pages_componente/seo-maroc/seo-morocco-storefront-performance-m.webp',
  },
  'seo-maroc-en': {
    desktop: '/pages_componente/seo-maroc/seo-morocco-storefront-performance.webp',
    mobile: '/pages_componente/seo-maroc/seo-morocco-storefront-performance-m.webp',
  },
  'consulting-pricing-fr': {
    desktop: '/pages_componente/consulting-pricing/consulting-pricing-dashboard.webp',
    mobile: '/pages_componente/consulting-pricing/consulting-pricing-dashboard-m.webp',
  },
  'consulting-pricing-en': {
    desktop: '/pages_componente/consulting-pricing/consulting-pricing-dashboard.webp',
    mobile: '/pages_componente/consulting-pricing/consulting-pricing-dashboard-m.webp',
  },
};

const PAGES_META: Record<string, PageSeoMeta> = {
  'home-fr': {
    lang: 'fr',
    title: 'Consultant SEO Maroc : Expert Référencement & Dev Web',
    description:
      'Yassine Chouraichi, consultant SEO au Maroc et ingénieur web : audits techniques, SEO local, e-commerce, GEO/IA et création de sites rapides. Devis 24h.',
    canonical: 'https://www.yassinechouraichi.com/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/',
    alternateEn: 'https://www.yassinechouraichi.com/en/',
    h1: 'Consultant SEO au Maroc : Visibilité Google Stratégique & Acquisition Client',
    heroDesc:
      'Je suis Yassine CHOURAICHI, consultant SEO au Maroc et ingénieur web. J’accompagne les PME, e-commerçants et entreprises B2B à Casablanca, Rabat et Marrakech pour dominer Google, le GEO/IA et convertir durablement.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Consultant SEO & Ingénieur Web au Maroc',
          description:
            "Consultant SEO indépendant et développeur web au Maroc. J'accompagne les entreprises au Maroc et à l'international pour développer leur visibilité organique sur Google et les moteurs IA.",
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
          knowsAbout: [
            'Search Engine Optimization (SEO)',
            'Technical SEO',
            'Generative Engine Optimization (GEO)',
            'Web Development',
            'E-commerce SEO',
            'Local SEO',
            'Core Web Vitals',
            'Information Architecture',
          ],
        },
        {
          '@type': 'WebSite',
          '@id': 'https://www.yassinechouraichi.com/#website',
          name: 'Yassine Chouraichi Portfolio',
          url: 'https://www.yassinechouraichi.com/',
          inLanguage: ['fr', 'en'],
        },
        {
          '@type': 'ProfessionalService',
          '@id': 'https://www.yassinechouraichi.com/#service',
          name: 'Yassine CHOURAICHI — Consultant SEO & Ingénieur Web Maroc',
          url: 'https://www.yassinechouraichi.com/',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          areaServed: [
            { '@type': 'City', name: 'Marrakech' },
            { '@type': 'City', name: 'Casablanca' },
            { '@type': 'City', name: 'Rabat' },
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'France' },
          ],
          priceRange: '1500 MAD - 45000 MAD',
          description:
            'Yassine Chouraichi, consultant SEO au Maroc et ingénieur web : audits techniques, SEO local, e-commerce, GEO/IA et création de sites rapides.',
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/#webpage',
          url: 'https://www.yassinechouraichi.com/',
          name: 'Consultant SEO Maroc : Expert Référencement & Dev Web',
          description:
            'Yassine Chouraichi, consultant SEO au Maroc et ingénieur web : audits techniques, SEO local, e-commerce, GEO/IA et création de sites rapides. Devis 24h.',
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          about: { '@id': 'https://www.yassinechouraichi.com/#person' },
          inLanguage: 'fr-MA',
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.yassinechouraichi.com/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Pourquoi travailler avec un consultant SEO indépendant plutôt qu’une agence ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Collaborer avec un consultant indépendant vous garantit un interlocuteur direct, expérimenté et personnellement investi dans votre réussite. Vous échangez toujours avec la personne qui conçoit la stratégie et réalise les optimisations, sans surcoûts superflus.',
              },
            },
            {
              '@type': 'Question',
              name: 'Combien de temps faut il pour observer des progrès en SEO ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Des améliorations techniques et de vitesse de chargement se mesurent dès les premières semaines après déploiement. Pour la progression des positions sur des mots-clés concurrentiels, il faut généralement compter entre 3 et 6 mois de travail régulier.',
              },
            },
            {
              '@type': 'Question',
              name: 'Que comprend un accompagnement SEO ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Un accompagnement type comprend l’audit technique approfondi, l’étude de mots-clés, l’optimisation des pages stratégiques, la mise en place des données structurées, l’amélioration de la vitesse d’affichage et un suivi régulier Search Console.',
              },
            },
            {
              '@type': 'Question',
              name: 'Quel est le prix d’une prestation SEO au Maroc ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Le tarif varie selon l’état initial de votre site, la complexité technique, le niveau de concurrence et l’étendue de la mission (audit ponctuel ou accompagnement mensuel). Un devis clair et détaillé est remis sans engagement.',
              },
            },
          ],
        },
      ],
    },
  },
  'home-en': {
    lang: 'en',
    title: 'SEO Consultant & Search Growth Strategist | Y.CHOURAICHI',
    description:
      'Work with Yassine Chouraichi to improve search visibility, attract qualified organic traffic and build a stronger online presence.',
    canonical: 'https://www.yassinechouraichi.com/en/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/',
    alternateEn: 'https://www.yassinechouraichi.com/en/',
    h1: 'SEO Consultant & Search Growth Strategist : Attracting High-Value Organic Demand',
    heroDesc:
      'I am Yassine Chouraichi, an SEO specialist and web developer. I help businesses improve their presence in search, attract the right audience and turn organic visibility into meaningful business opportunities.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'SEO Specialist & Web Developer',
          description:
            'Independent SEO consultant and web developer helping businesses improve search visibility and attract qualified clients.',
          url: 'https://www.yassinechouraichi.com/',
          knowsAbout: [
            'Search Engine Optimization (SEO)',
            'Technical SEO',
            'Web Development',
            'E-commerce SEO',
            'Local SEO',
            'Core Web Vitals',
            'Information Architecture',
          ],
        },
        {
          '@type': 'WebSite',
          '@id': 'https://www.yassinechouraichi.com/#website',
          name: 'Yassine Chouraichi Portfolio',
          url: 'https://www.yassinechouraichi.com/',
          inLanguage: ['fr', 'en'],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/en/#webpage',
          url: 'https://www.yassinechouraichi.com/en/',
          name: 'SEO Consultant & Search Growth Strategist | Y.CHOURAICHI',
          description:
            'Work with Yassine Chouraichi to improve search visibility, attract qualified organic traffic and build a stronger online presence.',
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          about: { '@id': 'https://www.yassinechouraichi.com/#person' },
          inLanguage: 'en',
        },
      ],
    },
  },
  'web-development-fr': {
    lang: 'fr',
    title: 'Création Site Web Maroc 2026 : Sur-Mesure, SEO & Tarifs DH',
    description:
      'Création de site web au Maroc (vitrine, e-commerce, React/SaaS) : vitesse Core Web Vitals, SEO & GEO intégrés dès le code, conformité CNDP et tarifs en DH.',
    canonical: 'https://www.yassinechouraichi.com/web-development/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/web-development/',
    alternateEn: 'https://www.yassinechouraichi.com/en/web-development/',
    h1: 'Création de Site Web au Maroc : Ingénierie Sur-Mesure, Performance & SEO Natif',
    heroDesc:
      'Création de site web au Maroc (vitrine, e-commerce CMI/COD, application React/SaaS) : vitesse Core Web Vitals sur 4G, SEO & GEO intégrés dès le code, conformité CNDP et tarifs transparents en DH.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/web-development/#service',
          name: 'Création de Site Web au Maroc : Sur-Mesure, E-Commerce & SaaS',
          serviceType: 'Web Development & SEO-First Architecture',
          provider: {
            '@type': 'Person',
            name: 'Yassine CHOURAICHI',
            url: 'https://www.yassinechouraichi.com/',
          },
          areaServed: [
            { '@type': 'City', name: 'Casablanca' },
            { '@type': 'City', name: 'Rabat' },
            { '@type': 'City', name: 'Marrakech' },
            { '@type': 'Country', name: 'Morocco' },
          ],
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: 'MAD',
            lowPrice: '3900',
            highPrice: '45000',
            offerCount: '4',
          },
          description:
            'Création de site web au Maroc (vitrine, e-commerce, React/SaaS) : vitesse Core Web Vitals, SEO & GEO intégrés dès le code, conformité CNDP et tarifs en DH.',
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/web-development/#webpage',
          url: 'https://www.yassinechouraichi.com/web-development/',
          name: 'Création Site Web Maroc 2026 : Sur-Mesure, SEO & Tarifs DH',
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'fr-MA',
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/web-development/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Accueil',
              item: 'https://www.yassinechouraichi.com/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Création de Site Web Maroc',
              item: 'https://www.yassinechouraichi.com/web-development/',
            },
          ],
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.yassinechouraichi.com/web-development/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: "Quel est le délai moyen pour la création d'un site web professionnel au Maroc ?",
              acceptedAnswer: {
                '@type': 'Answer',
                text: "Un site vitrine professionnel est généralement conçu et mis en ligne en 2 à 3 semaines. Une boutique e-commerce avec intégration CMI prend entre 3 et 5 semaines.",
              },
            },
            {
              '@type': 'Question',
              name: "Mon site internet sera-t-il 100% conforme à la loi CNDP au Maroc ?",
              acceptedAnswer: {
                '@type': 'Answer',
                text: "Absolument. Chaque site est conçu en stricte conformité avec la loi 09-08 relative à la protection des données personnelles au Maroc : mentions légales et registre de consentement conforme CNDP.",
              },
            },
            {
              '@type': 'Question',
              name: "Quelles solutions de paiement en ligne puis-je intégrer au Maroc ?",
              acceptedAnswer: {
                '@type': 'Answer',
                text: "Nous intégrons les passerelles officielles du CMI (Centre Monétique Interbancaire) pour cartes marocaines et internationales, CashPlus ainsi que Stripe et PayPal.",
              },
            },
            {
              '@type': 'Question',
              name: "Pourquoi privilégier le développement sur-mesure face à un thème WordPress classique ?",
              acceptedAnswer: {
                '@type': 'Answer',
                text: "Les thèmes WordPress génériques empilent 30+ extensions qui ralentissent le chargement. Notre stack moderne charge en moins de 500 ms, obtient 95+ sur Google PageSpeed et vous garantit 100% de propriété du code.",
              },
            },
            {
              '@type': 'Question',
              name: "Intervenez-vous auprès des entreprises partout au Maroc (Casablanca, Marrakech, Tanger) ?",
              acceptedAnswer: {
                '@type': 'Answer',
                text: "Oui, nous collaborons avec des PME et professionnels à Casablanca, Marrakech, Tanger, Rabat, Fès et dans tout le Maroc, ainsi qu'à l'international.",
              },
            },
          ],
        },
      ],
    },
  },
  'web-development-en': {
    lang: 'en',
    title: 'Custom Web Development Services | Fast & Scalable Sites',
    description:
      'Engineering high-performance custom websites, web applications and digital platforms for international enterprises. Sub-second speed and native SEO.',
    canonical: 'https://www.yassinechouraichi.com/en/web-development/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/web-development/',
    alternateEn: 'https://www.yassinechouraichi.com/en/web-development/',
    h1: 'Custom Web Development in Morocco : High-Performance Web Architecture',
    heroDesc:
      'Engineering high-performance corporate websites, e-commerce platforms, and custom web applications with sub-second speeds and native SEO visibility.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/#service',
          name: 'Web Development Services Morocco',
          serviceType: 'Web Development & Web Engineering',
          provider: {
            '@type': 'Person',
            name: 'Yassine CHOURAICHI',
            url: 'https://www.yassinechouraichi.com/',
          },
          areaServed: {
            '@type': 'Country',
            name: 'Morocco',
          },
          description:
            'Full-stack custom web development services in Morocco: corporate showcase websites, e-commerce with payment integrations, and web apps.',
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/#webpage',
          url: 'https://www.yassinechouraichi.com/en/web-development/',
          name: 'Web Development Services Morocco | Fast & Custom Sites',
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'en',
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: 'https://www.yassinechouraichi.com/en/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Web Development Morocco',
              item: 'https://www.yassinechouraichi.com/en/web-development/',
            },
          ],
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'What is the average timeline for custom web development in Morocco?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Standard corporate showcase websites are deployed in 2 to 3 weeks. Full-featured e-commerce stores with Moroccan CMI payment gateways take 3 to 5 weeks.',
              },
            },
            {
              '@type': 'Question',
              name: 'Will my website be 100% compliant with Moroccan CNDP regulations?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Yes. Every website includes mandatory CNDP legal declarations (Law 09-08), secure user consent banners, and compliant data storage.',
              },
            },
            {
              '@type': 'Question',
              name: 'Which online payment gateways can be integrated in Morocco?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'We integrate CMI for local Moroccan bank cards, CashPlus for local checkout, and Stripe or PayPal for international transactions.',
              },
            },
            {
              '@type': 'Question',
              name: 'Why choose custom web engineering over a pre-made WordPress template?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Pre-made templates bundle 30+ plugins causing performance lag and security issues. Our custom React and Next.js builds achieve 95+ PageSpeed scores.',
              },
            },
            {
              '@type': 'Question',
              name: 'Do you support clients across Morocco in Casablanca, Marrakech, and Tangier?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Yes. We actively partner with companies in Casablanca, Rabat, Marrakech, Tangier, and throughout Morocco and internationally.',
              },
            },
          ],
        },
      ],
    },
  },

  'web-dev-custom-fr': {
    lang: 'fr',
    title: "Développement Web Sur Mesure Maroc | Code Propriétaire",
    description: "Ingénierie web sur mesure au Maroc : architectures performantes, zéro CMS lock-in, code propriétaire et conformité CNDP. Consultez nos experts.",
    canonical: "https://www.yassinechouraichi.com/web-development/custom-development/",
    ogLocale: 'fr_FR',
    alternateFr: "https://www.yassinechouraichi.com/web-development/custom-development/",
    alternateEn: "https://www.yassinechouraichi.com/en/web-development/custom-development/",
    h1: "Ingénierie & développement web sur mesure pour entreprises ambitieuses au Maroc",
    heroDesc: "Ingénierie web sur mesure au Maroc : architectures performantes, zéro CMS lock-in, code propriétaire et conformité CNDP. Consultez nos experts.",
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/web-development/custom-development/#service',
          name: "développement web sur mesure",
          serviceType: 'Web Development & Architecture',
          provider: {
            '@type': 'Person',
            name: 'Yassine CHOURAICHI',
            url: 'https://www.yassinechouraichi.com/',
          },
          areaServed: {
            '@type': 'Country',
            name: 'Morocco',
          },
          description: "Ingénierie web sur mesure au Maroc : architectures performantes, zéro CMS lock-in, code propriétaire et conformité CNDP. Consultez nos experts.",
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/web-development/custom-development/#webpage',
          url: 'https://www.yassinechouraichi.com/web-development/custom-development/',
          name: "Développement Web Sur Mesure Maroc | Code Propriétaire",
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'fr',
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/web-development/custom-development/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Accueil',
              item: 'https://www.yassinechouraichi.com/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Création de Site Web Maroc',
              item: 'https://www.yassinechouraichi.com/web-development/',
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: "Custom Development",
              item: 'https://www.yassinechouraichi.com/web-development/custom-development/',
            },
          ],
        },
      ],
    },
  },
  'web-dev-custom-en': {
    lang: 'en',
    title: "Bespoke Web Software Development | Tailored Engineering",
    description: "Bespoke web software development for scaling startups and enterprises. Clean TypeScript, decoupled APIs, zero vendor lock-in, and full code ownership.",
    canonical: "https://www.yassinechouraichi.com/en/web-development/custom-development/",
    ogLocale: 'en_US',
    alternateFr: "https://www.yassinechouraichi.com/web-development/custom-development/",
    alternateEn: "https://www.yassinechouraichi.com/en/web-development/custom-development/",
    h1: "Bespoke web software development for mission-critical enterprise platforms",
    heroDesc: "Bespoke web software development for scaling startups and enterprises. Clean TypeScript, decoupled APIs, zero vendor lock-in, and full code ownership.",
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/custom-development/#service',
          name: "bespoke web software development",
          serviceType: 'Web Development & Architecture',
          provider: {
            '@type': 'Person',
            name: 'Yassine CHOURAICHI',
            url: 'https://www.yassinechouraichi.com/',
          },
          areaServed: {
            '@type': 'Country',
            name: 'Global',
          },
          description: "Bespoke web software development for scaling startups and enterprises. Clean TypeScript, decoupled APIs, zero vendor lock-in, and full code ownership.",
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/custom-development/#webpage',
          url: 'https://www.yassinechouraichi.com/en/web-development/custom-development/',
          name: "Bespoke Web Software Development | Tailored Engineering",
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'en',
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/custom-development/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: 'https://www.yassinechouraichi.com/en/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Web Development Services',
              item: 'https://www.yassinechouraichi.com/en/web-development/',
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: "Custom Development",
              item: 'https://www.yassinechouraichi.com/en/web-development/custom-development/',
            },
          ],
        },
      ],
    },
  },
  'web-dev-ecommerce-fr': {
    lang: 'fr',
    title: "Création Site E-Commerce Maroc 2026 : CMI, COD & Tarifs DH",
    description: "Création de site e-commerce au Maroc (WooCommerce, Shopify, sur-mesure) : paiement CMI & COD, vitesse mobile 4G, SEO fiches produits et tarifs en DH.",
    canonical: "https://www.yassinechouraichi.com/web-development/ecommerce/",
    ogLocale: 'fr_FR',
    alternateFr: "https://www.yassinechouraichi.com/web-development/ecommerce/",
    alternateEn: "https://www.yassinechouraichi.com/en/web-development/ecommerce/",
    h1: "Création de Site E-Commerce au Maroc : Boutiques Rapides, Paiement CMI & SEO Natif",
    heroDesc: "Création de site e-commerce au Maroc (WooCommerce, Shopify ou React sur-mesure) : paiement CMI 3D Secure & COD, tunnel 1 étape mobile 4G, SEO fiches produits et tarifs transparents en DH.",
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/web-development/ecommerce/#service',
          name: "Création Site E-Commerce Maroc : CMI, COD & Boutiques Sur-Mesure",
          serviceType: 'E-Commerce Website Development & CMI Integration',
          provider: {
            '@type': 'Person',
            name: 'Yassine CHOURAICHI',
            url: 'https://www.yassinechouraichi.com/',
          },
          areaServed: [
            { '@type': 'City', name: 'Casablanca' },
            { '@type': 'City', name: 'Rabat' },
            { '@type': 'City', name: 'Marrakech' },
            { '@type': 'Country', name: 'Morocco' },
          ],
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: 'MAD',
            lowPrice: '9500',
            highPrice: '45000',
            offerCount: '4',
          },
          description: "Création de site e-commerce au Maroc (WooCommerce, Shopify, sur-mesure) : paiement CMI & COD, vitesse mobile 4G, SEO fiches produits et tarifs en DH.",
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/web-development/ecommerce/#webpage',
          url: 'https://www.yassinechouraichi.com/web-development/ecommerce/',
          name: "Création Site E-Commerce Maroc 2026 : CMI, COD & Tarifs DH",
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'fr-MA',
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/web-development/ecommerce/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Accueil',
              item: 'https://www.yassinechouraichi.com/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Création de Site Web Maroc',
              item: 'https://www.yassinechouraichi.com/web-development/',
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: "Création Site E-Commerce Maroc",
              item: 'https://www.yassinechouraichi.com/web-development/ecommerce/',
            },
          ],
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.yassinechouraichi.com/web-development/ecommerce/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Quelles passerelles de paiement marocaines intégrez-vous ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Nous intégrons le CMI (Centre Monétique Interbancaire) 3D Secure pour cartes bancaires marocaines et internationales, le paiement à la livraison (COD), CashPlus ainsi que Stripe et PayPal pour l’export.',
              },
            },
            {
              '@type': 'Question',
              name: "Comment optimisez-vous le SEO d'une boutique e-commerce ?",
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Nous concevons une architecture en silos catégories, maîtrisons le crawl des facettes de filtres et déployons les données structurées Schema.org Product, Offer et avis clients.',
              },
            },
            {
              '@type': 'Question',
              name: 'Combien coûte la création d’un site e-commerce au Maroc en 2026 ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Une boutique e-commerce professionnelle WooCommerce ou Shopify avec COD/CMI démarre entre 9 500 et 15 000 DH HT. Une boutique avancée multi-devises ou sur-mesure React/Headless se situe entre 16 000 et 35 000+ DH HT.',
              },
            },
            {
              '@type': 'Question',
              name: 'Le site peut-il être connecté à notre logiciel de gestion ou ERP ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Oui. Nous développons des connecteurs API sur-mesure pour synchroniser automatiquement stocks, commandes, transporteurs marocains et factures avec votre ERP existant.',
              },
            },
          ],
        },
      ],
    },
  },
  'web-dev-ecommerce-en': {
    lang: 'en',
    title: "Ecommerce Website Development | Fast & High Conversion",
    description: "Custom ecommerce website development engineered for high sales conversion: instant page loads, international payment gateways, and friction-free checkout.",
    canonical: "https://www.yassinechouraichi.com/en/web-development/ecommerce/",
    ogLocale: 'en_US',
    alternateFr: "https://www.yassinechouraichi.com/web-development/ecommerce/",
    alternateEn: "https://www.yassinechouraichi.com/en/web-development/ecommerce/",
    h1: "Drive scalable online revenue with bespoke ecommerce website development",
    heroDesc: "Custom ecommerce website development engineered for high sales conversion: instant page loads, international payment gateways, and friction-free checkout.",
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/ecommerce/#service',
          name: "ecommerce website development",
          serviceType: 'Web Development & Architecture',
          provider: {
            '@type': 'Person',
            name: 'Yassine CHOURAICHI',
            url: 'https://www.yassinechouraichi.com/',
          },
          areaServed: {
            '@type': 'Country',
            name: 'Global',
          },
          description: "Custom ecommerce website development engineered for high sales conversion: instant page loads, international payment gateways, and friction-free checkout.",
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/ecommerce/#webpage',
          url: 'https://www.yassinechouraichi.com/en/web-development/ecommerce/',
          name: "Ecommerce Website Development | Fast & High Conversion",
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'en',
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/ecommerce/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: 'https://www.yassinechouraichi.com/en/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Web Development Services',
              item: 'https://www.yassinechouraichi.com/en/web-development/',
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: "Ecommerce",
              item: 'https://www.yassinechouraichi.com/en/web-development/ecommerce/',
            },
          ],
        },
      ],
    },
  },
  'web-dev-web-applications-fr': {
    lang: 'fr',
    title: "Développement React Marrakech & Maroc : Apps Web & SaaS",
    description: "Ingénieur React, Next.js et TypeScript à Marrakech et au Maroc : applications web SaaS, portails clients B2B, APIs sécurisées et hébergement souverain.",
    canonical: "https://www.yassinechouraichi.com/web-development/web-applications/",
    ogLocale: 'fr_FR',
    alternateFr: "https://www.yassinechouraichi.com/web-development/web-applications/",
    alternateEn: "https://www.yassinechouraichi.com/en/web-development/web-applications/",
    h1: "Développement React à Marrakech & au Maroc : Applications Web & SaaS de Production",
    heroDesc: "Ingénieur React, Next.js et TypeScript à Marrakech et au Maroc : applications web SaaS, portails clients B2B, APIs Node.js/PostgreSQL sécurisées et hébergement souverain conforme CNDP.",
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/web-development/web-applications/#service',
          name: "Développement React Marrakech & Applications Web SaaS",
          serviceType: 'Web Application & React Engineering',
          provider: {
            '@type': 'Person',
            name: 'Yassine CHOURAICHI',
            url: 'https://www.yassinechouraichi.com/',
          },
          areaServed: [
            { '@type': 'City', name: 'Marrakech' },
            { '@type': 'City', name: 'Casablanca' },
            { '@type': 'Country', name: 'Morocco' },
          ],
          description: "Ingénieur React, Next.js et TypeScript à Marrakech et au Maroc : applications web SaaS, portails clients B2B, APIs sécurisées et hébergement souverain.",
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/web-development/web-applications/#webpage',
          url: 'https://www.yassinechouraichi.com/web-development/web-applications/',
          name: "Développement React Marrakech & Maroc : Apps Web & SaaS",
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'fr-MA',
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/web-development/web-applications/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Accueil',
              item: 'https://www.yassinechouraichi.com/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Création de Site Web Maroc',
              item: 'https://www.yassinechouraichi.com/web-development/',
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: "Développement React Marrakech",
              item: 'https://www.yassinechouraichi.com/web-development/web-applications/',
            },
          ],
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.yassinechouraichi.com/web-development/web-applications/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Quelle stack technologique utilisez-vous pour les applications web ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Nous développons avec React, Next.js, TypeScript et Tailwind CSS pour le front-end, associés à Fastify / Node.js, PostgreSQL et Redis pour les backends haute performance.',
              },
            },
            {
              '@type': 'Question',
              name: 'Pouvez-vous migrer une application legacy vers React ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Oui, nous réalisons des migrations progressives ou complètes vers React et TypeScript avec maintien de l’intégrité des données et continuité de service.',
              },
            },
            {
              '@type': 'Question',
              name: 'Pouvons-nous héberger l’application sur nos propres serveurs d’entreprise ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Absolument. Nos architectures sont 100 % conteneurisées avec Docker, permettant un hébergement souverain au Maroc ou sur vos propres serveurs dédiés en conformité avec la Loi 09-08 (CNDP) et le RGPD.',
              },
            },
            {
              '@type': 'Question',
              name: 'Proposez-vous un contrat de maintenance avec engagement de niveau de service (SLA) ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Oui, nous proposons des contrats SLA incluant surveillance 24/7, sauvegardes quotidiennes automatisées, mises à jour de sécurité et intervention prioritaire.',
              },
            },
          ],
        },
      ],
    },
  },
  'web-dev-web-applications-en': {
    lang: 'en',
    title: "React Web Application Development | Modern SaaS Portals",
    description: "React and Next.js web application development: responsive dashboards, SaaS client portals, real-time interfaces, and resilient TypeScript backends.",
    canonical: "https://www.yassinechouraichi.com/en/web-development/web-applications/",
    ogLocale: 'en_US',
    alternateFr: "https://www.yassinechouraichi.com/web-development/web-applications/",
    alternateEn: "https://www.yassinechouraichi.com/en/web-development/web-applications/",
    h1: "Engineering high-performance React web application development for modern SaaS",
    heroDesc: "React and Next.js web application development: responsive dashboards, SaaS client portals, real-time interfaces, and resilient TypeScript backends.",
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/web-applications/#service',
          name: "React web application development",
          serviceType: 'Web Development & Architecture',
          provider: {
            '@type': 'Person',
            name: 'Yassine CHOURAICHI',
            url: 'https://www.yassinechouraichi.com/',
          },
          areaServed: {
            '@type': 'Country',
            name: 'Global',
          },
          description: "React and Next.js web application development: responsive dashboards, SaaS client portals, real-time interfaces, and resilient TypeScript backends.",
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/web-applications/#webpage',
          url: 'https://www.yassinechouraichi.com/en/web-development/web-applications/',
          name: "React Web Application Development | Modern SaaS Portals",
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'en',
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/web-applications/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: 'https://www.yassinechouraichi.com/en/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Web Development Services',
              item: 'https://www.yassinechouraichi.com/en/web-development/',
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: "Web Applications",
              item: 'https://www.yassinechouraichi.com/en/web-development/web-applications/',
            },
          ],
        },
      ],
    },
  },
  'web-dev-mobile-apps-fr': {
    lang: 'fr',
    title: "Développement Mobile Marrakech & Maroc : Apps iOS & Android",
    description: "Développement d’application mobile à Marrakech et au Maroc (iOS, Android, React Native, Flutter) : architecture API, UX mobile, publication Stores et devis.",
    canonical: "https://www.yassinechouraichi.com/web-development/mobile-apps/",
    ogLocale: 'fr_FR',
    alternateFr: "https://www.yassinechouraichi.com/web-development/mobile-apps/",
    alternateEn: "https://www.yassinechouraichi.com/en/web-development/mobile-apps/",
    h1: "Développement Mobile à Marrakech & au Maroc : Applications iOS, Android & React Native",
    heroDesc: "Développement d’application mobile à Marrakech et au Maroc (iOS, Android, React Native, Flutter) : architecture API, paiement CMI/Stripe, mode hors-ligne et publication App Store & Google Play.",
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/web-development/mobile-apps/#service',
          name: "Développement Mobile Marrakech & Applications iOS / Android",
          serviceType: 'Mobile App Development (iOS, Android, React Native, Flutter)',
          provider: {
            '@type': 'Person',
            name: 'Yassine CHOURAICHI',
            url: 'https://www.yassinechouraichi.com/',
          },
          areaServed: [
            { '@type': 'City', name: 'Marrakech' },
            { '@type': 'City', name: 'Casablanca' },
            { '@type': 'Country', name: 'Morocco' },
          ],
          description: "Développement d’application mobile à Marrakech et au Maroc (iOS, Android, React Native, Flutter) : architecture API, UX mobile, publication Stores et devis.",
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/web-development/mobile-apps/#webpage',
          url: 'https://www.yassinechouraichi.com/web-development/mobile-apps/',
          name: "Développement Mobile Marrakech & Maroc : Apps iOS & Android",
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'fr-MA',
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/web-development/mobile-apps/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Accueil',
              item: 'https://www.yassinechouraichi.com/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Création de Site Web Maroc',
              item: 'https://www.yassinechouraichi.com/web-development/',
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: "Développement Mobile Marrakech",
              item: 'https://www.yassinechouraichi.com/web-development/mobile-apps/',
            },
          ],
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.yassinechouraichi.com/web-development/mobile-apps/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Quelle est la différence entre React Native et Flutter pour mon projet ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'React Native permet un partage optimal de code avec les applications web React et TypeScript. Flutter offre un rendu graphique unifié très poussé. Nous vous orientons selon votre budget, votre stack existante et vos besoins matériel.',
              },
            },
            {
              '@type': 'Question',
              name: "Prenez-vous en charge la publication sur l'App Store et Google Play ?",
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Oui, nous gérons l’intégralité du processus de validation technique, la signature des certificats, les fiches de confidentialité et le déploiement sur Apple App Store Connect et Google Play Console.',
              },
            },
            {
              '@type': 'Question',
              name: 'Combien coûte le développement d’une application mobile à Marrakech et au Maroc ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Un MVP mobile iOS et Android démarre à partir de 20 000 DH HT. Une application métier ou de réservation complète avec API et paiement CMI/Stripe se situe entre 45 000 et 90 000 DH HT selon le périmètre fonctionnel.',
              },
            },
            {
              '@type': 'Question',
              name: 'Serai-je propriétaire de l’application et des comptes développeurs ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Absolument. Le code source vous appartient à 100 % et les applications sont publiées directement sous les comptes développeur officiels de votre entreprise chez Apple et Google.',
              },
            },
          ],
        },
      ],
    },
  },
  'web-dev-mobile-apps-en': {
    lang: 'en',
    title: "Mobile App Development Services | iOS & Android Apps",
    description: "End-to-end mobile app development services (React Native & Flutter). Native feel, offline-first sync, robust backend integrations, and App Store readiness.",
    canonical: "https://www.yassinechouraichi.com/en/web-development/mobile-apps/",
    ogLocale: 'en_US',
    alternateFr: "https://www.yassinechouraichi.com/web-development/mobile-apps/",
    alternateEn: "https://www.yassinechouraichi.com/en/web-development/mobile-apps/",
    h1: "Scalable cross-platform mobile app development services for iOS and Android",
    heroDesc: "End-to-end mobile app development services (React Native & Flutter). Native feel, offline-first sync, robust backend integrations, and App Store readiness.",
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/mobile-apps/#service',
          name: "mobile app development services",
          serviceType: 'Web Development & Architecture',
          provider: {
            '@type': 'Person',
            name: 'Yassine CHOURAICHI',
            url: 'https://www.yassinechouraichi.com/',
          },
          areaServed: {
            '@type': 'Country',
            name: 'Global',
          },
          description: "End-to-end mobile app development services (React Native & Flutter). Native feel, offline-first sync, robust backend integrations, and App Store readiness.",
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/mobile-apps/#webpage',
          url: 'https://www.yassinechouraichi.com/en/web-development/mobile-apps/',
          name: "Mobile App Development Services | iOS & Android Apps",
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'en',
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/mobile-apps/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: 'https://www.yassinechouraichi.com/en/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Web Development Services',
              item: 'https://www.yassinechouraichi.com/en/web-development/',
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: "Mobile Apps",
              item: 'https://www.yassinechouraichi.com/en/web-development/mobile-apps/',
            },
          ],
        },
      ],
    },
  },
  'web-dev-wordpress-fr': {
    lang: 'fr',
    title: "Développeur WordPress Maroc : Sur-Mesure, Vitesse & Tarifs",
    description: "Développeur WordPress indépendant au Maroc : thèmes Gutenberg & ACF sur-mesure, zéro plugin lourd, WooCommerce CMI, PageSpeed 95+ et tarifs clairs en DH.",
    canonical: "https://www.yassinechouraichi.com/web-development/wordpress/",
    ogLocale: 'fr_FR',
    alternateFr: "https://www.yassinechouraichi.com/web-development/wordpress/",
    alternateEn: "https://www.yassinechouraichi.com/en/web-development/wordpress/",
    h1: "Développeur WordPress au Maroc : Sites Sur-Mesure, Ultra-Rapides & Sécurisés",
    heroDesc: "Développeur WordPress indépendant au Maroc : thèmes Gutenberg & ACF codés sur-mesure, zéro constructeur lourd (sans Elementor), WooCommerce CMI, sécurité blindée et tarifs transparents en DH.",
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/web-development/wordpress/#service',
          name: "Développeur WordPress Maroc : Thèmes Sur-Mesure & WooCommerce",
          serviceType: 'Custom WordPress & WooCommerce Development',
          provider: {
            '@type': 'Person',
            name: 'Yassine CHOURAICHI',
            url: 'https://www.yassinechouraichi.com/',
          },
          areaServed: [
            { '@type': 'City', name: 'Casablanca' },
            { '@type': 'City', name: 'Rabat' },
            { '@type': 'City', name: 'Marrakech' },
            { '@type': 'Country', name: 'Morocco' },
          ],
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: 'MAD',
            lowPrice: '3500',
            highPrice: '22000',
            offerCount: '4',
          },
          description: "Développeur WordPress indépendant au Maroc : thèmes Gutenberg & ACF sur-mesure, zéro plugin lourd, WooCommerce CMI, PageSpeed 95+ et tarifs clairs en DH.",
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/web-development/wordpress/#webpage',
          url: 'https://www.yassinechouraichi.com/web-development/wordpress/',
          name: "Développeur WordPress Maroc : Sur-Mesure, Vitesse & Tarifs",
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'fr-MA',
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/web-development/wordpress/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Accueil',
              item: 'https://www.yassinechouraichi.com/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Création de Site Web Maroc',
              item: 'https://www.yassinechouraichi.com/web-development/',
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: "Développeur WordPress Maroc",
              item: 'https://www.yassinechouraichi.com/web-development/wordpress/',
            },
          ],
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.yassinechouraichi.com/web-development/wordpress/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Pourquoi éviter les constructeurs de pages comme Elementor ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Les constructeurs visuels injectent des dizaines de scripts et feuilles de style inutiles qui dégradent le score PageSpeed et l’expérience mobile 4G. Nos blocs Gutenberg sur-mesure chargent instantanément.',
              },
            },
            {
              '@type': 'Question',
              name: 'Comment sécurisez-vous un site WordPress en production ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Nous appliquons un durcissement serveur strict : désactivation de XML-RPC, isolation de la base de données, authentification 2FA, limitation à moins de 5 extensions vérifiées et sauvegardes chiffrées.',
              },
            },
            {
              '@type': 'Question',
              name: 'Combien coûte un développeur WordPress sur-mesure au Maroc ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Un site vitrine WordPress sur-mesure Gutenberg/ACF démarre dès 4 500 DH HT. Une boutique WooCommerce complète avec paiement CMI/COD se situe entre 9 500 et 22 000 DH HT selon le catalogue.',
              },
            },
            {
              '@type': 'Question',
              name: 'Peut-on utiliser WordPress en mode Headless avec React ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Oui. Nous concevons des architectures découplées où WordPress sert de CMS éditorial via API REST ou GraphQL, alimentant un front-end React / Next.js ultra-rapide.',
              },
            },
          ],
        },
      ],
    },
  },
  'web-dev-wordpress-en': {
    lang: 'en',
    title: "Custom WordPress Development | Headless & Lightweight",
    description: "Custom WordPress development with zero bloated builders: bespoke Gutenberg blocks, ACF architecture, headless APIs, strong security, and top PageSpeed.",
    canonical: "https://www.yassinechouraichi.com/en/web-development/wordpress/",
    ogLocale: 'en_US',
    alternateFr: "https://www.yassinechouraichi.com/web-development/wordpress/",
    alternateEn: "https://www.yassinechouraichi.com/en/web-development/wordpress/",
    h1: "Custom WordPress development engineered for speed, security and enterprise scale",
    heroDesc: "Custom WordPress development with zero bloated builders: bespoke Gutenberg blocks, ACF architecture, headless APIs, strong security, and top PageSpeed.",
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/wordpress/#service',
          name: "custom WordPress development",
          serviceType: 'Web Development & Architecture',
          provider: {
            '@type': 'Person',
            name: 'Yassine CHOURAICHI',
            url: 'https://www.yassinechouraichi.com/',
          },
          areaServed: {
            '@type': 'Country',
            name: 'Global',
          },
          description: "Custom WordPress development with zero bloated builders: bespoke Gutenberg blocks, ACF architecture, headless APIs, strong security, and top PageSpeed.",
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/wordpress/#webpage',
          url: 'https://www.yassinechouraichi.com/en/web-development/wordpress/',
          name: "Custom WordPress Development | Headless & Lightweight",
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'en',
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/wordpress/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: 'https://www.yassinechouraichi.com/en/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Web Development Services',
              item: 'https://www.yassinechouraichi.com/en/web-development/',
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: "WordPress",
              item: 'https://www.yassinechouraichi.com/en/web-development/wordpress/',
            },
          ],
        },
      ],
    },
  },
  'web-dev-ux-ui-design-fr': {
    lang: 'fr',
    title: "Conception UX UI Design Maroc | Figma & Conversion Web",
    description: "Design UX/UI stratégique au Maroc : wireframes interactifs, prototypes Figma, design systems scalables et optimisation du taux de conversion (CRO).",
    canonical: "https://www.yassinechouraichi.com/web-development/ux-ui-design/",
    ogLocale: 'fr_FR',
    alternateFr: "https://www.yassinechouraichi.com/web-development/ux-ui-design/",
    alternateEn: "https://www.yassinechouraichi.com/en/web-development/ux-ui-design/",
    h1: "Conception UX UI design stratégique & interfaces à forte conversion au Maroc",
    heroDesc: "Design UX/UI stratégique au Maroc : wireframes interactifs, prototypes Figma, design systems scalables et optimisation du taux de conversion (CRO).",
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/web-development/ux-ui-design/#service',
          name: "conception UX UI design",
          serviceType: 'Web Development & Architecture',
          provider: {
            '@type': 'Person',
            name: 'Yassine CHOURAICHI',
            url: 'https://www.yassinechouraichi.com/',
          },
          areaServed: {
            '@type': 'Country',
            name: 'Morocco',
          },
          description: "Design UX/UI stratégique au Maroc : wireframes interactifs, prototypes Figma, design systems scalables et optimisation du taux de conversion (CRO).",
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/web-development/ux-ui-design/#webpage',
          url: 'https://www.yassinechouraichi.com/web-development/ux-ui-design/',
          name: "Conception UX UI Design Maroc | Figma & Conversion Web",
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'fr',
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/web-development/ux-ui-design/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Accueil',
              item: 'https://www.yassinechouraichi.com/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Création de Site Web Maroc',
              item: 'https://www.yassinechouraichi.com/web-development/',
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: "UX/UI Design",
              item: 'https://www.yassinechouraichi.com/web-development/ux-ui-design/',
            },
          ],
        },
      ],
    },
  },
  'web-dev-ux-ui-design-en': {
    lang: 'en',
    title: "UX UI Design Services | High-Conversion Product Design",
    description: "User-centric UX UI design services: deep user journey research, Figma interactive design systems, responsive wireframes, and measurable conversion lift.",
    canonical: "https://www.yassinechouraichi.com/en/web-development/ux-ui-design/",
    ogLocale: 'en_US',
    alternateFr: "https://www.yassinechouraichi.com/web-development/ux-ui-design/",
    alternateEn: "https://www.yassinechouraichi.com/en/web-development/ux-ui-design/",
    h1: "Transform complex user journeys with strategic UX UI design services",
    heroDesc: "User-centric UX UI design services: deep user journey research, Figma interactive design systems, responsive wireframes, and measurable conversion lift.",
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/ux-ui-design/#service',
          name: "UX UI design services",
          serviceType: 'Web Development & Architecture',
          provider: {
            '@type': 'Person',
            name: 'Yassine CHOURAICHI',
            url: 'https://www.yassinechouraichi.com/',
          },
          areaServed: {
            '@type': 'Country',
            name: 'Global',
          },
          description: "User-centric UX UI design services: deep user journey research, Figma interactive design systems, responsive wireframes, and measurable conversion lift.",
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/ux-ui-design/#webpage',
          url: 'https://www.yassinechouraichi.com/en/web-development/ux-ui-design/',
          name: "UX UI Design Services | High-Conversion Product Design",
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'en',
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/ux-ui-design/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: 'https://www.yassinechouraichi.com/en/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Web Development Services',
              item: 'https://www.yassinechouraichi.com/en/web-development/',
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: "UX/UI Design",
              item: 'https://www.yassinechouraichi.com/en/web-development/ux-ui-design/',
            },
          ],
        },
      ],
    },
  },
  'web-dev-maintenance-performance-fr': {
    lang: 'fr',
    title: "Maintenance Site Web & Performance | Support 24/7 Maroc",
    description: "Contrats de maintenance web au Maroc : infogérance, mises à jour critiques, monitoring 24/7, optimisation Core Web Vitals et conformité CNDP continue.",
    canonical: "https://www.yassinechouraichi.com/web-development/maintenance-performance/",
    ogLocale: 'fr_FR',
    alternateFr: "https://www.yassinechouraichi.com/web-development/maintenance-performance/",
    alternateEn: "https://www.yassinechouraichi.com/en/web-development/maintenance-performance/",
    h1: "Contrats de maintenance site web et performance Core Web Vitals continue au Maroc",
    heroDesc: "Contrats de maintenance web au Maroc : infogérance, mises à jour critiques, monitoring 24/7, optimisation Core Web Vitals et conformité CNDP continue.",
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/web-development/maintenance-performance/#service',
          name: "maintenance site web et performance",
          serviceType: 'Web Development & Architecture',
          provider: {
            '@type': 'Person',
            name: 'Yassine CHOURAICHI',
            url: 'https://www.yassinechouraichi.com/',
          },
          areaServed: {
            '@type': 'Country',
            name: 'Morocco',
          },
          description: "Contrats de maintenance web au Maroc : infogérance, mises à jour critiques, monitoring 24/7, optimisation Core Web Vitals et conformité CNDP continue.",
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/web-development/maintenance-performance/#webpage',
          url: 'https://www.yassinechouraichi.com/web-development/maintenance-performance/',
          name: "Maintenance Site Web & Performance | Support 24/7 Maroc",
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'fr',
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/web-development/maintenance-performance/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Accueil',
              item: 'https://www.yassinechouraichi.com/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Création de Site Web Maroc',
              item: 'https://www.yassinechouraichi.com/web-development/',
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: "Maintenance & Performance",
              item: 'https://www.yassinechouraichi.com/web-development/maintenance-performance/',
            },
          ],
        },
      ],
    },
  },
  'web-dev-maintenance-performance-en': {
    lang: 'en',
    title: "Website Maintenance & Optimization | 24/7 SLA Support",
    description: "Proactive website maintenance and optimization: 24/7 uptime monitoring, security patching, Core Web Vitals speed tuning, and SLA-backed support.",
    canonical: "https://www.yassinechouraichi.com/en/web-development/maintenance-performance/",
    ogLocale: 'en_US',
    alternateFr: "https://www.yassinechouraichi.com/web-development/maintenance-performance/",
    alternateEn: "https://www.yassinechouraichi.com/en/web-development/maintenance-performance/",
    h1: "Mission-critical website maintenance and optimization with guaranteed SLA",
    heroDesc: "Proactive website maintenance and optimization: 24/7 uptime monitoring, security patching, Core Web Vitals speed tuning, and SLA-backed support.",
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/maintenance-performance/#service',
          name: "website maintenance and optimization",
          serviceType: 'Web Development & Architecture',
          provider: {
            '@type': 'Person',
            name: 'Yassine CHOURAICHI',
            url: 'https://www.yassinechouraichi.com/',
          },
          areaServed: {
            '@type': 'Country',
            name: 'Global',
          },
          description: "Proactive website maintenance and optimization: 24/7 uptime monitoring, security patching, Core Web Vitals speed tuning, and SLA-backed support.",
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/maintenance-performance/#webpage',
          url: 'https://www.yassinechouraichi.com/en/web-development/maintenance-performance/',
          name: "Website Maintenance & Optimization | 24/7 SLA Support",
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'en',
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/maintenance-performance/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: 'https://www.yassinechouraichi.com/en/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Web Development Services',
              item: 'https://www.yassinechouraichi.com/en/web-development/',
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: "Maintenance & Performance",
              item: 'https://www.yassinechouraichi.com/en/web-development/maintenance-performance/',
            },
          ],
        },
      ],
    },
  },
  'web-dev-website-redesign-fr': {
    lang: 'fr',
    title: "Refonte Site Web Maroc : Sans Perte SEO & Performance",
    description: "Refonte de site web au Maroc avec migration SEO sécurisée : audit pré-refonte, redirections 301, UX/UI moderne et Core Web Vitals. Devis clair sous 24h.",
    canonical: "https://www.yassinechouraichi.com/web-development/website-redesign/",
    ogLocale: 'fr_FR',
    alternateFr: "https://www.yassinechouraichi.com/web-development/website-redesign/",
    alternateEn: "https://www.yassinechouraichi.com/en/web-development/website-redesign/",
    h1: "Refonte de Site Web au Maroc : Modernisation UX & Migration SEO Sans Perte de Trafic",
    heroDesc: "Refonte de site web au Maroc avec migration SEO sécurisée : audit pré-refonte, redirections 301, UX/UI moderne et Core Web Vitals. Devis clair sous 24h.",
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/web-development/website-redesign/#service',
          name: "Refonte de site web au Maroc (SEO & UX/UI)",
          serviceType: 'Website Redesign & SEO Migration',
          provider: {
            '@type': 'Person',
            name: 'Yassine CHOURAICHI',
            url: 'https://www.yassinechouraichi.com/',
          },
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'City', name: 'Casablanca' },
            { '@type': 'City', name: 'Rabat' },
            { '@type': 'City', name: 'Marrakech' },
            { '@type': 'City', name: 'Tangier' },
          ],
          description: "Refonte de site web au Maroc avec migration SEO sécurisée : audit pré-refonte, redirections 301, UX/UI moderne et Core Web Vitals. Devis clair sous 24h.",
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/web-development/website-redesign/#webpage',
          url: 'https://www.yassinechouraichi.com/web-development/website-redesign/',
          name: "Refonte Site Web Maroc : Sans Perte SEO & Performance",
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'fr',
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/web-development/website-redesign/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Accueil',
              item: 'https://www.yassinechouraichi.com/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Création de Site Web Maroc',
              item: 'https://www.yassinechouraichi.com/web-development/',
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: "Refonte Site Web Maroc",
              item: 'https://www.yassinechouraichi.com/web-development/website-redesign/',
            },
          ],
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.yassinechouraichi.com/web-development/website-redesign/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: "Comment sécurisez-vous le trafic SEO lors d'une refonte de site web au Maroc ?",
              acceptedAnswer: {
                '@type': 'Answer',
                text: "Par un crawl exhaustif préalable de toutes les URLs indexées, une matrice de redirections 301 serveur (Nginx), la préservation des balises Title/H1 stratégiques et un suivi Google Search Console pendant 30 jours après la mise en ligne.",
              },
            },
            {
              '@type': 'Question',
              name: "Quel budget prévoir pour une refonte de site web au Maroc ?",
              acceptedAnswer: {
                '@type': 'Answer',
                text: "Une refonte graphique et UX d'un site vitrine démarre autour de 6 000 à 12 000 DH ; une refonte SEO & performance complète se situe entre 10 000 et 20 000 DH ; une migration e-commerce ou sur-mesure complexe démarre dès 18 000 DH selon le volume d'URLs et d'intégrations.",
              },
            },
            {
              '@type': 'Question',
              name: "Combien de temps dure une refonte de site web sans perte SEO ?",
              acceptedAnswer: {
                '@type': 'Answer',
                text: "Comptez généralement 4 à 7 semaines entre l'audit pré-refonte, les maquettes UX/UI, le développement, la recette staging des redirections 301 et la bascule en production.",
              },
            },
            {
              '@type': 'Question',
              name: "Peut-on changer de nom de domaine ou de CMS (WordPress vers React/Next.js) pendant la refonte ?",
              acceptedAnswer: {
                '@type': 'Answer',
                text: "Oui. Nous orchestrons les changements de domaine et migrations CMS avec déclaration dans Google Search Console, règles 301 1-pour-1 et conservation intégrale du maillage interne.",
              },
            },
          ],
        },
      ],
    },
  },
  'web-dev-website-redesign-en': {
    lang: 'en',
    title: "SEO Website Redesign Services | Zero Ranking Loss Plan",
    description: "Strategic SEO website redesign services: modern full-stack UI overhaul, 301 redirect architecture, and seamless migration with zero organic traffic loss.",
    canonical: "https://www.yassinechouraichi.com/en/web-development/website-redesign/",
    ogLocale: 'en_US',
    alternateFr: "https://www.yassinechouraichi.com/web-development/website-redesign/",
    alternateEn: "https://www.yassinechouraichi.com/en/web-development/website-redesign/",
    h1: "Modernize your digital presence with risk-free SEO website redesign services",
    heroDesc: "Strategic SEO website redesign services: modern full-stack UI overhaul, 301 redirect architecture, and seamless migration with zero organic traffic loss.",
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/website-redesign/#service',
          name: "SEO website redesign services",
          serviceType: 'Web Development & Architecture',
          provider: {
            '@type': 'Person',
            name: 'Yassine CHOURAICHI',
            url: 'https://www.yassinechouraichi.com/',
          },
          areaServed: {
            '@type': 'Country',
            name: 'Global',
          },
          description: "Strategic SEO website redesign services: modern full-stack UI overhaul, 301 redirect architecture, and seamless migration with zero organic traffic loss.",
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/website-redesign/#webpage',
          url: 'https://www.yassinechouraichi.com/en/web-development/website-redesign/',
          name: "SEO Website Redesign Services | Zero Ranking Loss Plan",
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'en',
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/website-redesign/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: 'https://www.yassinechouraichi.com/en/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Web Development Services',
              item: 'https://www.yassinechouraichi.com/en/web-development/',
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: "Website Redesign",
              item: 'https://www.yassinechouraichi.com/en/web-development/website-redesign/',
            },
          ],
        },
      ],
    },
  },
  'web-dev-pricing-fr': {
    lang: 'fr',
    title: "Tarif Création Site Web Maroc 2026 | Prix Réels & Devis",
    description: "Guide transparent des tarifs de création de site web au Maroc en 2026 : site vitrine, e-commerce, application sur-mesure. Devis clair sous 24h.",
    canonical: "https://www.yassinechouraichi.com/web-development/pricing/",
    ogLocale: 'fr_FR',
    alternateFr: "https://www.yassinechouraichi.com/web-development/pricing/",
    alternateEn: "https://www.yassinechouraichi.com/en/web-development/pricing/",
    h1: "Tarif création site web Maroc : grille tarifaire transparente et devis détaillé",
    heroDesc: "Guide transparent des tarifs de création de site web au Maroc en 2026 : site vitrine, e-commerce, application sur-mesure. Devis clair sous 24h.",
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/web-development/pricing/#service',
          name: "tarif création site web Maroc",
          serviceType: 'Web Development & Architecture',
          provider: {
            '@type': 'Person',
            name: 'Yassine CHOURAICHI',
            url: 'https://www.yassinechouraichi.com/',
          },
          areaServed: {
            '@type': 'Country',
            name: 'Morocco',
          },
          description: "Guide transparent des tarifs de création de site web au Maroc en 2026 : site vitrine, e-commerce, application sur-mesure. Devis clair sous 24h.",
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/web-development/pricing/#webpage',
          url: 'https://www.yassinechouraichi.com/web-development/pricing/',
          name: "Tarif Création Site Web Maroc 2026 | Prix Réels & Devis",
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'fr',
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/web-development/pricing/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Accueil',
              item: 'https://www.yassinechouraichi.com/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Création de Site Web Maroc',
              item: 'https://www.yassinechouraichi.com/web-development/',
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: "Web Dev Pricing",
              item: 'https://www.yassinechouraichi.com/web-development/pricing/',
            },
          ],
        },
      ],
    },
  },
  'web-dev-pricing-en': {
    lang: 'en',
    title: "Web Development Cost Estimate | Transparent Rates 2026",
    description: "Web development cost estimate & transparent pricing guide: showcase websites, custom web apps, and ecommerce. Transparent written quotes in 24 hours.",
    canonical: "https://www.yassinechouraichi.com/en/web-development/pricing/",
    ogLocale: 'en_US',
    alternateFr: "https://www.yassinechouraichi.com/web-development/pricing/",
    alternateEn: "https://www.yassinechouraichi.com/en/web-development/pricing/",
    h1: "Web development cost estimate: transparent engineering pricing and scope guide",
    heroDesc: "Web development cost estimate & transparent pricing guide: showcase websites, custom web apps, and ecommerce. Transparent written quotes in 24 hours.",
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/pricing/#service',
          name: "web development cost estimate",
          serviceType: 'Web Development & Architecture',
          provider: {
            '@type': 'Person',
            name: 'Yassine CHOURAICHI',
            url: 'https://www.yassinechouraichi.com/',
          },
          areaServed: {
            '@type': 'Country',
            name: 'Global',
          },
          description: "Web development cost estimate & transparent pricing guide: showcase websites, custom web apps, and ecommerce. Transparent written quotes in 24 hours.",
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/pricing/#webpage',
          url: 'https://www.yassinechouraichi.com/en/web-development/pricing/',
          name: "Web Development Cost Estimate | Transparent Rates 2026",
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'en',
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/en/web-development/pricing/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: 'https://www.yassinechouraichi.com/en/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Web Development Services',
              item: 'https://www.yassinechouraichi.com/en/web-development/',
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: "Web Dev Pricing",
              item: 'https://www.yassinechouraichi.com/en/web-development/pricing/',
            },
          ],
        },
      ],
    },
  },
  'seo-fr': {
    lang: 'fr',
    title: 'Expert SEO Maroc : Améliorer Votre Référencement sur Google',
    description:
      'Améliorez votre référencement naturel au Maroc avec un expert SEO & ingénieur web : audit, SEO technique, local, e-commerce, GEO et tarifs clairs en DH.',
    canonical: 'https://www.yassinechouraichi.com/seo/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/seo/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/',
    h1: 'Expert SEO au Maroc : Améliorez Durablement Votre Référencement sur Google',
    heroDesc:
      'Améliorez votre référencement naturel au Maroc avec Yassine CHOURAICHI, expert SEO et ingénieur web. Audit forensique, SEO technique, local, e-commerce, GEO/IA et accompagnement orienté ROI.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Expert SEO & Ingénieur Web au Maroc',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/seo/#service',
          name: 'Expert SEO Maroc : Stratégie & Amélioration du Référencement Naturel',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Search Engine Optimization Consulting',
          description:
            'Améliorez votre référencement naturel au Maroc avec un expert SEO & ingénieur web : audit, SEO technique, local, e-commerce, GEO et tarifs clairs en DH.',
          areaServed: [
            { '@type': 'City', name: 'Marrakech' },
            { '@type': 'City', name: 'Casablanca' },
            { '@type': 'City', name: 'Rabat' },
            { '@type': 'Country', name: 'Morocco' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/seo/#webpage',
          url: 'https://www.yassinechouraichi.com/seo/',
          name: 'Expert SEO Maroc : Améliorer Votre Référencement sur Google',
          description:
            'Améliorez votre référencement naturel au Maroc avec un expert SEO & ingénieur web : audit, SEO technique, local, e-commerce, GEO et tarifs clairs en DH.',
          inLanguage: 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/seo/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Accueil',
              item: 'https://www.yassinechouraichi.com/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Expert SEO Maroc',
              item: 'https://www.yassinechouraichi.com/seo/',
            },
          ],
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.yassinechouraichi.com/seo/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Quels sont les délais pour améliorer son référencement naturel au Maroc ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Les correctifs techniques et d’indexation produisent leurs premiers effets entre 4 et 8 semaines sur Google.ma. Une croissance durable du trafic qualifié et des demandes commerciales s’installe généralement entre 3 et 6 mois.',
              },
            },
            {
              '@type': 'Question',
              name: 'En quoi votre approche diffère-t-elle d’une agence SEO classique au Maroc ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Vous collaborez directement avec un expert SEO senior également ingénieur web : pas d’intermédiaires ni de rapports automatisés, les correctifs techniques (Core Web Vitals, balises, schémas, pré-rendu) sont déployés directement dans votre code.',
              },
            },
            {
              '@type': 'Question',
              name: 'Quels sont les tarifs d’un accompagnement SEO au Maroc ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Un audit SEO complet démarre à partir de 3 500 DH HT, et un accompagnement mensuel orienté ROI (technique, contenu, SEO local et reporting Google Search Console) débute dès 4 500 DH HT / mois selon la concurrence.',
              },
            },
            {
              '@type': 'Question',
              name: 'Pouvez-vous optimiser un site React, Next.js, WordPress ou Shopify pour Google ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Oui. Nous intervenons aussi bien sur les architectures JavaScript modernes (React, Vite, Next.js avec pré-rendu) que sur WordPress, WooCommerce, Shopify et PrestaShop pour garantir une indexation parfaite.',
              },
            },
          ],
        },
      ],
    },
  },
  'seo-en': {
    lang: 'en',
    title: 'International SEO Consulting & Strategy | Y.CHOURAICHI',
    description:
      'Senior international SEO consulting by Yassine Chouraichi. Technical audits, high-intent keyword architectures, and scalable global organic search growth.',
    canonical: 'https://www.yassinechouraichi.com/en/seo/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/seo/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/',
    h1: 'International SEO Consulting : Capturing Qualified Global Organic Search Demand',
    heroDesc:
      'I am Yassine CHOURAICHI, an independent SEO consultant and web developer. I partner with growth-focused businesses, SaaS companies, and international brands to transform organic search presence into a compounding commercial revenue pipeline.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Senior Technical SEO Consultant',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/en/seo/#service',
          name: 'International SEO Consulting & Strategy',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Search Engine Optimization',
          description:
            'Strategic organic search consulting, deep technical audits, transactional keyword architecture, and Core Web Vitals optimization.',
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'France' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'United States' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/en/seo/#webpage',
          url: 'https://www.yassinechouraichi.com/en/seo/',
          name: 'International SEO Consulting & Strategy | Y.CHOURAICHI',
          description:
            'Scale your organic search visibility with senior SEO consulting by Yassine Chouraichi. Technical audits, commercial intent clustering, Core Web Vitals, and compound ROI.',
          inLanguage: 'en',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
      ],
    },
  },
  'local-seo-fr': {
    lang: 'fr',
    title: 'SEO Local Maroc & Casablanca : Google Maps & Fiche GBP',
    description:
      'Référencement local au Maroc (Casablanca, Rabat, Marrakech) : optimisation fiche Google Business Profile, Google Maps, avis clients et NAP. Audit offert.',
    canonical: 'https://www.yassinechouraichi.com/seo/referencement-local/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/seo/referencement-local/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/local-seo/',
    h1: 'Référencement Local au Maroc & Casablanca : Dominez Google Maps et le Pack Local',
    heroDesc:
      'Je suis Yassine CHOURAICHI, consultant SEO et développeur web. J’optimise votre fiche Google Business Profile (ex-Google My Business), sécurise votre position dans le Pack Local Google Maps et bâtis votre visibilité à Casablanca, Rabat, Marrakech et Tanger.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Consultant Senior en Référencement Naturel',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
        },
        {
          '@type': 'LocalBusiness',
          '@id': 'https://www.yassinechouraichi.com/seo/referencement-local/#localbusiness',
          name: 'Yassine Chouraichi - Consultant SEO Local & Développement Web',
          url: 'https://www.yassinechouraichi.com/seo/referencement-local/',
          telephone: '+212681345765',
          priceRange: '$$',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Casablanca',
            addressCountry: 'MA',
          },
          geo: {
            '@type': 'GeoCoordinates',
            latitude: 33.5731,
            longitude: -7.5898,
          },
          areaServed: [
            { '@type': 'City', name: 'Casablanca' },
            { '@type': 'City', name: 'Rabat' },
            { '@type': 'City', name: 'Marrakech' },
            { '@type': 'City', name: 'Tanger' },
            { '@type': 'City', name: 'Agadir' },
            { '@type': 'Country', name: 'Morocco' },
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/seo/referencement-local/#service',
          name: 'SEO Local Maroc & Casablanca : Google Maps et Google Business Profile',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Local SEO Services',
          description:
            'Référencement local au Maroc (Casablanca, Rabat, Marrakech) : optimisation fiche Google Business Profile, Google Maps, avis clients et NAP.',
          areaServed: [
            { '@type': 'City', name: 'Casablanca' },
            { '@type': 'City', name: 'Rabat' },
            { '@type': 'City', name: 'Marrakech' },
            { '@type': 'City', name: 'Tanger' },
            { '@type': 'Country', name: 'Morocco' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/seo/referencement-local/#webpage',
          url: 'https://www.yassinechouraichi.com/seo/referencement-local/',
          name: 'SEO Local Maroc & Casablanca : Google Maps & Fiche GBP',
          description:
            'Référencement local au Maroc (Casablanca, Rabat, Marrakech) : optimisation fiche Google Business Profile, Google Maps, avis clients et NAP. Audit offert.',
          inLanguage: 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/seo/referencement-local/#breadcrumb',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Accueil', item: 'https://www.yassinechouraichi.com/' },
            { '@type': 'ListItem', position: 2, name: 'Services SEO', item: 'https://www.yassinechouraichi.com/seo/' },
            { '@type': 'ListItem', position: 3, name: 'SEO Local Maroc', item: 'https://www.yassinechouraichi.com/seo/referencement-local/' },
          ],
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.yassinechouraichi.com/seo/referencement-local/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Comment optimiser sa fiche Google My Business (Google Business Profile) au Maroc ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Choisissez la catégorie principale la plus précise, complétez les catégories secondaires, services, horaires, zones desservies et photos réelles, garantissez une cohérence NAP stricte avec votre site et les annuaires marocains, puis sollicitez et répondez régulièrement aux avis clients en français ou en arabe.',
              },
            },
            {
              '@type': 'Question',
              name: 'Intervenez-vous en référencement local à Casablanca, Rabat, Marrakech ou Tanger ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Oui. J’accompagne les entreprises à Casablanca, Rabat, Marrakech, Tanger et dans tout le Maroc. Chaque audit part des requêtes locales réelles de votre ville et de votre secteur.',
              },
            },
            {
              '@type': 'Question',
              name: 'Combien de temps faut-il pour intégrer le Pack Local Google Maps ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Les premières améliorations apparaissent généralement entre 4 et 8 semaines après l’optimisation de la fiche Google Business Profile et la correction des citations NAP ; la consolidation dans le Top 3 sur les secteurs concurrentiels se fait en 3 à 6 mois.',
              },
            },
            {
              '@type': 'Question',
              name: 'Qu’est-ce que le NAP et pourquoi est-il déterminant en SEO local ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'NAP signifie Nom, Adresse et Téléphone. Des coordonnées strictement identiques sur votre site, votre fiche Google Business Profile et les annuaires marocains renforcent la confiance algorithmique de Google.',
              },
            },
          ],
        },
      ],
    },
  },
  'local-seo-en': {
    lang: 'en',
    title: 'Local SEO Services | Google Map Pack & Maps · Y.CHOURAICHI',
    description:
      'Drive high-intent local customers to your business. Comprehensive Google Business Profile optimization, citation audits, and prominent map pack rankings.',
    canonical: 'https://www.yassinechouraichi.com/en/seo/local-seo/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/seo/referencement-local/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/local-seo/',
    h1: 'Local SEO Services : Dominate Google Maps & High-Intent Local Search Results',
    heroDesc:
      'I am Yassine CHOURAICHI, a senior SEO consultant and web developer. I engineer prominent Google Maps rankings, optimize Google Business Profiles, and build regional authority.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Senior Technical SEO Consultant',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
        },
        {
          '@type': 'LocalBusiness',
          '@id': 'https://www.yassinechouraichi.com/en/seo/local-seo/#localbusiness',
          name: 'Yassine Chouraichi - SEO & Web Engineering',
          url: 'https://www.yassinechouraichi.com/en/seo/local-seo/',
          telephone: '+212681345765',
          priceRange: '$$$',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Casablanca',
            addressCountry: 'MA',
          },
          areaServed: [
            { '@type': 'Country', name: 'United Kingdom' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'United States' },
            { '@type': 'Country', name: 'Morocco' },
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/en/seo/local-seo/#service',
          name: 'Local SEO Services & Google Map Pack Optimization',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Local SEO Services',
          description:
            'Drive high-intent local customers to your business. Comprehensive Google Business Profile optimization, citation audits, and prominent map pack rankings.',
          areaServed: [
            { '@type': 'Country', name: 'United Kingdom' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'United States' },
            { '@type': 'Country', name: 'Morocco' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/en/seo/local-seo/#webpage',
          url: 'https://www.yassinechouraichi.com/en/seo/local-seo/',
          name: 'Local SEO Services | Google Map Pack & Maps · Y.CHOURAICHI',
          description:
            'Drive high-intent local customers to your business. Comprehensive Google Business Profile optimization, citation audits, and prominent map pack rankings.',
          inLanguage: 'en',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
      ],
    },
  },
  'technical-seo-fr': {
    lang: 'fr',
    title: 'SEO Technique Maroc : Core Web Vitals, Crawl & Indexation',
    description:
      'Ingénieur SEO technique au Maroc : optimisation Core Web Vitals (LCP, INP, CLS), indexation, rendu JavaScript, canonicals et sprint technique en 2 semaines.',
    canonical: 'https://www.yassinechouraichi.com/seo/referencement-technique/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/seo/referencement-technique/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/technical-seo/',
    h1: 'SEO Technique au Maroc : Core Web Vitals, Crawl, Indexation & Architecture Web',
    heroDesc:
      'Je suis Yassine CHOURAICHI, ingénieur SEO technique et développeur web au Maroc. J’interviens directement dans votre code source pour corriger vos erreurs d’indexation, accélérer vos Core Web Vitals sur mobile 4G et livrer un sprint d’optimisation technique complet en 2 semaines.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Consultant Senior SEO Technique & Développeur Web au Maroc',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/seo/referencement-technique/#service',
          name: 'SEO Technique au Maroc & Performance Web',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Technical SEO Optimization',
          description:
            'Ingénieur SEO technique au Maroc : optimisation Core Web Vitals (LCP, INP, CLS), indexation, rendu JavaScript, canonicals et sprint technique en 2 semaines.',
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'France' },
            { '@type': 'Country', name: 'United Arab Emirates' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/seo/referencement-technique/#webpage',
          url: 'https://www.yassinechouraichi.com/seo/referencement-technique/',
          name: 'SEO Technique Maroc : Core Web Vitals, Crawl & Indexation',
          description:
            'Ingénieur SEO technique au Maroc : optimisation Core Web Vitals (LCP, INP, CLS), indexation, rendu JavaScript, canonicals et sprint technique en 2 semaines.',
          inLanguage: 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/seo/referencement-technique/#breadcrumb',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Accueil', item: 'https://www.yassinechouraichi.com/' },
            { '@type': 'ListItem', position: 2, name: 'Hub Stratégie SEO', item: 'https://www.yassinechouraichi.com/seo/' },
            { '@type': 'ListItem', position: 3, name: 'SEO Technique Maroc', item: 'https://www.yassinechouraichi.com/seo/referencement-technique/' },
          ],
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.yassinechouraichi.com/seo/referencement-technique/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Quels sont les délais pour constater les effets des correctifs techniques ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Googlebot enregistre généralement les modifications de robots.txt, les corrections canoniques et les nouveaux sitemaps en quelques jours à deux semaines. La réévaluation complète des gabarits et la progression dans les classements se consolident sur 4 à 8 semaines.',
              },
            },
            {
              '@type': 'Question',
              name: 'Pouvez-vous intervenir sur des frameworks JavaScript comme React, Next.js ou Vite ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Absolument. En tant que développeur web et consultant SEO, j’interviens directement dans votre code source pour déployer le pré-rendu statique (SSG) ou le rendu serveur (SSR) et garantir la parité DOM avec Googlebot.',
              },
            },
            {
              '@type': 'Question',
              name: 'En quoi les Core Web Vitals influencent-ils concrètement le référencement ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Les Core Web Vitals (LCP < 2,5 s, INP < 200 ms, CLS < 0,1) constituent un signal officiel de classement Google (Page Experience) et réduisent fortement le taux de rebond sur mobile 4G au Maroc.',
              },
            },
            {
              '@type': 'Question',
              name: 'Fournissez-vous de simples recommandations ou des correctifs directement dans le code ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Contrairement aux agences qui livrent uniquement un PDF, je produis directement des correctifs dans votre code source, des pull requests et des fichiers de configuration optimisés (robots.txt, sitemaps, Schema.org) prêts pour la production.',
              },
            },
          ],
        },
      ],
    },
  },
  'technical-seo-en': {
    lang: 'en',
    title: 'Technical SEO Consultant : Crawl, JS Rendering & Speed QA',
    description:
      'Independent technical SEO consultant and full-stack engineer: server log audits, React/Next.js SSR, Core Web Vitals, Schema @graph, and PR-ready fixes.',
    canonical: 'https://www.yassinechouraichi.com/en/seo/technical-seo/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/seo/referencement-technique/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/technical-seo/',
    h1: 'Technical SEO Consultant : Crawl Architecture, JS Rendering & Core Web Vitals',
    heroDesc:
      'Independent technical SEO consultant and full-stack software engineer: server log analysis, React/Next.js SSR & prerendering, Core Web Vitals optimization, Schema.org @graph, and production-ready pull requests.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Independent Technical SEO Consultant & Software Engineer',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/en/seo/technical-seo/#service',
          name: 'Technical SEO Consultant : Crawl, JS Rendering & Core Web Vitals',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Technical SEO Engineering & Optimization',
          description:
            'Independent technical SEO consultant and full-stack engineer: server log audits, React/Next.js SSR, Core Web Vitals, Schema @graph, and PR-ready fixes.',
          areaServed: [
            { '@type': 'Country', name: 'United Kingdom' },
            { '@type': 'Country', name: 'United States' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'France' },
            { '@type': 'Country', name: 'Morocco' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/en/seo/technical-seo/#webpage',
          url: 'https://www.yassinechouraichi.com/en/seo/technical-seo/',
          name: 'Technical SEO Consultant : Crawl, JS Rendering & Speed QA',
          description:
            'Independent technical SEO consultant and full-stack engineer: server log audits, React/Next.js SSR, Core Web Vitals, Schema @graph, and PR-ready fixes.',
          inLanguage: 'en',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/en/seo/technical-seo/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: 'https://www.yassinechouraichi.com/en/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'SEO Consulting',
              item: 'https://www.yassinechouraichi.com/en/seo/',
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: 'Technical SEO Consultant',
              item: 'https://www.yassinechouraichi.com/en/seo/technical-seo/',
            },
          ],
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.yassinechouraichi.com/en/seo/technical-seo/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Do you ship production code fixes or only hand over technical SEO audit decks?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'As a full-stack software engineer and technical SEO consultant, I deliver production-ready pull requests directly in React, Next.js, Vite, TypeScript, WordPress, or Shopify — eliminating the agency-to-developer bottleneck.',
              },
            },
            {
              '@type': 'Question',
              name: 'How do you fix JavaScript rendering and indexation issues on React or Next.js sites?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'We audit raw HTML versus rendered DOM parity, configure SSR, SSG, or build-time static prerendering, eliminate hydration shifts, and ensure all critical metadata, canonicals, links, and JSON-LD are present in the initial HTTP 200 payload.',
              },
            },
            {
              '@type': 'Question',
              name: 'What Core Web Vitals targets do you guarantee during a technical sprint?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'We engineer toward Google good thresholds in field and lab data: LCP under 2.5 seconds, INP under 200ms, and CLS under 0.1 through image pipeline optimization, critical CSS, and main-thread bundle splitting.',
              },
            },
            {
              '@type': 'Question',
              name: 'How long does a technical SEO optimization sprint take?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'A focused Technical SEO Sprint runs across 2 weeks: Week 1 covers crawl diagnostics, server log analysis, and P0 prioritization; Week 2 ships production PRs, structured data, and Google Search Console validation.',
              },
            },
          ],
        },
      ],
    },
  },
  'seo-audit-fr': {
    lang: 'fr',
    title: 'Audit & Analyse SEO Maroc : Diagnostic Complet & Plan 2026',
    description:
      'Audit et analyse SEO complet au Maroc : diagnostic technique, sémantique et concurrentiel sur 40+ points, livrable priorisé et tarifs clairs en DH.',
    canonical: 'https://www.yassinechouraichi.com/seo/audit-seo/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/seo/audit-seo/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/seo-audit/',
    h1: 'Audit & Analyse SEO au Maroc : Diagnostic Complet & Plan d’Action Priorisé',
    heroDesc:
      'Je suis Yassine CHOURAICHI, consultant SEO et ingénieur web au Maroc. Je réalise votre audit et analyse SEO manuel sur 40+ points de contrôle techniques, sémantiques et concurrentiels avec livrable actionnable et tarifs transparents en DH.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Consultant Senior SEO & Développeur Web',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/seo/audit-seo/#service',
          name: 'Audit & Analyse SEO au Maroc',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Audit & Analyse SEO',
          description:
            'Audit et analyse SEO complet au Maroc : diagnostic technique, sémantique et concurrentiel sur 40+ points, livrable priorisé et tarifs clairs en DH.',
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'France' },
            { '@type': 'Country', name: 'United Arab Emirates' },
          ],
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: 'Offres Audit & Analyse SEO Maroc',
            itemListElement: [
              {
                '@type': 'Offer',
                itemOffered: { '@type': 'Service', name: 'Audit SEO Express (25+ points)' },
                price: '1500',
                priceCurrency: 'MAD',
              },
              {
                '@type': 'Offer',
                itemOffered: { '@type': 'Service', name: 'Audit & Analyse SEO Complet (40+ points + Logs)' },
                price: '4500',
                priceCurrency: 'MAD',
              },
            ],
          },
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/seo/audit-seo/#webpage',
          url: 'https://www.yassinechouraichi.com/seo/audit-seo/',
          name: 'Audit & Analyse SEO Maroc : Diagnostic Complet & Plan 2026',
          description:
            'Audit et analyse SEO complet au Maroc : diagnostic technique, sémantique et concurrentiel sur 40+ points, livrable priorisé et tarifs clairs en DH.',
          inLanguage: 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/seo/audit-seo/#breadcrumb',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Accueil', item: 'https://www.yassinechouraichi.com/' },
            { '@type': 'ListItem', position: 2, name: 'Services SEO', item: 'https://www.yassinechouraichi.com/seo/' },
            { '@type': 'ListItem', position: 3, name: 'Audit & Analyse SEO Maroc', item: 'https://www.yassinechouraichi.com/seo/audit-seo/' },
          ],
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.yassinechouraichi.com/seo/audit-seo/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Combien de temps prend la réalisation d’un audit SEO complet ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'La réalisation d’un audit SEO approfondi nécessite généralement entre 5 et 10 jours ouvrés selon la volumétrie du site et la complexité technique de votre CMS, incluant l’analyse du crawl, des logs et des concurrents.',
              },
            },
            {
              '@type': 'Question',
              name: 'Quelle est la différence entre votre audit et un rapport automatisé d’agence ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Les outils gratuits génèrent un score automatisé sans contexte commercial. Notre audit est réalisé manuellement par un consultant et ingénieur senior : chaque recommandation est hiérarchisée par impact business (ROI) et actionnable dans votre code source.',
              },
            },
            {
              '@type': 'Question',
              name: 'Fournissez-vous les correctifs techniques ou uniquement des recommandations ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'L’audit livre un cahier des charges précis prêt pour vos équipes (extraits de code, balisages Schema.org, redirections 301). Si vous n’avez pas de développeur interne, je peux également déployer les correctifs directement dans votre codebase.',
              },
            },
            {
              '@type': 'Question',
              name: 'Mon site est sous Shopify, WordPress ou React, est-ce adapté ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Absolument. Grâce à une double expertise SEO et ingénierie logicielle, j’audite aussi bien WordPress, WooCommerce, Shopify et PrestaShop que les architectures modernes React, Next.js et headless.',
              },
            },
          ],
        },
      ],
    },
  },
  'seo-audit-en': {
    lang: 'en',
    title: 'Forensic SEO Audit Services : Traffic Drop & Technical QA',
    description:
      'Senior forensic SEO audit for traffic drops, Core Update recovery, crawl traps, and JS rendering issues. Manual engineering diagnostics & P0/P1 roadmap.',
    canonical: 'https://www.yassinechouraichi.com/en/seo/seo-audit/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/seo/audit-seo/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/seo-audit/',
    h1: 'Forensic SEO Audit : Uncover Root Causes Behind Traffic Drops & Crawl Debt',
    heroDesc:
      'I am Yassine CHOURAICHI, a senior technical SEO consultant and web software engineer. I run manual forensic SEO audits combining server log analysis, crawl traps, JavaScript rendering inspection, and Core Update diagnostics to deliver a ticket-ready P0/P1 recovery roadmap.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Senior Technical SEO Consultant & Software Engineer',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/en/seo/seo-audit/#service',
          name: 'Forensic SEO Audit Services',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Forensic & Technical SEO Audit',
          description:
            'Senior forensic SEO audit for traffic drops, Core Update recovery, crawl traps, and JS rendering issues. Manual engineering diagnostics & P0/P1 roadmap.',
          areaServed: [
            { '@type': 'Country', name: 'United Kingdom' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'United States' },
            { '@type': 'Country', name: 'Morocco' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/en/seo/seo-audit/#webpage',
          url: 'https://www.yassinechouraichi.com/en/seo/seo-audit/',
          name: 'Forensic SEO Audit Services : Traffic Drop & Technical QA',
          description:
            'Senior forensic SEO audit for traffic drops, Core Update recovery, crawl traps, and JS rendering issues. Manual engineering diagnostics & P0/P1 roadmap.',
          inLanguage: 'en',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/en/seo/seo-audit/#breadcrumb',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.yassinechouraichi.com/en/' },
            { '@type': 'ListItem', position: 2, name: 'SEO Services', item: 'https://www.yassinechouraichi.com/en/seo/' },
            { '@type': 'ListItem', position: 3, name: 'Forensic SEO Audit', item: 'https://www.yassinechouraichi.com/en/seo/seo-audit/' },
          ],
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.yassinechouraichi.com/en/seo/seo-audit/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'What makes a forensic SEO audit different from an automated Semrush or Ahrefs report?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Automated scanners output generic warnings with zero business context. A manual forensic SEO audit correlates Google Search Console data, server access logs, JavaScript rendering, canonical signals, and Core Update timelines to pinpoint the exact root cause of ranking drops and deliver prioritized Jira/GitHub engineering tickets.',
              },
            },
            {
              '@type': 'Question',
              name: 'Can a forensic SEO audit diagnose a sudden Google Core Update or post-migration traffic drop?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Yes. We overlay your traffic decline against Google Core Update rollouts, crawl logs, redirect chains, index bloat, and keyword cannibalization to isolate whether the drop stems from technical regressions, E-E-A-T/intent mismatches, or lost internal link equity, then map a step-by-step recovery sprint.',
              },
            },
            {
              '@type': 'Question',
              name: 'Does the forensic audit check visibility in Google AI Overviews and AI search engines?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Yes. Every forensic audit includes an AI Search & GEO readiness check evaluating structured data (@graph JSON-LD), entity clarity, server-side HTML extractability, and whether your commercial pages are cited in Google AI Overviews, ChatGPT, and Perplexity.',
              },
            },
            {
              '@type': 'Question',
              name: 'How long does a forensic SEO audit take and what deliverables do we receive?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'A complete forensic audit takes 5 to 10 business days depending on URL volume and architecture complexity. You receive an executive root-cause report, a prioritized P0/P1/P2 engineering backlog, raw Screaming Frog and log evidence datasets, and a recorded 1-on-1 engineer debrief.',
              },
            },
          ],
        },
      ],
    },
  },
  'ecommerce-seo-fr': {
    lang: 'fr',
    title: 'Référencement Site E-commerce Maroc : SEO Boutique 2026',
    description:
      'Référencement site e-commerce au Maroc (Shopify, WooCommerce, PrestaShop) : architecture catégories, filtres, fiches produits, Schema Product et ventes.',
    canonical: 'https://www.yassinechouraichi.com/seo/seo-ecommerce/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/seo/seo-ecommerce/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/ecommerce-seo/',
    h1: 'Référencement Site E-commerce au Maroc : Architecture Catalogue, Fiches Produits & Ventes',
    heroDesc:
      'Je suis Yassine CHOURAICHI, consultant SEO e-commerce et développeur web au Maroc. J’optimise vos boutiques Shopify, WooCommerce et PrestaShop : architecture de catégories, maîtrise des filtres à facettes, balisage Schema Product (MAD) et conversion organique.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Consultant Senior SEO E-Commerce & Développeur Web',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/seo/seo-ecommerce/#service',
          name: 'Référencement Site E-commerce au Maroc',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'E-commerce Search Engine Optimization',
          description:
            'Référencement site e-commerce au Maroc (Shopify, WooCommerce, PrestaShop) : architecture catégories, filtres, fiches produits, Schema Product et ventes.',
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'France' },
            { '@type': 'Country', name: 'United Arab Emirates' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/seo/seo-ecommerce/#webpage',
          url: 'https://www.yassinechouraichi.com/seo/seo-ecommerce/',
          name: 'Référencement Site E-commerce Maroc : SEO Boutique 2026',
          description:
            'Référencement site e-commerce au Maroc (Shopify, WooCommerce, PrestaShop) : architecture catégories, filtres, fiches produits, Schema Product et ventes.',
          inLanguage: 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/seo/seo-ecommerce/#breadcrumb',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Accueil', item: 'https://www.yassinechouraichi.com/' },
            { '@type': 'ListItem', position: 2, name: 'Services SEO', item: 'https://www.yassinechouraichi.com/seo/' },
            { '@type': 'ListItem', position: 3, name: 'Référencement Site E-commerce Maroc', item: 'https://www.yassinechouraichi.com/seo/seo-ecommerce/' },
          ],
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.yassinechouraichi.com/seo/seo-ecommerce/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Quelles plateformes et CMS e-commerce prenez-vous en charge ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'J’interviens sur Shopify, WooCommerce, PrestaShop, Magento, Adobe Commerce ainsi que sur les boutiques headless modernes en Next.js ou Nuxt, avec intervention directe dans les templates Liquid, PHP ou TypeScript.',
              },
            },
            {
              '@type': 'Question',
              name: 'Comment gérez-vous les milliers de filtres sans gaspiller le budget de crawl ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Les combinaisons de filtres sans demande (tri par prix, multi-couleurs) sont verrouillées via balises canoniques, noindex ou rendu AJAX. Seules les facettes à fort volume commercial sont ouvertes à l’indexation avec un contenu dédié.',
              },
            },
            {
              '@type': 'Question',
              name: 'Comment gérer les produits en rupture de stock ou définitivement épuisés ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Pour une rupture temporaire, la page reste en HTTP 200 avec statut Schema OutOfStock et produits alternatifs. Pour un produit définitivement arrêté, une redirection 301 vers le successeur ou la catégorie mère préserve l’autorité SEO acquise.',
              },
            },
            {
              '@type': 'Question',
              name: 'Quels sont les tarifs pour un accompagnement SEO e-commerce ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Les prestations débutent dès 1 500 DH pour un diagnostic initial du catalogue et des facettes, puis s’adaptent au nombre de références, aux langues ciblées et aux objectifs de croissance mensuelle.',
              },
            },
          ],
        },
      ],
    },
  },
  'ecommerce-seo-en': {
    lang: 'en',
    title: 'Ecommerce SEO Services | Scale Online Revenue · Y.CHOURAICHI',
    description:
      'Turn search queries into steady online orders. Strategic category architecture, clean faceted navigation handling, and high-impact product page SEO.',
    canonical: 'https://www.yassinechouraichi.com/en/seo/ecommerce-seo/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/seo/seo-ecommerce/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/ecommerce-seo/',
    h1: 'Ecommerce SEO Services & Consulting : Scaling Catalog Organic Revenue',
    heroDesc:
      'I am Yassine CHOURAICHI, a senior SEO consultant and web software engineer. I resolve faceted crawl waste, optimize category architecture for high-intent transactional queries, and deploy rich Merchant schemas that convert searchers into paying buyers.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Senior E-Commerce SEO Consultant & Software Engineer',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/en/seo/ecommerce-seo/#service',
          name: 'Ecommerce SEO Services & Catalog Crawl Engineering',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Ecommerce Search Engine Optimization',
          description:
            'Turn search queries into steady online orders. Strategic category architecture, clean faceted navigation handling, and high-impact product page SEO.',
          areaServed: [
            { '@type': 'Country', name: 'United Kingdom' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'United States' },
            { '@type': 'Country', name: 'Morocco' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/en/seo/ecommerce-seo/#webpage',
          url: 'https://www.yassinechouraichi.com/en/seo/ecommerce-seo/',
          name: 'Ecommerce SEO Services | Scale Online Revenue · Y.CHOURAICHI',
          description:
            'Turn search queries into steady online orders. Strategic category architecture, clean faceted navigation handling, and high-impact product page SEO.',
          inLanguage: 'en',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
      ],
    },
  },
  'international-seo-fr': {
    lang: 'fr',
    title: 'Référencement International Maroc : Hreflang & Multilingue',
    description:
      'Référencement international depuis le Maroc : architecture multilingue (FR/EN/AR), balises hreflang, transcréation et netlinking export. Audit offert.',
    canonical: 'https://www.yassinechouraichi.com/seo/seo-international/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/seo/seo-international/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/international-seo/',
    h1: 'Référencement International au Maroc : Architecture Multilingue, Hreflang & Export',
    heroDesc:
      'Je suis Yassine CHOURAICHI, consultant SEO et ingénieur web au Maroc. Je conçois des architectures multilingues (FR, EN, AR/RTL), déploie des balises hreflang réciproques irréprochables et neutralise la cannibalisation inter-pays pour développer votre acquisition export.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Consultant Senior SEO International & Architecte Web',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/seo/seo-international/#service',
          name: 'Référencement International au Maroc & Stratégie Multilingue',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'International Search Engine Optimization',
          description:
            'Référencement international depuis le Maroc : architecture multilingue (FR/EN/AR), balises hreflang, transcréation et netlinking export. Audit offert.',
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'France' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'United Kingdom' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/seo/seo-international/#webpage',
          url: 'https://www.yassinechouraichi.com/seo/seo-international/',
          name: 'Référencement International Maroc : Hreflang & Multilingue',
          description:
            'Référencement international depuis le Maroc : architecture multilingue (FR/EN/AR), balises hreflang, transcréation et netlinking export. Audit offert.',
          inLanguage: 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/seo/seo-international/#breadcrumb',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Accueil', item: 'https://www.yassinechouraichi.com/' },
            { '@type': 'ListItem', position: 2, name: 'Services SEO', item: 'https://www.yassinechouraichi.com/seo/' },
            { '@type': 'ListItem', position: 3, name: 'Référencement International Maroc', item: 'https://www.yassinechouraichi.com/seo/seo-international/' },
          ],
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.yassinechouraichi.com/seo/seo-international/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Faut-il privilégier les sous-dossiers, les sous-domaines ou des extensions ccTLD ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Pour la majorité des entreprises, les sous-dossiers (/fr/, /en/, /ar/) constituent la solution la plus performante car ils concentrent toute l’autorité sur un seul domaine mère tout en simplifiant la maintenance. Les ccTLD (.ma, .fr) se justifient surtout pour de grands groupes disposant de filiales et budgets indépendants.',
              },
            },
            {
              '@type': 'Question',
              name: 'À quoi servent les balises hreflang et pourquoi la réciprocité est-elle obligatoire ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'La balise hreflang indique à Google quelle version linguistique ou géographique présenter selon le pays de l’internaute. La réciprocité est obligatoire : si la version FR pointe vers la version EN, celle-ci doit impérativement renvoyer vers la version FR, sinon Google ignore le signal.',
              },
            },
            {
              '@type': 'Question',
              name: 'Peut-on utiliser la traduction automatique brute pour son référencement international ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Non. La traduction automatique brute traduit des mots littéraux au lieu des requêtes réellement tapées par vos prospects dans chaque pays. Une transcréation SEO basée sur les volumes locaux est indispensable pour se positionner.',
              },
            },
            {
              '@type': 'Question',
              name: 'Quels sont les tarifs pour une prestation de SEO international ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Les prestations de SEO international débutent dès 1 500 DH pour un diagnostic d’architecture et un audit hreflang, puis s’adaptent au nombre de langues, de marchés cibles (Europe, MENA, Afrique) et à la taille du catalogue.',
              },
            },
          ],
        },
      ],
    },
  },
  'international-seo-en': {
    lang: 'en',
    title: 'Multilingual SEO Strategy | Global Growth · Y.CHOURAICHI',
    description:
      'Expand seamlessly into foreign markets. Flawless reciprocal hreflang architecture, localized search intent alignment, and international domain strategy.',
    canonical: 'https://www.yassinechouraichi.com/en/seo/international-seo/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/seo/seo-international/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/international-seo/',
    h1: 'International SEO Specialist : Global Search Architecture & Multilingual SEO Strategy',
    heroDesc:
      'I am Yassine CHOURAICHI, a senior SEO consultant and web software engineer. I engineer airtight reciprocal hreflang deployments, structure geo-targeted subdirectories, and eliminate semantic cannibalization across multi-country domains.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Senior International SEO Consultant & Architect',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/en/seo/international-seo/#service',
          name: 'Multilingual SEO Strategy & Cross-Border Scaling',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Multilingual Search Engine Optimization',
          description:
            'Expand seamlessly into foreign markets. Flawless reciprocal hreflang architecture, localized search intent alignment, and international domain strategy.',
          areaServed: [
            { '@type': 'Country', name: 'United Kingdom' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'United States' },
            { '@type': 'Country', name: 'Morocco' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/en/seo/international-seo/#webpage',
          url: 'https://www.yassinechouraichi.com/en/seo/international-seo/',
          name: 'Multilingual SEO Strategy | Global Growth · Y.CHOURAICHI',
          description:
            'Expand seamlessly into foreign markets. Flawless reciprocal hreflang architecture, localized search intent alignment, and international domain strategy.',
          inLanguage: 'en',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
      ],
    },
  },
  'keyword-research-fr': {
    lang: 'fr',
    title: 'Recherche de Mots-Clés SEO & Stratégie de Contenu au Maroc',
    description:
      'Étude sémantique et recherche de mots-clés SEO au Maroc : analyse d’intention, cocons sémantiques anti-cannibalisation, briefs éditoriaux et ROI Google.',
    canonical: 'https://www.yassinechouraichi.com/seo/recherche-mots-cles-contenu/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/seo/recherche-mots-cles-contenu/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/keyword-research-content/',
    h1: 'Recherche de Mots-Clés SEO & Stratégie de Contenu : Captez les Intentions d’Achat',
    heroDesc:
      'Étude sémantique et recherche de mots-clés SEO au Maroc : classification par intention d’achat, matrice anti-cannibalisation (1 mot-clé = 1 URL), cocons sémantiques et briefs basés sur les SERP réelles.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Consultant Senior SEO & Stratège Sémantique au Maroc',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/seo/recherche-mots-cles-contenu/#service',
          name: 'Recherche de Mots-Clés SEO & Stratégie de Contenu au Maroc',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Search Intent Keyword Research & Semantic Clustering',
          description:
            'Étude sémantique et recherche de mots-clés SEO au Maroc : analyse d’intention, cocons sémantiques anti-cannibalisation, briefs éditoriaux et ROI Google.',
          areaServed: [
            { '@type': 'City', name: 'Casablanca' },
            { '@type': 'City', name: 'Rabat' },
            { '@type': 'City', name: 'Marrakech' },
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'France' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/seo/recherche-mots-cles-contenu/#webpage',
          url: 'https://www.yassinechouraichi.com/seo/recherche-mots-cles-contenu/',
          name: 'Recherche de Mots-Clés SEO & Stratégie de Contenu au Maroc',
          description:
            'Étude sémantique et recherche de mots-clés SEO au Maroc : analyse d’intention, cocons sémantiques anti-cannibalisation, briefs éditoriaux et ROI Google.',
          inLanguage: 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/seo/recherche-mots-cles-contenu/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Accueil',
              item: 'https://www.yassinechouraichi.com/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Expert SEO Maroc',
              item: 'https://www.yassinechouraichi.com/seo/',
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: 'Recherche de Mots-Clés SEO',
              item: 'https://www.yassinechouraichi.com/seo/recherche-mots-cles-contenu/',
            },
          ],
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.yassinechouraichi.com/seo/recherche-mots-cles-contenu/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Pourquoi un export brut d’outil de mots-clés ne suffit-il pas pour ranker sur Google ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Un export brut mélange des intentions incompatibles et ignore la concurrence réelle de la SERP Google.ma. Notre étude manuelle classe chaque requête par intention commerciale et attribue un mot-clé unique à chaque URL.',
              },
            },
            {
              '@type': 'Question',
              name: 'Comment évitez-vous la cannibalisation entre plusieurs pages de mon site ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Nous construisons une matrice d’attribution stricte (1 mot-clé principal = 1 URL propriétaire) vérifiée dans Google Search Console, puis nous consolidons les pages concurrentes par redirection 301 ou repositionnement éditorial.',
              },
            },
            {
              '@type': 'Question',
              name: 'Quels outils utilisez-vous pour une étude de mots-clés SEO au Maroc ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Nous croisons vos données réelles Google Search Console, Semrush, Ahrefs, Screaming Frog et l’analyse manuelle du Top 10 Google.ma afin de capter les formulations exactes utilisées par les acheteurs marocains.',
              },
            },
            {
              '@type': 'Question',
              name: 'Quels livrables reçoit-on à l’issue d’une étude sémantique ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Vous recevez une matrice complète mots-clés/URLs priorisée par ROI, le plan de maillage interne en cocons sémantiques et des briefs éditoriaux détaillés (Title, H1, H2, entités et FAQ) prêts à publier.',
              },
            },
          ],
        },
      ],
    },
  },
  'keyword-research-en': {
    lang: 'en',
    title: 'Keyword Site Analysis & Search Intent Strategy · Topic Maps',
    description:
      'In-depth keyword site analysis, competitor gap mapping, cannibalization cleanup, and commercial topical clusters engineered to rank Page 1 and convert.',
    canonical: 'https://www.yassinechouraichi.com/en/seo/keyword-research-content/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/seo/recherche-mots-cles-contenu/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/keyword-research-content/',
    h1: 'Keyword Site Analysis & Search Intent Strategy : Map High-Converting Topic Clusters',
    heroDesc:
      'I am Yassine CHOURAICHI, a senior technical SEO consultant and web software engineer. I run manual keyword site analysis across your Google Search Console, competitors, and commercial SERPs to eliminate cannibalization, map buyer intent, and build topical authority silos.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Senior SEO Consultant & Web Software Engineer',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/en/seo/keyword-research-content/#service',
          name: 'Keyword Site Analysis & Search Intent Strategy',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Keyword Site Analysis & Content Strategy',
          description:
            'In-depth keyword site analysis, competitor gap mapping, cannibalization cleanup, and commercial topical clusters engineered to rank Page 1 and convert.',
          areaServed: [
            { '@type': 'Country', name: 'United Kingdom' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'United States' },
            { '@type': 'Country', name: 'Morocco' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/en/seo/keyword-research-content/#webpage',
          url: 'https://www.yassinechouraichi.com/en/seo/keyword-research-content/',
          name: 'Keyword Site Analysis & Search Intent Strategy · Topic Maps',
          description:
            'In-depth keyword site analysis, competitor gap mapping, cannibalization cleanup, and commercial topical clusters engineered to rank Page 1 and convert.',
          inLanguage: 'en',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/en/seo/keyword-research-content/#breadcrumb',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.yassinechouraichi.com/en/' },
            { '@type': 'ListItem', position: 2, name: 'SEO Services', item: 'https://www.yassinechouraichi.com/en/seo/' },
            { '@type': 'ListItem', position: 3, name: 'Keyword Site Analysis & Content SEO', item: 'https://www.yassinechouraichi.com/en/seo/keyword-research-content/' },
          ],
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.yassinechouraichi.com/en/seo/keyword-research-content/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'What is the difference between search volume and search intent?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Search volume measures how often a query is searched per month, while search intent reveals why the user is searching—informational research versus active buying intent. Targeting 200-volume commercial queries consistently outperforms 10,000-volume vanity keywords in pipeline revenue.',
              },
            },
            {
              '@type': 'Question',
              name: 'How do you prevent keyword cannibalization on my website?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'We build a strict one-to-one keyword ownership matrix assigning each primary intent to a single canonical URL. Overlapping pages are consolidated via 301 redirects, rel="canonical" rules, or distinct parent-child semantic boundaries.',
              },
            },
            {
              '@type': 'Question',
              name: 'Do you write the articles or provide editorial briefs?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'We deliver exhaustive engineering-grade editorial briefs covering word count targets, H1/H2/H3 structures, entity vocabulary, internal linking rules, and Schema.org JSON-LD templates, and can also oversee end-to-end production.',
              },
            },
            {
              '@type': 'Question',
              name: 'What is the investment required for a keyword research and topic mapping project?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Keyword site analysis and semantic architecture engagements start from $150 (1,500 DH) for initial commercial intent scoping and cluster mapping, scaling with site size and market depth.',
              },
            },
          ],
        },
      ],
    },
  },
  'geo-ai-fr': {
    lang: 'fr',
    title: 'Référencement IA & GEO Maroc : Visibilité ChatGPT & Google',
    description:
      'Expert référencement IA (GEO) au Maroc : positionnez votre marque dans ChatGPT, Perplexity et Google AI Overviews grâce aux entités, llms.txt et JSON-LD.',
    canonical: 'https://www.yassinechouraichi.com/seo/geo-recherche-ia/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/seo/geo-recherche-ia/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/geo-ai-search/',
    h1: 'Référencement IA (GEO) au Maroc : Faites Citer Votre Marque par ChatGPT & Google IA',
    heroDesc:
      'Expert référencement IA (GEO) au Maroc : positionnez votre entreprise dans les réponses de ChatGPT, Perplexity et Google AI Overviews grâce au graphe d’entités JSON-LD, llms.txt et contenus extractibles.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Expert Référencement IA (GEO) & Ingénieur SEO au Maroc',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/seo/geo-recherche-ia/#service',
          name: 'Référencement IA (GEO) & Optimisation ChatGPT / Google AI Overviews au Maroc',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Generative Engine Optimization (GEO & AEO)',
          description:
            'Expert référencement IA (GEO) au Maroc : positionnez votre marque dans ChatGPT, Perplexity et Google AI Overviews grâce aux entités, llms.txt et JSON-LD.',
          areaServed: [
            { '@type': 'City', name: 'Casablanca' },
            { '@type': 'City', name: 'Rabat' },
            { '@type': 'City', name: 'Marrakech' },
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'France' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/seo/geo-recherche-ia/#webpage',
          url: 'https://www.yassinechouraichi.com/seo/geo-recherche-ia/',
          name: 'Référencement IA & GEO Maroc : Visibilité ChatGPT & Google',
          description:
            'Expert référencement IA (GEO) au Maroc : positionnez votre marque dans ChatGPT, Perplexity et Google AI Overviews grâce aux entités, llms.txt et JSON-LD.',
          inLanguage: 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/seo/geo-recherche-ia/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Accueil',
              item: 'https://www.yassinechouraichi.com/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Expert SEO Maroc',
              item: 'https://www.yassinechouraichi.com/seo/',
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: 'Référencement IA & GEO Maroc',
              item: 'https://www.yassinechouraichi.com/seo/geo-recherche-ia/',
            },
          ],
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.yassinechouraichi.com/seo/geo-recherche-ia/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Quelle est la différence entre le SEO classique et le référencement IA (GEO) ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Le SEO classique optimise vos pages pour apparaître dans les 10 liens bleus de Google. Le GEO (Generative Engine Optimization) structure vos entités, preuves chiffrées et balises JSON-LD pour que ChatGPT, Perplexity et Google AI Overviews citent et recommandent directement votre marque.',
              },
            },
            {
              '@type': 'Question',
              name: 'À quoi sert le fichier llms.txt pour la visibilité dans les moteurs IA ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Le fichier /llms.txt fournit aux robots d’IA un index clair et hiérarchisé de vos pages stratégiques, tarifs et expertises, réduisant les hallucinations et augmentant la précision des citations générées.',
              },
            },
            {
              '@type': 'Question',
              name: 'Combien de temps faut-il pour être cité par ChatGPT et Google AI Overviews au Maroc ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Les moteurs connectés au web en temps réel (Perplexity, ChatGPT Search, Google AI Overviews) reflètent les optimisations techniques, schémas @graph et réponses structurées généralement entre 4 et 10 semaines.',
              },
            },
            {
              '@type': 'Question',
              name: 'Faut-il abandonner le SEO traditionnel au profit du GEO ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Non. Le GEO s’appuie directement sur un socle SEO technique irréprochable (indexation, vitesse, autorité thématique). Les deux disciplines se renforcent mutuellement pour capter à la fois les clics Google et les recommandations IA.',
              },
            },
          ],
        },
      ],
    },
  },
  'geo-ai-en': {
    lang: 'en',
    title: 'Generative Engine Optimization | AI Search · Y.CHOURAICHI',
    description:
      'Position your brand prominently within AI search engines. Authoritative entity management, direct answer formatting for ChatGPT, Perplexity, and Gemini.',
    canonical: 'https://www.yassinechouraichi.com/en/seo/geo-ai-search/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/seo/geo-recherche-ia/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/geo-ai-search/',
    h1: 'Generative Engine Optimization (GEO) : Citing Your Brand in ChatGPT & Google AI',
    heroDesc:
      'I am Yassine CHOURAICHI, a senior SEO consultant and web software engineer. I structure your digital footprint for large language models, encode authoritative entity schemas, and format direct answers to position your brand as the primary source cited by ChatGPT, Perplexity, and Google AI Overviews.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Senior SEO Consultant & AI Search Engineer',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/en/seo/geo-ai-search/#service',
          name: 'Generative Engine Optimization (GEO) & AI Search',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Generative Engine Optimization',
          description:
            'Position your brand prominently within AI search engines. Authoritative entity management, direct answer formatting for ChatGPT, Perplexity, and Gemini.',
          areaServed: [
            { '@type': 'Country', name: 'United Kingdom' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'United States' },
            { '@type': 'Country', name: 'Morocco' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/en/seo/geo-ai-search/#webpage',
          url: 'https://www.yassinechouraichi.com/en/seo/geo-ai-search/',
          name: 'Generative Engine Optimization | AI Search · Y.CHOURAICHI',
          description:
            'Position your brand prominently within AI search engines. Authoritative entity management, direct answer formatting for ChatGPT, Perplexity, and Gemini.',
          inLanguage: 'en',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
      ],
    },
  },
  'seo-maroc-fr': {
    lang: 'fr',
    title: 'Référencement Naturel Maroc : Consultant SEO & Croissance',
    description:
      'Boostez votre visibilité sur Google.ma : stratégie de référencement naturel au Maroc pour PME et B2B, SEO technique, contenu et GEO. Audit initial offert.',
    canonical: 'https://www.yassinechouraichi.com/seo/seo-maroc/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/seo/seo-maroc/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/seo-morocco/',
    h1: 'Référencement Naturel au Maroc : Développez Votre Visibilité Durable sur Google.ma',
    heroDesc:
      'Je suis Yassine CHOURAICHI, consultant SEO senior et développeur web. J’accompagne les PME et entreprises B2B au Maroc pour bâtir une visibilité durable sur Google.ma et les moteurs d’IA (GEO), sans sous-traitance commerciale.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Consultant Senior SEO & Développeur Web au Maroc',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/seo/seo-maroc/#service',
          name: 'Référencement Naturel au Maroc (Consultant SEO & GEO)',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Search Engine Optimization',
          description:
            'Stratégie de référencement naturel au Maroc pour PME et B2B : audit, architecture technique, contenu SERP, GEO (recherche IA) et acquisition organique durable sur Google.ma.',
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'City', name: 'Casablanca' },
            { '@type': 'City', name: 'Rabat' },
            { '@type': 'City', name: 'Marrakech' },
            { '@type': 'City', name: 'Tanger' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/seo/seo-maroc/#webpage',
          url: 'https://www.yassinechouraichi.com/seo/seo-maroc/',
          name: 'Référencement Naturel Maroc : Consultant SEO & Croissance',
          description:
            'Boostez votre visibilité sur Google.ma : stratégie de référencement naturel au Maroc pour PME et B2B, SEO technique, contenu et GEO. Audit initial offert.',
          inLanguage: 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/seo/seo-maroc/#breadcrumb',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Accueil', item: 'https://www.yassinechouraichi.com/' },
            { '@type': 'ListItem', position: 2, name: 'Services SEO', item: 'https://www.yassinechouraichi.com/seo/' },
            { '@type': 'ListItem', position: 3, name: 'Référencement Naturel Maroc', item: 'https://www.yassinechouraichi.com/seo/seo-maroc/' },
          ],
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.yassinechouraichi.com/seo/seo-maroc/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Pourquoi choisir un consultant SEO senior plutôt qu’une agence de référencement au Maroc ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Un consultant SEO senior et développeur intervient directement sur votre stratégie et votre code sans intermédiaire junior, offrant une exécution plus rapide et une transparence totale sur les livrables.',
              },
            },
            {
              '@type': 'Question',
              name: 'Quelles sont les spécificités du référencement naturel sur Google.ma ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Le marché marocain combine des requêtes commerciales francophones, des recherches bilingues français/arabe/anglais, un trafic majoritairement mobile 4G et une montée rapide des réponses IA (Google AI Overviews et ChatGPT Search).',
              },
            },
            {
              '@type': 'Question',
              name: 'Combien de temps faut-il pour voir les premiers résultats SEO au Maroc ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Les premiers gains d’indexation et de positions sur des requêtes ciblées apparaissent généralement sous 60 à 90 jours, et l’acquisition commerciale durable se consolide entre 4 et 8 mois selon la concurrence.',
              },
            },
          ],
        },
      ],
    },
  },
  'seo-maroc-en': {
    lang: 'en',
    title: 'SEO Consultant & Agency Alternative in Morocco · Google.ma',
    description:
      'Looking for an SEO agency in Morocco? Work directly with a senior SEO engineer in Casablanca for Google.ma rankings, technical SEO, and measurable leads.',
    canonical: 'https://www.yassinechouraichi.com/en/seo/seo-morocco/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/seo/seo-maroc/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/seo-morocco/',
    h1: 'SEO Services in Morocco : Direct Senior Alternative to Traditional Agencies',
    heroDesc:
      'Looking for an SEO agency in Morocco without junior handoffs or opaque markups? I am Yassine CHOURAICHI, a senior technical SEO consultant and web engineer helping international and Moroccan businesses rank #1 on Google.ma across English, French, and Arabic search.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Senior SEO Consultant & Web Developer in Morocco',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/en/seo/seo-morocco/#service',
          name: 'SEO Services & Agency Alternative in Morocco',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Search Engine Optimization',
          description:
            'Looking for an SEO agency in Morocco? Work directly with a senior SEO engineer in Casablanca for Google.ma rankings, technical SEO, and measurable leads.',
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'United Kingdom' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'United States' },
            { '@type': 'Country', name: 'France' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/en/seo/seo-morocco/#webpage',
          url: 'https://www.yassinechouraichi.com/en/seo/seo-morocco/',
          name: 'SEO Consultant & Agency Alternative in Morocco · Google.ma',
          description:
            'Looking for an SEO agency in Morocco? Work directly with a senior SEO engineer in Casablanca for Google.ma rankings, technical SEO, and measurable leads.',
          inLanguage: 'en',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/en/seo/seo-morocco/#breadcrumb',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.yassinechouraichi.com/en/' },
            { '@type': 'ListItem', position: 2, name: 'SEO Strategy Hub', item: 'https://www.yassinechouraichi.com/en/seo/' },
            { '@type': 'ListItem', position: 3, name: 'SEO in Morocco', item: 'https://www.yassinechouraichi.com/en/seo/seo-morocco/' },
          ],
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.yassinechouraichi.com/en/seo/seo-morocco/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Why choose an independent senior consultant over a digital agency?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'With me, you collaborate directly with the senior specialist executing your code and strategy. There are no junior account managers, no opaque markups, and no disconnected sales intermediaries. You get direct access and rapid execution.',
              },
            },
            {
              '@type': 'Question',
              name: 'How do we get started with SEO in Morocco?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'We start with a one-off diagnostic (from 1,500 DH, ~$150) that measures your site technical health, its current Google visibility, and the queries worth targeting. Monthly retainers start at 4,500 DH (~$450/mo) with no long-term lock-in.',
              },
            },
            {
              '@type': 'Question',
              name: 'How do you handle bilingual French and Arabic websites?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'We deploy strict reciprocal hreflang annotations, independent self-referencing canonical URLs, and distinct topical keyword clusters adapted to native search habits in English, French, and Arabic on Google.ma, avoiding duplicate content issues.',
              },
            },
          ],
        },
      ],
    },
  },
  'consulting-pricing-fr': {
    lang: 'fr',
    title: 'Combien Coûte le SEO au Maroc ? Tarifs & Devis SEO (2026)',
    description:
      'Prix du SEO au Maroc en 2026 : fourchettes en DH (audit, SEO local, PME, e-commerce), facteurs de coût, comparatif consultant vs agence et devis sous 24h.',
    canonical: 'https://www.yassinechouraichi.com/seo/tarifs-consultant-seo/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/seo/tarifs-consultant-seo/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/consulting-pricing/',
    h1: 'Combien Coûte le SEO au Maroc ? Tarifs Transparents, Forfaits & Devis',
    heroDesc:
      'Je suis Yassine CHOURAICHI, consultant SEO senior et développeur web. Découvrez les prix réels du référencement naturel au Maroc en 2026 : audits dès 1 500 DH, forfaits mensuels sans frais cachés et devis détaillé sous 24h.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Consultant Senior SEO & Développeur Web',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/seo/tarifs-consultant-seo/#service',
          name: 'Tarifs Consultant SEO Maroc & Devis Référencement Naturel',
          provider: {
            '@id': 'https://www.yassinechouraichi.com/#person',
          },
          serviceType: 'SEO Consulting and Strategy',
          description:
            'Prix du SEO au Maroc en 2026 : fourchettes transparentes en DH (audit ponctuel, SEO local, PME, e-commerce) et devis personnalisé sous 24h.',
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: 'MAD',
            lowPrice: '1500',
            highPrice: '15000',
            offerCount: '4',
          },
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'City', name: 'Casablanca' },
            { '@type': 'City', name: 'Rabat' },
            { '@type': 'City', name: 'Marrakech' },
            { '@type': 'Country', name: 'France' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/seo/tarifs-consultant-seo/#webpage',
          url: 'https://www.yassinechouraichi.com/seo/tarifs-consultant-seo/',
          name: 'Combien Coûte le SEO au Maroc ? Tarifs & Devis SEO (2026)',
          description:
            'Prix du SEO au Maroc en 2026 : fourchettes en DH (audit, SEO local, PME, e-commerce), facteurs de coût, comparatif consultant vs agence et devis sous 24h.',
          inLanguage: 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/seo/tarifs-consultant-seo/#breadcrumb',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Accueil', item: 'https://www.yassinechouraichi.com/' },
            { '@type': 'ListItem', position: 2, name: 'Services SEO', item: 'https://www.yassinechouraichi.com/seo/' },
            { '@type': 'ListItem', position: 3, name: 'Tarifs SEO Maroc', item: 'https://www.yassinechouraichi.com/seo/tarifs-consultant-seo/' },
          ],
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.yassinechouraichi.com/seo/tarifs-consultant-seo/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Combien coûte le SEO au Maroc en 2026 ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Un audit SEO complet démarre dès 1 500 à 4 500 DH ; un accompagnement SEO local ou PME se situe entre 3 500 et 7 500 DH/mois ; un dispositif B2B compétitif ou e-commerce démarre entre 8 000 et 15 000 DH/mois selon la concurrence et le volume de pages.',
              },
            },
            {
              '@type': 'Question',
              name: 'Quelle est la différence de prix entre un consultant SEO senior et une agence SEO au Maroc ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Un consultant SEO senior intervient directement sur votre stratégie et votre code sans frais de structure ni juniors intermédiaires, offrant un rapport livrables/investissement nettement supérieur à une agence traditionnelle.',
              },
            },
            {
              '@type': 'Question',
              name: 'Pourquoi faut-il se méfier des offres SEO à 500 DH par mois au Maroc ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Les packs low-cost automatisent des contenus sans valeur et achètent des liens toxiques sans corriger la technique, ce qui expose votre domaine à une stagnation ou une perte durable de visibilité sur Google.',
              },
            },
            {
              '@type': 'Question',
              name: 'Comment recevoir un devis SEO Maroc précis et sans engagement ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Il suffit de partager votre URL et vos objectifs lors d’un échange de 30 minutes ou via le simulateur : vous recevez un devis écrit détaillant les livrables et le calendrier sous 24 heures ouvrées.',
              },
            },
          ],
        },
      ],
    },
  },
  'consulting-pricing-en': {
    lang: 'en',
    title: 'Monthly SEO Consulting & Pricing : Transparent Retainers',
    description:
      'Transparent monthly SEO consulting pricing with zero lock-in: clear USD/EUR/GBP retainers, month-by-month deliverables, direct senior execution, and ROI.',
    canonical: 'https://www.yassinechouraichi.com/en/seo/consulting-pricing/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/seo/tarifs-consultant-seo/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/consulting-pricing/',
    h1: 'Monthly SEO Consulting & Pricing : Transparent Retainers With Direct Senior Execution',
    heroDesc:
      'Transparent monthly SEO consulting pricing with zero lock-in: clear USD, EUR, GBP, and MAD retainers, month-by-month engineering deliverables, direct senior code execution, and 30-day Google Search Console ROI tracking.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Senior SEO Consultant & Web Developer',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/en/seo/consulting-pricing/#service',
          name: 'Monthly SEO Consulting & Transparent Retainers',
          provider: {
            '@id': 'https://www.yassinechouraichi.com/#person',
          },
          serviceType: 'Monthly SEO Consulting and Technical Retainers',
          description:
            'Transparent monthly SEO consulting pricing with zero lock-in: clear USD/EUR/GBP retainers, month-by-month deliverables, direct senior execution, and ROI.',
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: 'USD',
            lowPrice: '150',
            highPrice: '950',
            offerCount: '4',
          },
          areaServed: [
            { '@type': 'Country', name: 'United Kingdom' },
            { '@type': 'Country', name: 'United States' },
            { '@type': 'Country', name: 'France' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'Morocco' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/en/seo/consulting-pricing/#webpage',
          url: 'https://www.yassinechouraichi.com/en/seo/consulting-pricing/',
          name: 'Monthly SEO Consulting & Pricing : Transparent Retainers',
          description:
            'Transparent monthly SEO consulting pricing with zero lock-in: clear USD/EUR/GBP retainers, month-by-month deliverables, direct senior execution, and ROI.',
          inLanguage: 'en',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/en/seo/consulting-pricing/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: 'https://www.yassinechouraichi.com/en/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'SEO Consulting',
              item: 'https://www.yassinechouraichi.com/en/seo/',
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: 'Monthly SEO Consulting Pricing',
              item: 'https://www.yassinechouraichi.com/en/seo/consulting-pricing/',
            },
          ],
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.yassinechouraichi.com/en/seo/consulting-pricing/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Are your SEO consulting packages subject to long term contracts?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'No. All monthly SEO consulting retainers operate on a flexible rolling monthly basis without forced 6- or 12-month lock-in. You renew each month based on verified ranking momentum and tangible commercial progress.',
              },
            },
            {
              '@type': 'Question',
              name: 'Do you deliver code changes or only PDF recommendation decks?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Unlike traditional agencies that only hand over theoretical PDFs, I implement technical recommendations directly in your codebase or CMS (React, Next.js, WordPress, Shopify, TypeScript).',
              },
            },
            {
              '@type': 'Question',
              name: 'How do you handle invoice billing and currency options?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Billing is handled transparently with formal tax compliant invoicing. International clients can settle in USD, EUR, or GBP, and clients in Morocco can pay via bank transfer in MAD.',
              },
            },
            {
              '@type': 'Question',
              name: 'How soon can we expect a positive return on our SEO investment?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Technical clean ups and Google indexation corrections often trigger visibility jumps within 3 to 6 weeks. Sustainable commercial top rankings and lead conversions compound solidly over 3 to 6 months.',
              },
            },
          ],
        },
      ],
    },
  },
  'blog-fr': {
    lang: 'fr',
    title: 'Blog SEO & Analyses Techniques Stratégiques · Guides',
    description:
      'Articles approfondis, décryptages d’algorithmes Google et retours d’expérience concrets pour bâtir une autorité organique pérenne, par Yassine Chouraichi.',
    canonical: 'https://www.yassinechouraichi.com/blog/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/blog/',
    alternateEn: 'https://www.yassinechouraichi.com/en/blog/',
    h1: 'Analyses Techniques & Stratégies d’Acquisition Google',
    heroDesc:
      'Articles approfondis, décryptages d’algorithmes Google et retours d’expérience concrets pour bâtir une autorité organique pérenne.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/blog/#webpage',
          url: 'https://www.yassinechouraichi.com/blog/',
          name: 'Blog & Analyses Stratégiques SEO | Yassine Chouraichi',
          inLanguage: 'fr',
        },
      ],
    },
  },
  'blog-en': {
    lang: 'en',
    title: 'SEO Blog & Search Growth Insights | Yassine Chouraichi',
    description:
      'Empirical SEO experiments, Core Web Vitals optimization, and enterprise architecture blueprints designed for scale, by Yassine Chouraichi.',
    canonical: 'https://www.yassinechouraichi.com/en/blog/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/blog/',
    alternateEn: 'https://www.yassinechouraichi.com/en/blog/',
    h1: 'Actionable Organic Growth & Engineering Blueprints',
    heroDesc:
      'Empirical SEO experiments, Core Web Vitals optimization, and enterprise architecture blueprints designed for scale.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/en/blog/#webpage',
          url: 'https://www.yassinechouraichi.com/en/blog/',
          name: 'Blog & Strategic SEO Resources | Yassine Chouraichi',
          inLanguage: 'en',
        },
      ],
    },
  },
  'privacy-policy-fr': {
    lang: 'fr',
    title: 'Politique de Confidentialité : Protection Données CNDP',
    description:
      'Politique de confidentialité officielle encadrant la collecte, le traitement et vos droits d’accès selon la Loi 09-08 marocaine (CNDP) et le RGPD européen.',
    canonical: 'https://www.yassinechouraichi.com/privacy-policy/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/privacy-policy/',
    alternateEn: 'https://www.yassinechouraichi.com/en/privacy-policy/',
    h1: 'Politique de Confidentialité et Protection des Données Personnelles',
    heroDesc: 'Cadre officiel régissant la collecte, le traitement et la protection de vos données personnelles en conformité avec le RGPD européen et la Loi marocaine 09-08 (CNDP).',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Politique de Confidentialité | Yassine Chouraichi',
      url: 'https://www.yassinechouraichi.com/privacy-policy/',
    },
  },
  'privacy-policy-en': {
    lang: 'en',
    title: 'Privacy Policy | Data Protection & GDPR | Yassine Chouraichi',
    description:
      'Transparent privacy policy detailing data processing, retention, international security, and user rights under GDPR and Moroccan Law 09-08.',
    canonical: 'https://www.yassinechouraichi.com/en/privacy-policy/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/privacy-policy/',
    alternateEn: 'https://www.yassinechouraichi.com/en/privacy-policy/',
    h1: 'Privacy Policy and Personal Data Governance',
    heroDesc: 'Comprehensive framework governing personal data protection in compliance with EU GDPR, UK GDPR, CCPA/CPRA, UAE Federal Decree Law 45/2021, and Moroccan Law 09-08.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Privacy Policy | Yassine Chouraichi',
      url: 'https://www.yassinechouraichi.com/en/privacy-policy/',
    },
  },
  'cookie-policy-fr': {
    lang: 'fr',
    title: 'Politique des Cookies : Gestion des Traceurs & RGPD',
    description:
      'Inventaire transparent des cookies et traceurs, conformité directive ePrivacy et centre de gestion des préférences utilisateurs.',
    canonical: 'https://www.yassinechouraichi.com/cookie-policy/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/cookie-policy/',
    alternateEn: 'https://www.yassinechouraichi.com/en/cookie-policy/',
    h1: 'Politique Relative aux Cookies et Traceurs',
    heroDesc: 'Inventaire transparent et guide de gestion des cookies, traceurs et stockage local en conformité avec le RGPD et la Loi marocaine 09-08.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Politique des Cookies | Yassine Chouraichi',
      url: 'https://www.yassinechouraichi.com/cookie-policy/',
    },
  },
  'cookie-policy-en': {
    lang: 'en',
    title: 'Cookie Policy : Tracker Inventory & Data Privacy Guide',
    description:
      'Comprehensive cookie inventory, session storage disclosure, Google Consent Mode v2, technical tracking mechanisms and direct preference management.',
    canonical: 'https://www.yassinechouraichi.com/en/cookie-policy/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/cookie-policy/',
    alternateEn: 'https://www.yassinechouraichi.com/en/cookie-policy/',
    h1: 'Cookie Policy and Tracking Technologies',
    heroDesc: 'Transparent inventory and management guidance for cookies and local storage under GDPR, ePrivacy Directive, and Moroccan Law 09-08.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Cookie Policy | Yassine Chouraichi',
      url: 'https://www.yassinechouraichi.com/en/cookie-policy/',
    },
  },
  'terms-fr': {
    lang: 'fr',
    title: 'Conditions Générales de Services & CGU | Yassine Chouraichi',
    description:
      'Conditions contractuelles régissant les prestations de conseil SEO, les livrables d’ingénierie web, l’obligation de moyens et la propriété intellectuelle.',
    canonical: 'https://www.yassinechouraichi.com/terms-and-conditions/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/terms-and-conditions/',
    alternateEn: 'https://www.yassinechouraichi.com/en/terms-and-conditions/',
    h1: 'Conditions Générales d’Utilisation et de Services',
    heroDesc: 'Cadre contractuel encadrant les missions de consulting SEO, d’ingénierie web, la cession des livrables et l’obligation de moyens.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Conditions Générales | Yassine Chouraichi',
      url: 'https://www.yassinechouraichi.com/terms-and-conditions/',
    },
  },
  'terms-en': {
    lang: 'en',
    title: 'Terms and Conditions | Legal Agreements · Y.CHOURAICHI',
    description:
      'Terms governing SEO consulting engagements, web development deliverables, obligation of means, intellectual property, and billing.',
    canonical: 'https://www.yassinechouraichi.com/en/terms-and-conditions/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/terms-and-conditions/',
    alternateEn: 'https://www.yassinechouraichi.com/en/terms-and-conditions/',
    h1: 'Terms and Conditions of Professional Services',
    heroDesc: 'Contractual framework governing consulting engagements, web engineering deliverables, and mutual obligations.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Terms & Conditions | Yassine Chouraichi',
      url: 'https://www.yassinechouraichi.com/en/terms-and-conditions/',
    },
  },
  'legal-notice-fr': {
    lang: 'fr',
    title: 'Mentions Légales : Éditeur & Hébergement · Y.CHOURAICHI',
    description:
      'Informations réglementaires obligatoires relatives à l’éditeur du site, son immatriculation, l’hébergeur et la direction de la publication.',
    canonical: 'https://www.yassinechouraichi.com/legal-notice/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/legal-notice/',
    alternateEn: 'https://www.yassinechouraichi.com/en/legal-notice/',
    h1: 'Mentions Légales et Renseignements Réglementaires',
    heroDesc: 'Informations légales obligatoires relatives à l’éditeur du site, son immatriculation et son hébergement.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Mentions Légales | Yassine Chouraichi',
      url: 'https://www.yassinechouraichi.com/legal-notice/',
    },
  },
  'legal-notice-en': {
    lang: 'en',
    title: 'Legal Notice & Imprint : Statutory Disclosure Guide',
    description:
      'Statutory disclosure regarding site ownership, professional registration, cloud hosting infrastructure, and publishing director.',
    canonical: 'https://www.yassinechouraichi.com/en/legal-notice/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/legal-notice/',
    alternateEn: 'https://www.yassinechouraichi.com/en/legal-notice/',
    h1: 'Legal Notice and Statutory Imprint',
    heroDesc: 'Mandatory legal disclosure regarding website ownership, corporate status, and cloud hosting infrastructure.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Legal Notice | Yassine Chouraichi',
      url: 'https://www.yassinechouraichi.com/en/legal-notice/',
    },
  },
  'accessibility-fr': {
    lang: 'fr',
    title: 'Déclaration d’Accessibilité : Normes Web WCAG 2.2 AA',
    description:
      'Engagement formel en matière d’accessibilité numérique, navigabilité clavier, compatibilité lecteurs d’écran et conformité WCAG 2.2 niveau AA.',
    canonical: 'https://www.yassinechouraichi.com/accessibility/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/accessibility/',
    alternateEn: 'https://www.yassinechouraichi.com/en/accessibility/',
    h1: 'Déclaration d’Accessibilité Numérique',
    heroDesc: 'Notre engagement officiel pour un web accessible à tous, conforme aux règles WCAG 2.2 niveau AA et à la norme EN 301 549.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Accessibilité | Yassine Chouraichi',
      url: 'https://www.yassinechouraichi.com/accessibility/',
    },
  },
  'accessibility-en': {
    lang: 'en',
    title: 'Accessibility Statement : WCAG 2.2 AA · Y.CHOURAICHI',
    description:
      'Formal accessibility commitment, keyboard navigability specifications, screen reader compliance, high-contrast support, and direct contact details.',
    canonical: 'https://www.yassinechouraichi.com/en/accessibility/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/accessibility/',
    alternateEn: 'https://www.yassinechouraichi.com/en/accessibility/',
    h1: 'Digital Accessibility Statement',
    heroDesc: 'Our formal commitment to digital inclusion, keyboard navigability, and WCAG 2.2 Level AA conformance.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Accessibility Statement | Yassine Chouraichi',
      url: 'https://www.yassinechouraichi.com/en/accessibility/',
    },
  },
  'privacy-requests-fr': {
    lang: 'fr',
    title: 'Exercice des Droits Personnels : Portail CNDP & RGPD',
    description:
      'Formulaire officiel et sécurisé pour exercer vos droits d’accès, de rectification, de suppression ou d’opposition sur vos données personnelles.',
    canonical: 'https://www.yassinechouraichi.com/privacy-requests/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/privacy-requests/',
    alternateEn: 'https://www.yassinechouraichi.com/en/privacy-requests/',
    h1: 'Portail d’Exercice des Droits Personnels',
    heroDesc: 'Portail sécurisé pour exercer vos droits d’accès, de rectification, d’effacement ou d’opposition au titre de la Loi 09-08 marocaine.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Exercice des Droits | Yassine Chouraichi',
      url: 'https://www.yassinechouraichi.com/privacy-requests/',
    },
  },
  'privacy-requests-en': {
    lang: 'en',
    title: 'Privacy Requests | Exercise Your Rights | Yassine Chouraichi',
    description:
      'Direct portal to submit data access, rectification, objection, or erasure requests under applicable international privacy laws.',
    canonical: 'https://www.yassinechouraichi.com/en/privacy-requests/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/privacy-requests/',
    alternateEn: 'https://www.yassinechouraichi.com/en/privacy-requests/',
    h1: 'Privacy Rights Request Portal',
    heroDesc: 'Data subject access request portal allowing you to exercise your statutory rights under international privacy laws.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Privacy Requests | Yassine Chouraichi',
      url: 'https://www.yassinechouraichi.com/en/privacy-requests/',
    },
  },
  'disclaimer-fr': {
    lang: 'fr',
    title: 'Avertissement Légal & Réalité SEO : Algorithmes Google',
    description:
      'Mise en garde professionnelle précisant l’obligation de moyens en SEO, la variabilité des moteurs IA et la portée des études de cas publiées.',
    canonical: 'https://www.yassinechouraichi.com/disclaimer/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/disclaimer/',
    alternateEn: 'https://www.yassinechouraichi.com/en/disclaimer/',
    h1: 'Avertissement et Limites de Responsabilité Professionnelle',
    heroDesc: 'Mise en garde professionnelle précisant les limites algorithmiques du référencement naturel et la portée des études de cas.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Avertissement Légal | Yassine Chouraichi',
      url: 'https://www.yassinechouraichi.com/disclaimer/',
    },
  },
  'disclaimer-en': {
    lang: 'en',
    title: 'Disclaimer & SEO Reality : Algorithmic Risk Guidance',
    description:
      'Professional disclosure clarifying search engine ranking limits, generative AI variations, and the historical nature of case studies.',
    canonical: 'https://www.yassinechouraichi.com/en/disclaimer/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/disclaimer/',
    alternateEn: 'https://www.yassinechouraichi.com/en/disclaimer/',
    h1: 'Professional SEO Disclaimer and Reality',
    heroDesc: 'Transparent professional disclosure clarifying search engine ranking limits and the legal scope of case studies.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Disclaimer | Yassine Chouraichi',
      url: 'https://www.yassinechouraichi.com/en/disclaimer/',
    },
  },
  'pricing-fr': {
    lang: 'fr',
    title: 'Tarifs SEO & Développement Web Maroc dès 1 500 DH · Devis',
    description:
      'Forfaits transparents SEO et création de site web au Maroc dès 1 500 DH. Simulateur de budget en direct, livrables inclus et devis personnalisé sous 24h.',
    canonical: 'https://www.yassinechouraichi.com/pricing/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/pricing/',
    alternateEn: 'https://www.yassinechouraichi.com/en/pricing/',
    h1: 'Tarifs SEO & Développement Web au Maroc : Forfaits Clairs et Simulateur',
    heroDesc:
      'Conseil SEO senior et développement web haute performance pour les entreprises au Maroc, en Europe, au Royaume-Uni, aux Émirats et aux États-Unis. Des forfaits sans frais dissimulés.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Product',
          image: 'https://www.yassinechouraichi.com/pages_componente/consulting-pricing/consulting-pricing-dashboard.webp',
          name: 'Forfaits SEO & Développement Web au Maroc',
          description: 'Forfaits transparents SEO et création de site web au Maroc dès 1 500 DH, avec simulateur budgétaire en direct et devis sous 24h.',
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: 'MAD',
            lowPrice: '1500',
            highPrice: '24000',
            offerCount: '6',
          },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': 'https://www.yassinechouraichi.com/pricing/#breadcrumb',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Accueil', item: 'https://www.yassinechouraichi.com/' },
            { '@type': 'ListItem', position: 2, name: 'Tarifs & Forfaits', item: 'https://www.yassinechouraichi.com/pricing/' },
          ],
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://www.yassinechouraichi.com/pricing/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Quels modes de paiement et devises acceptez-vous ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'La facturation est disponible en Dirhams marocains (MAD), Euros (EUR), Dollars (USD) et Livres Sterling (GBP) par virement bancaire, avec échéancier par jalons sur les projets web.',
              },
            },
            {
              '@type': 'Question',
              name: 'Le code source et le nom de domaine m’appartiennent-ils à 100 % ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Oui. Dès la livraison finale, vous détenez 100 % de la propriété intellectuelle du code source, de l’hébergement, du nom de domaine et de vos comptes Google Search Console et Analytics.',
              },
            },
          ],
        },
      ],
    },
  },
  'pricing-en': {
    lang: 'en',
    title: 'SEO & Web Development Pricing : Packages & Retainers',
    description:
      'Transparent pricing starting from 1,500 DH (~$150 / 140 €). Explore tailored monthly retainers, technical audits, and instant project cost estimation.',
    canonical: 'https://www.yassinechouraichi.com/en/pricing/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/pricing/',
    alternateEn: 'https://www.yassinechouraichi.com/en/pricing/',
    h1: 'Predictable Investments, Measurable Business Results.',
    heroDesc:
      'Senior SEO engineering and high-performance web development tailored for businesses in Morocco, the UK, the USA, the UAE, and the European Union. Transparent scopes with no hidden clauses.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Product',
          image: 'https://www.yassinechouraichi.com/Yassine_chouraichi_website.webp',
          name: 'SEO & Web Development Consulting',
          description: 'Transparent pricing starting from 1,500 DH ($150). Tailored retainers and technical audits.',
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: 'USD',
            lowPrice: '150',
            highPrice: '2500',
            offerCount: '6',
          },
        },
      ],
    },
  },
  'book-a-call-fr': {
    lang: 'fr',
    title: 'Réserver une Consultation Stratégique SEO Gratuite 30min',
    description:
      'Planifiez un entretien individuel offert de 30 minutes avec Yassine CHOURAICHI pour diagnostiquer vos freins de visibilité et définir votre plan d’action.',
    canonical: 'https://www.yassinechouraichi.com/book-a-call/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/book-a-call/',
    alternateEn: 'https://www.yassinechouraichi.com/en/book-a-call/',
    h1: 'Analysons Votre Plateforme et Définissons Vos Priorités Commerciales.',
    heroDesc:
      'Un échange stratégique individuel de 30 minutes avec Yassine CHOURAICHI. Diagnostic des freins de visibilité et plan d’action opérationnel.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Réserver une Consultation | Yassine Chouraichi',
      url: 'https://www.yassinechouraichi.com/book-a-call/',
    },
  },
  'book-a-call-en': {
    lang: 'en',
    title: 'Book a Free 30-Min Strategy Call | Yassine Chouraichi',
    description:
      'Schedule a free 30-minute one-on-one consultation with senior consultant Yassine CHOURAICHI to inspect your search performance and growth priorities.',
    canonical: 'https://www.yassinechouraichi.com/en/book-a-call/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/book-a-call/',
    alternateEn: 'https://www.yassinechouraichi.com/en/book-a-call/',
    h1: 'Let’s Inspect Your Platform and Define Your Growth Priorities.',
    heroDesc:
      'A focused, one-on-one strategic session directly with Yassine CHOURAICHI. We review your current traffic barriers, inspect technical bottlenecks, and map out concrete solutions.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Book a Consultation | Yassine Chouraichi',
      url: 'https://www.yassinechouraichi.com/en/book-a-call/',
    },
  },
  '404': {
    lang: 'fr',
    title: 'Page Introuvable (404) | Yassine Chouraichi',
    description: 'La page demandée est introuvable sur le domaine www.yassinechouraichi.com.',
    canonical: 'https://www.yassinechouraichi.com/',
    noindex: true,
    ogLocale: 'fr_FR',
    h1: 'Page Introuvable (404)',
    heroDesc: 'La page demandée n’existe pas ou a été déplacée.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: '404 Not Found',
    },
  },
};

/** Escapes a value for an HTML attribute or text node (keeps existing entities intact). */
export function escapeHtml(value: string): string {
  return String(value)
    .replace(/&(?!(?:amp|lt|gt|quot|apos|nbsp|#\d+|#x[0-9a-f]+);)/gi, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function transformHtmlForPage(html: string, pageKey: string, customCanonical?: string): string {
  const meta = PAGES_META[pageKey] || PAGES_META['home-fr'];
  const canonicalUrl = customCanonical || meta.canonical;

  let transformed = html;

  // 1. html lang
  transformed = transformed.replace(/<html\s+lang="[^"]*"/, `<html lang="${meta.lang}"`);

  // 2. title
  transformed = transformed.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`);

  // 3. meta description
  transformed = transformed.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`
  );

  // 3b. Robots Meta Tag (noindex for utility/404 pages, max-image-preview:large for all indexable pages)
  const robotsValue = meta.noindex
    ? 'noindex, follow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  if (transformed.includes('name="robots"')) {
    transformed = transformed.replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/,
      `<meta name="robots" content="${robotsValue}" />`
    );
  } else {
    transformed = transformed.replace(
      '</head>',
      `  <meta name="robots" content="${robotsValue}" />\n</head>`
    );
  }

  // 4. canonical
  transformed = transformed.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${canonicalUrl}" />`
  );

  // 4b. Hreflang alternates
  if (meta.alternateFr) {
    transformed = transformed.replace(
      /<link\s+rel="alternate"\s+hreflang="fr"\s+href="[^"]*"\s*\/?>/,
      `<link rel="alternate" hreflang="fr" href="${meta.alternateFr}" />`
    );
  }
  if (meta.alternateEn) {
    transformed = transformed.replace(
      /<link\s+rel="alternate"\s+hreflang="en"\s+href="[^"]*"\s*\/?>/,
      `<link rel="alternate" hreflang="en" href="${meta.alternateEn}" />`
    );
  }
  if (meta.alternateFr) {
    transformed = transformed.replace(
      /<link\s+rel="alternate"\s+hreflang="x-default"\s+href="[^"]*"\s*\/?>/,
      `<link rel="alternate" hreflang="x-default" href="${meta.alternateFr}" />`
    );
  }

  // 4b'. The 404 page is served for every unknown URL: it must not claim to be the homepage.
  if (pageKey === '404') {
    transformed = transformed
      .replace(/\s*<link\s+rel="canonical"[^>]*>/g, '')
      .replace(/\s*<link\s+rel="alternate"\s+hreflang="[^"]*"[^>]*>/g, '')
      .replace(/\s*<meta\s+property="og:url"[^>]*>/g, '');
  }

  // 4c. Route-Specific LCP Image Preload
  const preloadHero = HERO_PRELOAD_MAP[pageKey];
  const preloadBlockRegex = /(?:<!-- Preload Hero LCP Image[^\n]*-->\s*)?<link\s+rel="preload"\s+as="image"[\s\S]*?media="\(min-width: 641px\)"\s*\/?>\s*<link\s+rel="preload"\s+as="image"[\s\S]*?media="\(max-width: 640px\)"\s*\/?>/;
  if (preloadHero) {
    const newPreloadHtml = `<!-- Preload Hero LCP Image for instant discovery & sub-second render -->
    <link
      rel="preload"
      as="image"
      href="${preloadHero.desktop}"${
        HERO_IMAGE_VARIANTS[preloadHero.desktop]
          ? `
      imagesrcset="${HERO_IMAGE_VARIANTS[preloadHero.desktop].variant} 768w, ${preloadHero.desktop} ${HERO_IMAGE_VARIANTS[preloadHero.desktop].width}w"
      imagesizes="${HERO_IMAGE_SIZES}"`
          : ''
      }
      type="image/webp"
      fetchpriority="high"
      media="(min-width: 641px)"
    />
    <link
      rel="preload"
      as="image"
      href="${preloadHero.mobile}"
      type="image/webp"
      fetchpriority="high"
      media="(max-width: 640px)"
    />`;
    transformed = transformed.replace(preloadBlockRegex, newPreloadHtml);
  } else {
    // Non-hero pages (legal, compliance, 404): remove image preload entirely to save mobile bandwidth
    transformed = transformed.replace(preloadBlockRegex, '');
  }



  // 5. OpenGraph & Per-Page Media
  const pageMedia = getRouteMediaLocalized(pageKey, meta.lang);
  transformed = transformed.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`
  );
  transformed = transformed.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`
  );
  transformed = transformed.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:url" content="${canonicalUrl}" />`
  );
  transformed = transformed.replace(
    /<meta\s+property="og:locale"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:locale" content="${meta.ogLocale}" />`
  );
  transformed = transformed.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:image" content="${escapeHtml(pageMedia.url)}" />`
  );
  transformed = transformed.replace(
    /<meta\s+property="og:image:width"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:image:width" content="${pageMedia.width}" />`
  );
  transformed = transformed.replace(
    /<meta\s+property="og:image:height"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:image:height" content="${pageMedia.height}" />`
  );
  transformed = transformed.replace(
    /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:image:alt" content="${escapeHtml(pageMedia.alt)}" />`
  );

  // 6. Twitter
  transformed = transformed.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`
  );
  transformed = transformed.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`
  );
  transformed = transformed.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:image" content="${escapeHtml(pageMedia.url)}" />`
  );
  transformed = transformed.replace(
    /<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:image:alt" content="${escapeHtml(pageMedia.alt)}" />`
  );

  // 7. Schema.org JSON-LD (enriched with ImageObject, primaryImageOfPage, thumbnailUrl, entity images & raster logo)
  const enrichedJsonLd = enrichJsonLdWithMedia(meta.jsonLd as Record<string, any>, {
    pageKey,
    canonicalUrl,
    lang: meta.lang,
    title: meta.title,
    description: meta.description,
  });
  const newJsonLd = JSON.stringify(enrichedJsonLd, null, 2);
  transformed = transformed.replace(
    /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">\n${newJsonLd}\n    </script>`
  );

  // 8. Semantic Hero HTML skeleton inside <div id="root"> for instant FCP/LCP (< 400ms) + crawlable internal link architecture + semantic <noscript>
  const cleanH1 = meta.h1.replace(/<[^>]+>/g, '').trim();
  const navHomeUrl = meta.lang === 'en' ? '/en/' : '/';
  const navBookUrl = meta.lang === 'en' ? '/en/book-a-call/' : '/book-a-call/';
  const navPricingUrl = meta.lang === 'en' ? '/en/pricing/' : '/pricing/';
  const badgeText = meta.lang === 'en' ? 'Available for Senior Engagements' : 'Disponible pour Missions Stratégiques';
  const ctaPrimary = meta.lang === 'en' ? 'Schedule Consultation' : 'Planifier un Échange';
  const ctaSecondary = meta.lang === 'en' ? 'View Pricing' : 'Découvrir les Tarifs';

  const isHome = pageKey === 'home-fr' || pageKey === 'home-en';
  const isWebDev = pageKey === 'web-development-fr' || pageKey === 'web-development-en';
  let breadcrumbHtml = '';
  if (!isHome) {
    if (isWebDev) {
      breadcrumbHtml = `
      <nav aria-label="${meta.lang === 'en' ? 'Breadcrumb' : "Fil d'ariane"}" class="mb-6 text-xs text-[#525650]">
        <ol class="flex items-center gap-2 flex-wrap">
          <li><a href="${navHomeUrl}" class="hover:text-[#171916] transition-colors">${meta.lang === 'en' ? 'Home' : 'Accueil'}</a></li>
          <li aria-hidden="true" class="text-[#6E736B]">/</li>
          <li class="text-[#276A3C] font-semibold">${meta.lang === 'en' ? 'Web Development Services' : 'Création de Site Web Maroc'}</li>
        </ol>
      </nav>`;
    } else if (pageKey.startsWith('web-dev-')) {
      const hubUrl = meta.lang === 'en' ? '/en/web-development/' : '/web-development/';
      const hubName = meta.lang === 'en' ? 'Web Development Services' : 'Création de Site Web Maroc';
      breadcrumbHtml = `
      <nav aria-label="${meta.lang === 'en' ? 'Breadcrumb' : "Fil d'ariane"}" class="mb-6 text-xs text-[#525650]">
        <ol class="flex items-center gap-2 flex-wrap">
          <li><a href="${navHomeUrl}" class="hover:text-[#171916] transition-colors">${meta.lang === 'en' ? 'Home' : 'Accueil'}</a></li>
          <li aria-hidden="true" class="text-[#6E736B]">/</li>
          <li><a href="${hubUrl}" class="hover:text-[#171916] transition-colors">${hubName}</a></li>
          <li aria-hidden="true" class="text-[#6E736B]">/</li>
          <li class="text-[#276A3C] font-semibold">${escapeHtml(cleanH1)}</li>
        </ol>
      </nav>`;
    } else {
      breadcrumbHtml = `
      <nav aria-label="${meta.lang === 'en' ? 'Breadcrumb' : "Fil d'ariane"}" class="mb-6 text-xs text-[#525650]">
        <ol class="flex items-center gap-2 flex-wrap">
          <li><a href="${navHomeUrl}" class="hover:text-[#171916] transition-colors">${meta.lang === 'en' ? 'Home' : 'Accueil'}</a></li>
          <li aria-hidden="true" class="text-[#6E736B]">/</li>
          <li><a href="${meta.lang === 'en' ? '/en/seo/' : '/seo/'}" class="hover:text-[#171916] transition-colors">${meta.lang === 'en' ? 'SEO Services' : 'Services SEO'}</a></li>
          <li aria-hidden="true" class="text-[#6E736B]">/</li>
          <li class="text-[#276A3C] font-semibold">${escapeHtml(cleanH1.split(":")[0].trim())}</li>
        </ol>
      </nav>`;
    }
  }

  const footerServices = meta.lang === 'en' ? [
    { title: 'Web Development Services Morocco', url: '/en/web-development/' },
    { title: 'Local SEO Services', url: '/en/seo/local-seo/' },
    { title: 'Technical SEO Consulting', url: '/en/seo/technical-seo/' },
    { title: 'Comprehensive SEO Auditing', url: '/en/seo/seo-audit/' },
    { title: 'Ecommerce SEO Optimization', url: '/en/seo/ecommerce-seo/' },
    { title: 'International SEO Strategy', url: '/en/seo/international-seo/' },
    { title: 'Keyword Research & Content', url: '/en/seo/keyword-research-content/' },
    { title: 'Generative Engine Optimization (GEO)', url: '/en/seo/geo-ai-search/' },
    { title: 'SEO Services Morocco', url: '/en/seo/seo-morocco/' },
    { title: 'SEO Consulting Pricing', url: '/en/seo/consulting-pricing/' },
    { title: 'All SEO Services', url: '/en/seo/' }
  ] : [
    { title: 'Création de Site Web Maroc', url: '/web-development/' },
    { title: 'SEO Local au Maroc', url: '/seo/referencement-local/' },
    { title: 'SEO Technique & Web Performance', url: '/seo/referencement-technique/' },
    { title: 'Audit SEO Approfondi', url: '/seo/audit-seo/' },
    { title: 'SEO E-Commerce & Ventes', url: '/seo/seo-ecommerce/' },
    { title: 'SEO International & Export', url: '/seo/seo-international/' },
    { title: 'Recherche de Mots-Clés & Contenu', url: '/seo/recherche-mots-cles-contenu/' },
    { title: 'GEO & Optimisation Moteurs IA', url: '/seo/geo-recherche-ia/' },
    { title: 'Référencement Naturel Maroc', url: '/seo/seo-maroc/' },
    { title: 'Tarifs Consultant SEO', url: '/seo/tarifs-consultant-seo/' },
    { title: 'Tous les Services SEO', url: '/seo/' }
  ];

  const footerLegal = meta.lang === 'en' ? [
    { title: 'Pricing & Retainers', url: '/en/pricing/' },
    { title: 'Book a Strategy Call', url: '/en/book-a-call/' },
    { title: 'Engineering Blog', url: '/en/blog/' },
    { title: 'Privacy Policy', url: '/en/privacy-policy/' },
    { title: 'Cookie Policy', url: '/en/cookie-policy/' },
    { title: 'Terms & Conditions', url: '/en/terms-and-conditions/' },
    { title: 'Legal Notice & Imprint', url: '/en/legal-notice/' },
    { title: 'Accessibility Statement', url: '/en/accessibility/' },
    { title: 'Disclaimer', url: '/en/disclaimer/' }
  ] : [
    { title: 'Tarifs & Forfaits SEO', url: '/pricing/' },
    { title: 'Réserver un Appel Stratégique', url: '/book-a-call/' },
    { title: 'Blog & Études Techniques', url: '/blog/' },
    { title: 'Politique de Confidentialité', url: '/privacy-policy/' },
    { title: 'Politique des Cookies', url: '/cookie-policy/' },
    { title: 'Conditions Générales de Vente', url: '/terms-and-conditions/' },
    { title: 'Mentions Légales', url: '/legal-notice/' },
    { title: 'Déclaration d’Accessibilité', url: '/accessibility/' },
    { title: 'Avertissement Légal', url: '/disclaimer/' }
  ];

  const serviceLinksHtml = footerServices.map(s => `<li><a href="${s.url}" class="hover:text-[#171916] transition-colors">${escapeHtml(s.title)}</a></li>`).join('');
  const legalLinksHtml = footerLegal.map(s => `<li><a href="${s.url}" class="hover:text-[#171916] transition-colors">${escapeHtml(s.title)}</a></li>`).join('');

  const staticFooterHtml = `<footer class="w-full border-t border-[#E8EAE5] bg-white py-12 text-sm text-[#525650]"><div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"><div><p class="font-bold text-base text-[#171916] mb-3">Yassine CHOURAICHI</p><p class="text-xs leading-relaxed max-w-sm mb-4">${escapeHtml(meta.heroDesc)}</p><p class="text-xs text-[#6E736B]">© ${new Date().getFullYear()} Yassine Chouraichi. ${meta.lang === 'en' ? 'All rights reserved.' : 'Tous droits réservés.'}</p></div><div><p class="font-semibold text-xs uppercase tracking-wider text-[#171916] mb-3">${meta.lang === 'en' ? 'Expertise &amp; SEO Solutions' : 'Expertise &amp; Solutions SEO'}</p><ul class="space-y-2 text-xs">${serviceLinksHtml}</ul></div><div><p class="font-semibold text-xs uppercase tracking-wider text-[#171916] mb-3">${meta.lang === 'en' ? 'Navigation &amp; Compliance' : 'Navigation &amp; Conformité'}</p><ul class="space-y-2 text-xs">${legalLinksHtml}</ul></div></div></footer>`;

  const cleanRootWithNoscript = `<div id="root"><div class="min-h-screen bg-[#FAFAF8] text-[#171916] flex flex-col font-sans"><header class="w-full border-b border-[#E8EAE5] bg-white/80 backdrop-blur-md sticky top-0 z-50"><div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between"><a href="${navHomeUrl}" class="flex items-center gap-2"><span class="font-bold text-lg sm:text-xl tracking-tight text-[#171916]">Y.CHOURAICHI</span><span class="text-xs px-2 py-0.5 rounded-full bg-[#F0F2ED] text-[#525650] font-medium hidden sm:inline-block">SEO Specialist</span></a><div class="flex items-center gap-3"><a href="${navBookUrl}" class="inline-flex items-center px-4 py-2 text-xs font-semibold rounded-lg bg-[#92CC64] text-[#171916] hover:bg-[#82BC54] transition-colors">${meta.lang === 'en' ? 'Book a Call' : 'Réserver un Appel'}</a></div></div></header><main class="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-20 w-full">${breadcrumbHtml}<div class="max-w-3xl"><div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F0F2ED] text-[#3D403A] text-xs font-semibold mb-6"><span class="w-2 h-2 rounded-full bg-[#92CC64]"></span><span>${badgeText}</span></div><h1 class="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-[#171916] tracking-tight leading-[1.1] mb-6">${escapeHtml(cleanH1)}</h1><p class="text-base sm:text-lg text-[#525650] leading-relaxed mb-8 max-w-2xl">${escapeHtml(meta.heroDesc)}</p><div class="flex flex-wrap items-center gap-4"><a href="${navBookUrl}" class="inline-flex items-center px-6 py-3 rounded-lg bg-[#171916] text-white text-sm font-semibold shadow-sm hover:bg-[#2A2E28] transition-colors">${ctaPrimary}</a><a href="${navPricingUrl}" class="inline-flex items-center px-6 py-3 rounded-lg border border-[#D5D8D0] bg-white text-[#171916] text-sm font-semibold hover:bg-[#F7F8F5] transition-colors">${ctaSecondary}</a></div></div></main>${staticFooterHtml}</div></div>
    <noscript>
      <div style="padding: 20px; max-width: 1200px; margin: 0 auto; color: #525650;">
        <p style="font-weight: bold; font-size: 1.125rem; margin-bottom: 8px;">Yassine CHOURAICHI — SEO Specialist</p>
        <p>${escapeHtml(meta.heroDesc)}</p>
      </div>
    </noscript>`;

  transformed = transformed.replace(
    /<div id="root">[\s\S]*?<\/noscript>/,
    cleanRootWithNoscript
  );

  return transformed;
}

export const REDIRECT_MAP: Record<string, string> = {
  // 1. Language Root Directives
  '/fr': '/',
  '/fr/': '/',
  '/fr/seo': '/seo/',
  '/fr/seo/': '/seo/',
  '/fr/web-development': '/web-development/',
  '/fr/web-development/': '/web-development/',
  '/creation-site-web': '/web-development/',
  '/creation-site-web/': '/web-development/',
  '/creation-de-site-web': '/web-development/',
  '/creation-de-site-web/': '/web-development/',

  // 2. Core Service & Conversion Aliases
  '/services': '/seo/',
  '/services/': '/seo/',
  '/en/services': '/en/seo/',
  '/en/services/': '/en/seo/',
  '/consultant-seo': '/seo/',
  '/consultant-seo/': '/seo/',
  '/en/consultant-seo': '/en/seo/',
  '/en/consultant-seo/': '/en/seo/',
  '/tarifs': '/pricing/',
  '/tarifs/': '/pricing/',
  '/en/tarifs': '/en/pricing/',
  '/en/tarifs/': '/en/pricing/',
  '/fr/pricing': '/pricing/',
  '/fr/pricing/': '/pricing/',
  '/web-development/pricing': '/pricing/#web',
  '/web-development/pricing/': '/pricing/#web',
  '/en/web-development/pricing': '/en/pricing/#web',
  '/en/web-development/pricing/': '/en/pricing/#web',
  '/fr/web-development/pricing': '/pricing/#web',
  '/fr/web-development/pricing/': '/pricing/#web',
  '/fr/book-a-call': '/book-a-call/',
  '/fr/book-a-call/': '/book-a-call/',
  '/contact': '/#contact',
  '/contact/': '/#contact',
  '/en/contact': '/en/#contact',
  '/en/contact/': '/en/#contact',

  // 3. Mother Page Aliases
  '/local-seo': '/seo/referencement-local/',
  '/local-seo/': '/seo/referencement-local/',
  '/referencement-local': '/seo/referencement-local/',
  '/referencement-local/': '/seo/referencement-local/',
  '/seo/local-seo': '/seo/referencement-local/',
  '/seo/local-seo/': '/seo/referencement-local/',
  '/fr/seo/local-seo': '/seo/referencement-local/',
  '/fr/seo/local-seo/': '/seo/referencement-local/',
  '/fr/seo/referencement-local': '/seo/referencement-local/',
  '/fr/seo/referencement-local/': '/seo/referencement-local/',

  '/technical-seo': '/seo/referencement-technique/',
  '/technical-seo/': '/seo/referencement-technique/',
  '/referencement-technique': '/seo/referencement-technique/',
  '/referencement-technique/': '/seo/referencement-technique/',
  '/seo/technical-seo': '/seo/referencement-technique/',
  '/seo/technical-seo/': '/seo/referencement-technique/',
  '/fr/seo/technical-seo': '/seo/referencement-technique/',
  '/fr/seo/technical-seo/': '/seo/referencement-technique/',
  '/fr/seo/referencement-technique': '/seo/referencement-technique/',
  '/fr/seo/referencement-technique/': '/seo/referencement-technique/',

  '/audit-seo': '/seo/audit-seo/',
  '/audit-seo/': '/seo/audit-seo/',
  '/seo-audit': '/seo/audit-seo/',
  '/seo-audit/': '/seo/audit-seo/',
  '/seo/seo-audit': '/seo/audit-seo/',
  '/seo/seo-audit/': '/seo/audit-seo/',
  '/fr/seo/seo-audit': '/seo/audit-seo/',
  '/fr/seo/seo-audit/': '/seo/audit-seo/',
  '/fr/seo/audit-seo': '/seo/audit-seo/',
  '/fr/seo/audit-seo/': '/seo/audit-seo/',

  '/ecommerce-seo': '/seo/seo-ecommerce/',
  '/ecommerce-seo/': '/seo/seo-ecommerce/',
  '/seo/ecommerce-seo': '/seo/seo-ecommerce/',
  '/seo/ecommerce-seo/': '/seo/seo-ecommerce/',
  '/fr/seo/ecommerce-seo': '/seo/seo-ecommerce/',
  '/fr/seo/ecommerce-seo/': '/seo/seo-ecommerce/',
  '/fr/seo/seo-ecommerce': '/seo/seo-ecommerce/',
  '/fr/seo/seo-ecommerce/': '/seo/seo-ecommerce/',

  '/international-seo': '/seo/seo-international/',
  '/international-seo/': '/seo/seo-international/',
  '/seo/international-seo': '/seo/seo-international/',
  '/seo/international-seo/': '/seo/seo-international/',
  '/fr/seo/international-seo': '/seo/seo-international/',
  '/fr/seo/international-seo/': '/seo/seo-international/',
  '/fr/seo/seo-international': '/seo/seo-international/',
  '/fr/seo/seo-international/': '/seo/seo-international/',

  '/seo/keyword-research-content': '/seo/recherche-mots-cles-contenu/',
  '/seo/keyword-research-content/': '/seo/recherche-mots-cles-contenu/',
  '/fr/seo/keyword-research-content': '/seo/recherche-mots-cles-contenu/',
  '/fr/seo/keyword-research-content/': '/seo/recherche-mots-cles-contenu/',
  '/fr/seo/recherche-mots-cles-contenu': '/seo/recherche-mots-cles-contenu/',
  '/fr/seo/recherche-mots-cles-contenu/': '/seo/recherche-mots-cles-contenu/',

  '/geo-ai-search': '/seo/geo-recherche-ia/',
  '/geo-ai-search/': '/seo/geo-recherche-ia/',
  '/seo/geo-ai-search': '/seo/geo-recherche-ia/',
  '/seo/geo-ai-search/': '/seo/geo-recherche-ia/',
  '/fr/seo/geo-ai-search': '/seo/geo-recherche-ia/',
  '/fr/seo/geo-ai-search/': '/seo/geo-recherche-ia/',
  '/fr/seo/geo-recherche-ia': '/seo/geo-recherche-ia/',
  '/fr/seo/geo-recherche-ia/': '/seo/geo-recherche-ia/',

  '/seo/consulting-pricing': '/seo/tarifs-consultant-seo/',
  '/seo/consulting-pricing/': '/seo/tarifs-consultant-seo/',
  '/fr/seo/consulting-pricing': '/seo/tarifs-consultant-seo/',
  '/fr/seo/consulting-pricing/': '/seo/tarifs-consultant-seo/',
  '/fr/seo/tarifs-consultant-seo': '/seo/tarifs-consultant-seo/',
  '/fr/seo/tarifs-consultant-seo/': '/seo/tarifs-consultant-seo/',

  '/fr/seo/seo-maroc': '/seo/seo-maroc/',
  '/fr/seo/seo-maroc/': '/seo/seo-maroc/',
  '/en/seo/seo-maroc': '/en/seo/seo-morocco/',
  '/en/seo/seo-maroc/': '/en/seo/seo-morocco/',

  // 4. Legal & Compliance Aliases
  '/terms': '/terms-and-conditions/',
  '/terms/': '/terms-and-conditions/',
  '/en/terms': '/en/terms-and-conditions/',
  '/en/terms/': '/en/terms-and-conditions/',
  '/conditions-generales': '/terms-and-conditions/',
  '/conditions-generales/': '/terms-and-conditions/',

  '/privacy': '/privacy-policy/',
  '/privacy/': '/privacy-policy/',
  '/en/privacy': '/en/privacy-policy/',
  '/en/privacy/': '/en/privacy-policy/',
  '/politique-de-confidentialite': '/privacy-policy/',
  '/politique-de-confidentialite/': '/privacy-policy/',

  '/cookies': '/cookie-policy/',
  '/cookies/': '/cookie-policy/',
  '/en/cookies': '/en/cookie-policy/',
  '/en/cookies/': '/en/cookie-policy/',
  '/politique-des-cookies': '/cookie-policy/',
  '/politique-des-cookies/': '/cookie-policy/',

  '/mentions-legales': '/legal-notice/',
  '/mentions-legales/': '/legal-notice/',
  '/en/mentions-legales': '/en/legal-notice/',
  '/en/mentions-legales/': '/en/legal-notice/',

  '/accessibilite': '/accessibility/',
  '/accessibilite/': '/accessibility/',
  '/en/accessibilite': '/en/accessibility/',
  '/en/accessibilite/': '/en/accessibility/',

  '/exercice-des-droits': '/privacy-requests/',
  '/exercice-des-droits/': '/privacy-requests/',

  '/avertissement': '/disclaimer/',
  '/avertissement/': '/disclaimer/',
};

export function seoPrerenderPlugin(): Plugin {
  const handleRedirects = (req: any, res: any, next: () => void) => {
    if (req.url) {
      const cleanUrl = req.url.split('?')[0];
      const target = REDIRECT_MAP[cleanUrl];
      if (target) {
        const query = req.url.includes('?') ? '?' + req.url.split('?')[1] : '';
        res.writeHead(301, {
          Location: target + query,
          'Content-Type': 'text/html; charset=utf-8',
        });
        res.end(`<!DOCTYPE html><html><head><meta http-equiv="refresh" content="0; url=${target}"><title>301 Moved Permanently</title></head><body>Moved to <a href="${target}">${target}</a></body></html>`);
        return;
      }
    }
    next();
  };

  return {
    name: 'vite-seo-prerender',
    configureServer(server) {
      server.middlewares.use(handleRedirects);
      server.middlewares.use((req, _res, next) => {
        if (req.url) {
          const urlPath = req.url.split('?')[0].replace(/\/+$/, '') || '/';
          const routesToRewrite = [
            '/',
            '/fr',
            '/en',
            '/web-development',
            '/fr/web-development',
            '/en/web-development',
            '/creation-site-web',
            '/seo',
            '/fr/seo',
            '/en/seo',
            // Localized French Routes
            '/seo/referencement-local',
            '/fr/seo/referencement-local',
            '/seo/referencement-technique',
            '/fr/seo/referencement-technique',
            '/seo/audit-seo',
            '/fr/seo/audit-seo',
            '/seo/seo-ecommerce',
            '/fr/seo/seo-ecommerce',
            '/seo/seo-international',
            '/fr/seo/seo-international',
            '/seo/recherche-mots-cles-contenu',
            '/fr/seo/recherche-mots-cles-contenu',
            '/seo/geo-recherche-ia',
            '/fr/seo/geo-recherche-ia',
            '/seo/seo-maroc',
            '/fr/seo/seo-maroc',
            '/seo/tarifs-consultant-seo',
            '/fr/seo/tarifs-consultant-seo',

            // English Routes
            '/en/seo/local-seo',
            '/en/seo/technical-seo',
            '/en/seo/seo-audit',
            '/en/seo/ecommerce-seo',
            '/en/seo/international-seo',
            '/en/seo/keyword-research-content',
            '/en/seo/geo-ai-search',
            '/en/seo/seo-morocco',
            '/en/seo/consulting-pricing',

            // Legacy paths (kept for middleware rewrite fallback)
            '/seo/local-seo',
            '/fr/seo/local-seo',
            '/seo/technical-seo',
            '/fr/seo/technical-seo',
            '/seo/seo-audit',
            '/fr/seo/seo-audit',
            '/seo/ecommerce-seo',
            '/fr/seo/ecommerce-seo',
            '/seo/international-seo',
            '/fr/seo/international-seo',
            '/seo/keyword-research-content',
            '/fr/seo/keyword-research-content',
            '/seo/geo-ai-search',
            '/fr/seo/geo-ai-search',
            '/en/seo/seo-maroc',
            '/seo/consulting-pricing',
            '/fr/seo/consulting-pricing',
            '/blog',
            '/fr/blog',
            '/en/blog',
            '/privacy-policy',
            '/en/privacy-policy',
            '/cookie-policy',
            '/en/cookie-policy',
            '/terms-and-conditions',
            '/en/terms-and-conditions',
            '/legal-notice',
            '/en/legal-notice',
            '/accessibility',
            '/en/accessibility',
            '/privacy-requests',
            '/en/privacy-requests',
            '/disclaimer',
            '/en/disclaimer',
            '/pricing',
            '/fr/pricing',
            '/en/pricing',
            '/book-a-call',
            '/fr/book-a-call',
            '/en/book-a-call',
          ];
          if (routesToRewrite.includes(urlPath)) {
            req.url = '/index.html' + (req.url.includes('?') ? '?' + req.url.split('?')[1] : '');
          }
        }
        next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use(handleRedirects);
    },
    transformIndexHtml(html, ctx) {
      const originalUrl = (ctx.originalUrl || ctx.path || '/').replace(/\/+$/, '') || '/';
      if (originalUrl === '/en/web-development') return transformHtmlForPage(html, 'web-development-en');
      if (originalUrl === '/web-development' || originalUrl === '/fr/web-development' || originalUrl === '/creation-site-web') return transformHtmlForPage(html, 'web-development-fr');
      if (originalUrl === '/en/seo') return transformHtmlForPage(html, 'seo-en');
      if (originalUrl === '/seo' || originalUrl === '/fr/seo') return transformHtmlForPage(html, 'seo-fr');
      // Localized French & English Mother Pages
      if (originalUrl === '/en/seo/local-seo') return transformHtmlForPage(html, 'local-seo-en');
      if (originalUrl === '/seo/referencement-local' || originalUrl === '/fr/seo/referencement-local' || originalUrl === '/seo/local-seo' || originalUrl === '/fr/seo/local-seo') return transformHtmlForPage(html, 'local-seo-fr');
      
      if (originalUrl === '/en/seo/technical-seo') return transformHtmlForPage(html, 'technical-seo-en');
      if (originalUrl === '/seo/referencement-technique' || originalUrl === '/fr/seo/referencement-technique' || originalUrl === '/seo/technical-seo' || originalUrl === '/fr/seo/technical-seo') return transformHtmlForPage(html, 'technical-seo-fr');
      
      if (originalUrl === '/en/seo/seo-audit') return transformHtmlForPage(html, 'seo-audit-en');
      if (originalUrl === '/seo/audit-seo' || originalUrl === '/fr/seo/audit-seo' || originalUrl === '/seo/seo-audit' || originalUrl === '/fr/seo/seo-audit') return transformHtmlForPage(html, 'seo-audit-fr');
      
      if (originalUrl === '/en/seo/ecommerce-seo') return transformHtmlForPage(html, 'ecommerce-seo-en');
      if (originalUrl === '/seo/seo-ecommerce' || originalUrl === '/fr/seo/seo-ecommerce' || originalUrl === '/seo/ecommerce-seo' || originalUrl === '/fr/seo/ecommerce-seo') return transformHtmlForPage(html, 'ecommerce-seo-fr');
      
      if (originalUrl === '/en/seo/international-seo') return transformHtmlForPage(html, 'international-seo-en');
      if (originalUrl === '/seo/seo-international' || originalUrl === '/fr/seo/seo-international' || originalUrl === '/seo/international-seo' || originalUrl === '/fr/seo/international-seo') return transformHtmlForPage(html, 'international-seo-fr');
      
      if (originalUrl === '/en/seo/keyword-research-content') return transformHtmlForPage(html, 'keyword-research-en');
      if (originalUrl === '/seo/recherche-mots-cles-contenu' || originalUrl === '/fr/seo/recherche-mots-cles-contenu' || originalUrl === '/seo/keyword-research-content' || originalUrl === '/fr/seo/keyword-research-content') return transformHtmlForPage(html, 'keyword-research-fr');
      
      if (originalUrl === '/en/seo/geo-ai-search') return transformHtmlForPage(html, 'geo-ai-en');
      if (originalUrl === '/seo/geo-recherche-ia' || originalUrl === '/fr/seo/geo-recherche-ia' || originalUrl === '/seo/geo-ai-search' || originalUrl === '/fr/seo/geo-ai-search') return transformHtmlForPage(html, 'geo-ai-fr');
      
      if (originalUrl === '/en/seo/seo-morocco' || originalUrl === '/en/seo/seo-maroc') return transformHtmlForPage(html, 'seo-maroc-en');
      if (originalUrl === '/seo/seo-maroc' || originalUrl === '/fr/seo/seo-maroc') return transformHtmlForPage(html, 'seo-maroc-fr');
      
      if (originalUrl === '/en/seo/consulting-pricing') return transformHtmlForPage(html, 'consulting-pricing-en');
      if (originalUrl === '/seo/tarifs-consultant-seo' || originalUrl === '/fr/seo/tarifs-consultant-seo' || originalUrl === '/seo/consulting-pricing' || originalUrl === '/fr/seo/consulting-pricing') return transformHtmlForPage(html, 'consulting-pricing-fr');
      if (originalUrl === '/en/blog') return transformHtmlForPage(html, 'blog-en');
      if (originalUrl === '/blog' || originalUrl === '/fr/blog') return transformHtmlForPage(html, 'blog-fr');

      // Legal pages
      if (originalUrl === '/en/privacy-policy') return transformHtmlForPage(html, 'privacy-policy-en');
      if (originalUrl === '/privacy-policy') return transformHtmlForPage(html, 'privacy-policy-fr');
      if (originalUrl === '/en/cookie-policy') return transformHtmlForPage(html, 'cookie-policy-en');
      if (originalUrl === '/cookie-policy') return transformHtmlForPage(html, 'cookie-policy-fr');
      if (originalUrl === '/en/terms-and-conditions') return transformHtmlForPage(html, 'terms-en');
      if (originalUrl === '/terms-and-conditions') return transformHtmlForPage(html, 'terms-fr');
      if (originalUrl === '/en/legal-notice') return transformHtmlForPage(html, 'legal-notice-en');
      if (originalUrl === '/legal-notice') return transformHtmlForPage(html, 'legal-notice-fr');
      if (originalUrl === '/en/accessibility') return transformHtmlForPage(html, 'accessibility-en');
      if (originalUrl === '/accessibility') return transformHtmlForPage(html, 'accessibility-fr');
      if (originalUrl === '/en/privacy-requests') return transformHtmlForPage(html, 'privacy-requests-en');
      if (originalUrl === '/privacy-requests') return transformHtmlForPage(html, 'privacy-requests-fr');
      if (originalUrl === '/en/disclaimer') return transformHtmlForPage(html, 'disclaimer-en');
      if (originalUrl === '/disclaimer') return transformHtmlForPage(html, 'disclaimer-fr');

      // Central Conversion Routes
      if (originalUrl === '/en/pricing') return transformHtmlForPage(html, 'pricing-en');
      if (originalUrl === '/pricing' || originalUrl === '/fr/pricing') return transformHtmlForPage(html, 'pricing-fr');
      if (originalUrl === '/en/book-a-call') return transformHtmlForPage(html, 'book-a-call-en');
      if (originalUrl === '/book-a-call' || originalUrl === '/fr/book-a-call') return transformHtmlForPage(html, 'book-a-call-fr');

      if (originalUrl === '/en') return transformHtmlForPage(html, 'home-en');
      if (originalUrl === '/fr') return transformHtmlForPage(html, 'home-fr');
      return transformHtmlForPage(html, 'home-fr', 'https://www.yassinechouraichi.com/');
    },
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const indexFile = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexFile)) return;

      const baseHtml = fs.readFileSync(indexFile, 'utf-8');

      const writeRoute = (relPath: string, pageKey: string, customCanonical?: string) => {
        const targetDir = path.join(distDir, relPath);
        if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });
        const filePath = path.join(targetDir, 'index.html');
        const pageHtml = transformHtmlForPage(baseHtml, pageKey, customCanonical);
        fs.writeFileSync(filePath, pageHtml, 'utf-8');
      };

      const write301Fallback = (relPath: string, targetUrl: string) => {
        const targetDir = path.join(distDir, relPath);
        if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });
        const filePath = path.join(targetDir, 'index.html');
        const redirectHtml = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="refresh" content="0; url=${targetUrl}">
  <link rel="canonical" href="https://www.yassinechouraichi.com${targetUrl}">
  <title>301 Moved Permanently</title>
</head>
<body>
  <p>Page moved permanently to <a href="${targetUrl}">${targetUrl}</a>.</p>
</body>
</html>`;
        fs.writeFileSync(filePath, redirectHtml, 'utf-8');
      };

      // 1. Root index.html (Default French at https://www.yassinechouraichi.com/)
      const rootHtml = transformHtmlForPage(baseHtml, 'home-fr', 'https://www.yassinechouraichi.com/');
      fs.writeFileSync(indexFile, rootHtml, 'utf-8');

      // 2. /en/index.html & redirect /fr to /
      write301Fallback('fr', '/');
      writeRoute('en', 'home-en');

      // 2b. /web-development/ & /en/web-development/ (redirect /fr/web-development to /web-development/)
      writeRoute('web-development', 'web-development-fr');
      write301Fallback('fr/web-development', '/web-development/');
      write301Fallback('creation-site-web', '/web-development/');
      writeRoute('en/web-development', 'web-development-en');

      // 2c. Custom Development
      writeRoute('web-development/custom-development', 'web-dev-custom-fr');
      write301Fallback('fr/web-development/custom-development', '/web-development/custom-development/');
      writeRoute('en/web-development/custom-development', 'web-dev-custom-en');

      // 2d. E-Commerce Development
      writeRoute('web-development/ecommerce', 'web-dev-ecommerce-fr');
      write301Fallback('fr/web-development/ecommerce', '/web-development/ecommerce/');
      writeRoute('en/web-development/ecommerce', 'web-dev-ecommerce-en');

      // 2e. Web Applications (React / SaaS)
      writeRoute('web-development/web-applications', 'web-dev-web-applications-fr');
      write301Fallback('fr/web-development/web-applications', '/web-development/web-applications/');
      writeRoute('en/web-development/web-applications', 'web-dev-web-applications-en');

      // 2f. Mobile Apps (iOS & Android)
      writeRoute('web-development/mobile-apps', 'web-dev-mobile-apps-fr');
      write301Fallback('fr/web-development/mobile-apps', '/web-development/mobile-apps/');
      writeRoute('en/web-development/mobile-apps', 'web-dev-mobile-apps-en');

      // 2g. WordPress Development
      writeRoute('web-development/wordpress', 'web-dev-wordpress-fr');
      write301Fallback('fr/web-development/wordpress', '/web-development/wordpress/');
      writeRoute('en/web-development/wordpress', 'web-dev-wordpress-en');

      // 2h. UX / UI Design Services
      writeRoute('web-development/ux-ui-design', 'web-dev-ux-ui-design-fr');
      write301Fallback('fr/web-development/ux-ui-design', '/web-development/ux-ui-design/');
      writeRoute('en/web-development/ux-ui-design', 'web-dev-ux-ui-design-en');

      // 2i. Website Maintenance & Performance
      writeRoute('web-development/maintenance-performance', 'web-dev-maintenance-performance-fr');
      write301Fallback('fr/web-development/maintenance-performance', '/web-development/maintenance-performance/');
      writeRoute('en/web-development/maintenance-performance', 'web-dev-maintenance-performance-en');

      // 2j. Website Redesign (SEO Migration)
      writeRoute('web-development/website-redesign', 'web-dev-website-redesign-fr');
      write301Fallback('fr/web-development/website-redesign', '/web-development/website-redesign/');
      writeRoute('en/web-development/website-redesign', 'web-dev-website-redesign-en');

      // 2k. Web Development Pricing & Estimates (Consolidated to Authoritative /pricing/#web)
      write301Fallback('web-development/pricing', '/pricing/#web');
      write301Fallback('fr/web-development/pricing', '/pricing/#web');
      write301Fallback('en/web-development/pricing', '/en/pricing/#web');

      // 3. /seo/index.html & /en/seo/index.html (redirect /fr/seo to /seo/)
      writeRoute('seo', 'seo-fr');
      write301Fallback('fr/seo', '/seo/');
      writeRoute('en/seo', 'seo-en');

      // 3b. Local SEO: Localized French + English + Legacy Fallbacks
      writeRoute('seo/referencement-local', 'local-seo-fr');
      write301Fallback('fr/seo/referencement-local', '/seo/referencement-local/');
      writeRoute('en/seo/local-seo', 'local-seo-en');
      write301Fallback('seo/local-seo', '/seo/referencement-local/');
      write301Fallback('fr/seo/local-seo', '/seo/referencement-local/');

      // 3c. Technical SEO: Localized French + English + Legacy Fallbacks
      writeRoute('seo/referencement-technique', 'technical-seo-fr');
      write301Fallback('fr/seo/referencement-technique', '/seo/referencement-technique/');
      writeRoute('en/seo/technical-seo', 'technical-seo-en');
      write301Fallback('seo/technical-seo', '/seo/referencement-technique/');
      write301Fallback('fr/seo/technical-seo', '/seo/referencement-technique/');

      // 3d. SEO Audit: Localized French + English + Legacy Fallbacks
      writeRoute('seo/audit-seo', 'seo-audit-fr');
      write301Fallback('fr/seo/audit-seo', '/seo/audit-seo/');
      writeRoute('en/seo/seo-audit', 'seo-audit-en');
      write301Fallback('seo/seo-audit', '/seo/audit-seo/');
      write301Fallback('fr/seo/seo-audit', '/seo/audit-seo/');

      // 3e. E-commerce SEO: Localized French + English + Legacy Fallbacks
      writeRoute('seo/seo-ecommerce', 'ecommerce-seo-fr');
      write301Fallback('fr/seo/seo-ecommerce', '/seo/seo-ecommerce/');
      writeRoute('en/seo/ecommerce-seo', 'ecommerce-seo-en');
      write301Fallback('seo/ecommerce-seo', '/seo/seo-ecommerce/');
      write301Fallback('fr/seo/ecommerce-seo', '/seo/seo-ecommerce/');

      // 3f. International SEO: Localized French + English + Legacy Fallbacks
      writeRoute('seo/seo-international', 'international-seo-fr');
      write301Fallback('fr/seo/seo-international', '/seo/seo-international/');
      writeRoute('en/seo/international-seo', 'international-seo-en');
      write301Fallback('seo/international-seo', '/seo/seo-international/');
      write301Fallback('fr/seo/international-seo', '/seo/seo-international/');

      // 3g. Keyword Research: Localized French + English + Legacy Fallbacks
      writeRoute('seo/recherche-mots-cles-contenu', 'keyword-research-fr');
      write301Fallback('fr/seo/recherche-mots-cles-contenu', '/seo/recherche-mots-cles-contenu/');
      writeRoute('en/seo/keyword-research-content', 'keyword-research-en');
      write301Fallback('seo/keyword-research-content', '/seo/recherche-mots-cles-contenu/');
      write301Fallback('fr/seo/keyword-research-content', '/seo/recherche-mots-cles-contenu/');

      // 3h. GEO & AI Search: Localized French + English + Legacy Fallbacks
      writeRoute('seo/geo-recherche-ia', 'geo-ai-fr');
      write301Fallback('fr/seo/geo-recherche-ia', '/seo/geo-recherche-ia/');
      writeRoute('en/seo/geo-ai-search', 'geo-ai-en');
      write301Fallback('seo/geo-ai-search', '/seo/geo-recherche-ia/');
      write301Fallback('fr/seo/geo-ai-search', '/seo/geo-recherche-ia/');

      // 3i. SEO Maroc / Morocco: French + Localized English + Legacy Fallback
      writeRoute('seo/seo-maroc', 'seo-maroc-fr');
      write301Fallback('fr/seo/seo-maroc', '/seo/seo-maroc/');
      writeRoute('en/seo/seo-morocco', 'seo-maroc-en');
      write301Fallback('en/seo/seo-maroc', '/en/seo/seo-morocco/');

      // 3j. Consulting Pricing: Localized French + English + Legacy Fallbacks
      writeRoute('seo/tarifs-consultant-seo', 'consulting-pricing-fr');
      write301Fallback('fr/seo/tarifs-consultant-seo', '/seo/tarifs-consultant-seo/');
      writeRoute('en/seo/consulting-pricing', 'consulting-pricing-en');
      write301Fallback('seo/consulting-pricing', '/seo/tarifs-consultant-seo/');
      write301Fallback('fr/seo/consulting-pricing', '/seo/tarifs-consultant-seo/');

      // 4. /blog/index.html & /en/blog/index.html
      writeRoute('blog', 'blog-fr');
      writeRoute('en/blog', 'blog-en');

      // 5. Compliance & Legal Bilingual Pages
      writeRoute('privacy-policy', 'privacy-policy-fr');
      writeRoute('en/privacy-policy', 'privacy-policy-en');
      writeRoute('cookie-policy', 'cookie-policy-fr');
      writeRoute('en/cookie-policy', 'cookie-policy-en');
      writeRoute('terms-and-conditions', 'terms-fr');
      writeRoute('en/terms-and-conditions', 'terms-en');
      writeRoute('legal-notice', 'legal-notice-fr');
      writeRoute('en/legal-notice', 'legal-notice-en');
      writeRoute('accessibility', 'accessibility-fr');
      writeRoute('en/accessibility', 'accessibility-en');
      writeRoute('privacy-requests', 'privacy-requests-fr');
      writeRoute('en/privacy-requests', 'privacy-requests-en');
      writeRoute('disclaimer', 'disclaimer-fr');
      writeRoute('en/disclaimer', 'disclaimer-en');

      // 5b. Central Conversion Hubs (Pricing & Booking)
      writeRoute('pricing', 'pricing-fr');
      write301Fallback('fr/pricing', '/pricing/');
      writeRoute('en/pricing', 'pricing-en');
      writeRoute('book-a-call', 'book-a-call-fr');
      write301Fallback('fr/book-a-call', '/book-a-call/');
      writeRoute('en/book-a-call', 'book-a-call-en');

      // 6. 404.html (Fallback static page)
      const notFoundHtml = transformHtmlForPage(baseHtml, '404');
      fs.writeFileSync(path.join(distDir, '404.html'), notFoundHtml, 'utf-8');

      console.log('✓ SEO Static Prerender: generated root, /fr/, /en/, /seo/, /en/seo/, /blog/, and all 14 compliance/legal static routes with full schemas.');
    },
  };
}
