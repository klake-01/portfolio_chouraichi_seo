/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import type { Plugin } from 'vite';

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
    title: 'Consultant SEO au Maroc & Stratège Web | Y.CHOURAICHI',
    description:
      'Yassine Chouraichi, consultant SEO au Maroc. Améliorez votre visibilité sur Google, attirez des visiteurs qualifiés et développez votre activité.',
    canonical: 'https://www.yassinechouraichi.com/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/',
    alternateEn: 'https://www.yassinechouraichi.com/en/',
    h1: 'Consultant SEO au Maroc : Visibilité Google Stratégique & Acquisition Client',
    heroDesc:
      'Je suis Yassine CHOURAICHI, consultant SEO et développeur web. J’accompagne les entreprises qui souhaitent améliorer leur visibilité sur Google, attirer les bons visiteurs et transformer leur présence en ligne en opportunités commerciales.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Consultant SEO & Développeur Web',
          description:
            "Consultant SEO et développeur web. J'accompagne les entreprises au Maroc et à l'international pour développer leur visibilité organique sur Google.",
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
          '@id': 'https://www.yassinechouraichi.com/#webpage',
          url: 'https://www.yassinechouraichi.com/',
          name: 'Consultant SEO au Maroc | Yassine Chouraichi',
          description:
            'Yassine Chouraichi, consultant SEO au Maroc. Améliorez votre visibilité sur Google, attirez des visiteurs qualifiés et développez votre activité.',
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          about: { '@id': 'https://www.yassinechouraichi.com/#person' },
          inLanguage: 'fr',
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
    title: 'Création Site Web Maroc : Agence Digital & Tarifs 2026',
    description:
      'Création de site web au Maroc : site vitrine, e-commerce et sur-mesure. Performance ultra-rapide, SEO intégré et tarifs transparents. Devis sous 24h.',
    canonical: 'https://www.yassinechouraichi.com/web-development/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/web-development/',
    alternateEn: 'https://www.yassinechouraichi.com/en/web-development/',
    h1: 'Création de Site Web au Maroc : Sites Performants, SEO & Sur-Mesure',
    heroDesc:
      'Conception de sites vitrines professionnels, boutiques e-commerce à forte conversion et applications web sur-mesure au Maroc. Vitesse sub-seconde et SEO natif.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/web-development/#service',
          name: 'Création de Site Web au Maroc',
          serviceType: 'Web Development & Web Architecture',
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
            'Services professionnels de création de site web au Maroc : sites vitrines, e-commerce avec paiement CMI et plateformes sur-mesure.',
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/web-development/#webpage',
          url: 'https://www.yassinechouraichi.com/web-development/',
          name: 'Création Site Web Maroc : Agence Digital & Tarifs 2026',
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'fr',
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
    title: "Création Site E-Commerce Maroc | Paiement CMI & Ventes",
    description: "Conception de boutiques e-commerce à forte conversion au Maroc : passerelle CMI, paiement carte bancaire, vitesse sub-seconde et SEO de fiches produits.",
    canonical: "https://www.yassinechouraichi.com/web-development/ecommerce/",
    ogLocale: 'fr_FR',
    alternateFr: "https://www.yassinechouraichi.com/web-development/ecommerce/",
    alternateEn: "https://www.yassinechouraichi.com/en/web-development/ecommerce/",
    h1: "Accélérez vos ventes avec une création site e-commerce Maroc sur-mesure",
    heroDesc: "Conception de boutiques e-commerce à forte conversion au Maroc : passerelle CMI, paiement carte bancaire, vitesse sub-seconde et SEO de fiches produits.",
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/web-development/ecommerce/#service',
          name: "création site e-commerce Maroc",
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
          description: "Conception de boutiques e-commerce à forte conversion au Maroc : passerelle CMI, paiement carte bancaire, vitesse sub-seconde et SEO de fiches produits.",
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/web-development/ecommerce/#webpage',
          url: 'https://www.yassinechouraichi.com/web-development/ecommerce/',
          name: "Création Site E-Commerce Maroc | Paiement CMI & Ventes",
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'fr',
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
              name: "Ecommerce",
              item: 'https://www.yassinechouraichi.com/web-development/ecommerce/',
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
    title: "Application Web React & SaaS Maroc | Ingénierie Full-Stack",
    description: "Développement d’applications web React, Next.js et TypeScript au Maroc. Plateformes SaaS, portails clients B2B et interfaces ultra-rapides et sécurisées.",
    canonical: "https://www.yassinechouraichi.com/web-development/web-applications/",
    ogLocale: 'fr_FR',
    alternateFr: "https://www.yassinechouraichi.com/web-development/web-applications/",
    alternateEn: "https://www.yassinechouraichi.com/en/web-development/web-applications/",
    h1: "Développement application web React & plateformes SaaS sur-mesure au Maroc",
    heroDesc: "Développement d’applications web React, Next.js et TypeScript au Maroc. Plateformes SaaS, portails clients B2B et interfaces ultra-rapides et sécurisées.",
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/web-development/web-applications/#service',
          name: "développement application web React",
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
          description: "Développement d’applications web React, Next.js et TypeScript au Maroc. Plateformes SaaS, portails clients B2B et interfaces ultra-rapides et sécurisées.",
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/web-development/web-applications/#webpage',
          url: 'https://www.yassinechouraichi.com/web-development/web-applications/',
          name: "Application Web React & SaaS Maroc | Ingénierie Full-Stack",
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'fr',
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
              name: "Web Applications",
              item: 'https://www.yassinechouraichi.com/web-development/web-applications/',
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
    title: "Développement Application Mobile Maroc | iOS & Android",
    description: "Conception et développement d'applications mobiles iOS & Android au Maroc (React Native, Flutter). Expérience fluide, API robuste et publication stores.",
    canonical: "https://www.yassinechouraichi.com/web-development/mobile-apps/",
    ogLocale: 'fr_FR',
    alternateFr: "https://www.yassinechouraichi.com/web-development/mobile-apps/",
    alternateEn: "https://www.yassinechouraichi.com/en/web-development/mobile-apps/",
    h1: "Conception & développement application mobile iOS et Android sur-mesure au Maroc",
    heroDesc: "Conception et développement d'applications mobiles iOS & Android au Maroc (React Native, Flutter). Expérience fluide, API robuste et publication stores.",
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/web-development/mobile-apps/#service',
          name: "développement application mobile",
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
          description: "Conception et développement d'applications mobiles iOS & Android au Maroc (React Native, Flutter). Expérience fluide, API robuste et publication stores.",
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/web-development/mobile-apps/#webpage',
          url: 'https://www.yassinechouraichi.com/web-development/mobile-apps/',
          name: "Développement Application Mobile Maroc | iOS & Android",
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'fr',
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
              name: "Mobile Apps",
              item: 'https://www.yassinechouraichi.com/web-development/mobile-apps/',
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
    title: "Développement WordPress Sur Mesure | Thèmes & ACF Maroc",
    description: "Expertise WordPress sur mesure au Maroc : zéro constructeur lourd, thèmes légers Gutenberg/ACF, sécurité renforcée et vitesse sub-seconde garantie.",
    canonical: "https://www.yassinechouraichi.com/web-development/wordpress/",
    ogLocale: 'fr_FR',
    alternateFr: "https://www.yassinechouraichi.com/web-development/wordpress/",
    alternateEn: "https://www.yassinechouraichi.com/en/web-development/wordpress/",
    h1: "Expertise & développement WordPress sur mesure sans extensions superflues au Maroc",
    heroDesc: "Expertise WordPress sur mesure au Maroc : zéro constructeur lourd, thèmes légers Gutenberg/ACF, sécurité renforcée et vitesse sub-seconde garantie.",
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/web-development/wordpress/#service',
          name: "développement WordPress sur mesure",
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
          description: "Expertise WordPress sur mesure au Maroc : zéro constructeur lourd, thèmes légers Gutenberg/ACF, sécurité renforcée et vitesse sub-seconde garantie.",
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/web-development/wordpress/#webpage',
          url: 'https://www.yassinechouraichi.com/web-development/wordpress/',
          name: "Développement WordPress Sur Mesure | Thèmes & ACF Maroc",
          isPartOf: { '@id': 'https://www.yassinechouraichi.com/#website' },
          inLanguage: 'fr',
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
              name: "WordPress",
              item: 'https://www.yassinechouraichi.com/web-development/wordpress/',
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
    title: "Refonte Site Web SEO Maroc | Modernisation & Trafic Garanti",
    description: "Refonte de site internet au Maroc avec maintien strict du SEO : plan de redirection 301, modernisation graphique, vitesse accrue et zéro perte de trafic.",
    canonical: "https://www.yassinechouraichi.com/web-development/website-redesign/",
    ogLocale: 'fr_FR',
    alternateFr: "https://www.yassinechouraichi.com/web-development/website-redesign/",
    alternateEn: "https://www.yassinechouraichi.com/en/web-development/website-redesign/",
    h1: "Refonte de site web SEO au Maroc : modernisation graphique et préservation du trafic",
    heroDesc: "Refonte de site internet au Maroc avec maintien strict du SEO : plan de redirection 301, modernisation graphique, vitesse accrue et zéro perte de trafic.",
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/web-development/website-redesign/#service',
          name: "refonte de site web SEO",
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
          description: "Refonte de site internet au Maroc avec maintien strict du SEO : plan de redirection 301, modernisation graphique, vitesse accrue et zéro perte de trafic.",
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/web-development/website-redesign/#webpage',
          url: 'https://www.yassinechouraichi.com/web-development/website-redesign/',
          name: "Refonte Site Web SEO Maroc | Modernisation & Trafic Garanti",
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
              name: "Website Redesign",
              item: 'https://www.yassinechouraichi.com/web-development/website-redesign/',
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
    title: 'Consultant SEO au Maroc : Expert Référencement Naturel',
    description:
      'Expert SEO au Maroc : accompagnement stratégique sur-mesure. Audits techniques, recherche de mots-clés transactionnels et croissance Google pérenne.',
    canonical: 'https://www.yassinechouraichi.com/seo/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/seo/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/',
    h1: 'Expert SEO au Maroc : Accompagnement Stratégique & Croissance Organique sur Mesure',
    heroDesc:
      'Je suis Yassine CHOURAICHI, consultant en référencement naturel et développeur web. J’accompagne les entreprises ambitieuses et les PME pour bâtir une visibilité pérenne sur Google, dominer les requêtes à fort potentiel commercial et générer des opportunités d’affaires qualifiées.',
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
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/seo/#service',
          name: 'Conseil et Stratégie SEO au Maroc',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Search Engine Optimization',
          description:
            'Accompagnement SEO stratégique, audits techniques approfondis, architecture de mots-clés transactionnels et optimisation Core Web Vitals.',
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'France' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'United States' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/seo/#webpage',
          url: 'https://www.yassinechouraichi.com/seo/',
          name: 'Consultant SEO au Maroc : Expert Référencement Naturel',
          description:
            'Développez votre acquisition organique avec un accompagnement SEO stratégique sur mesure par Yassine Chouraichi. Audits techniques, cocons sémantiques et rentabilité pérenne.',
          inLanguage: 'fr',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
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
    title: 'SEO Local au Maroc | Google Business Profile · Y.CHOURAICHI',
    description:
      'Optimisez votre visibilité locale au Maroc sur Google Maps et dans les recherches de proximité. Attirez des clients dans votre zone de chalandise.',
    canonical: 'https://www.yassinechouraichi.com/seo/referencement-local/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/seo/referencement-local/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/local-seo/',
    h1: 'SEO Local au Maroc : Dominez Google Maps & le Pack Local de Proximité',
    heroDesc:
      'Je suis Yassine CHOURAICHI, consultant SEO et développeur web. J’optimise votre fiche Google My Business (aujourd’hui Google Business Profile), sécurise votre position dans le Pack Local Google Maps et bâtis votre visibilité géographique au Maroc.',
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
          name: 'Yassine Chouraichi - Consultant SEO & Développement Web',
          url: 'https://www.yassinechouraichi.com/seo/referencement-local/',
          telephone: '+212681345765',
          priceRange: '$$$',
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
            { '@type': 'Country', name: 'Morocco' },
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/seo/referencement-local/#service',
          name: 'Référencement Local & Pack Google Maps Maroc',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Local SEO Services',
          description:
            'Optimisez votre visibilité locale au Maroc sur Google Maps et dans les recherches de proximité. Attirez des clients dans votre zone de chalandise.',
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'France' },
            { '@type': 'Country', name: 'United Arab Emirates' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/seo/referencement-local/#webpage',
          url: 'https://www.yassinechouraichi.com/seo/referencement-local/',
          name: 'SEO Local au Maroc | Google Business Profile · Y.CHOURAICHI',
          description:
            'Optimisez votre visibilité locale au Maroc sur Google Maps et dans les recherches de proximité. Attirez des clients dans votre zone de chalandise.',
          inLanguage: 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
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
    title: 'SEO Technique & Performance Web | Audit · Y.CHOURAICHI',
    description:
      'Éliminez les blocages techniques qui freinent Googlebot. Optimisation du crawl budget, de l’indexabilité, des Core Web Vitals et du rendu JavaScript.',
    canonical: 'https://www.yassinechouraichi.com/seo/referencement-technique/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/seo/referencement-technique/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/technical-seo/',
    h1: 'Consultant SEO Technique : Architecture Web, Core Web Vitals & Crawl Budget',
    heroDesc:
      'Je suis Yassine CHOURAICHI, consultant SEO et développeur web. J’interviens directement dans votre code source pour éliminer les freins d’indexation, accélérer vos Core Web Vitals et optimiser le crawl budget.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Consultant Senior SEO Technique & Développeur Web',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/seo/referencement-technique/#service',
          name: 'SEO Technique & Vitesse Web',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Technical SEO Optimization',
          description:
            'Éliminez les blocages techniques qui freinent Googlebot. Optimisation du crawl budget, de l’indexabilité, des Core Web Vitals et du rendu JavaScript.',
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
          name: 'SEO Technique & Performance Web | Audit · Y.CHOURAICHI',
          description:
            'Éliminez les blocages techniques qui freinent Googlebot. Optimisation du crawl budget, de l’indexabilité, des Core Web Vitals et du rendu JavaScript.',
          inLanguage: 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
      ],
    },
  },
  'technical-seo-en': {
    lang: 'en',
    title: 'Technical SEO Consultant | Crawl & Speed · Y.CHOURAICHI',
    description:
      'Resolve complex technical bottlenecks preventing indexation. Advanced crawl budget audits, JavaScript rendering optimization, and Core Web Vitals fixes.',
    canonical: 'https://www.yassinechouraichi.com/en/seo/technical-seo/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/seo/referencement-technique/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/technical-seo/',
    h1: 'Technical SEO Consultant : Flawless Crawling, Indexation & Core Web Vitals',
    heroDesc:
      'I am Yassine CHOURAICHI, a senior SEO consultant and web software engineer. I eliminate server bottlenecks, resolve complex JavaScript rendering issues, and optimize Core Web Vitals.',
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
          '@id': 'https://www.yassinechouraichi.com/en/seo/technical-seo/#service',
          name: 'Technical SEO Consulting & Engineering',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Technical SEO Optimization',
          description:
            'Resolve complex technical bottlenecks preventing indexation. Advanced crawl budget audits, JavaScript rendering optimization, and Core Web Vitals fixes.',
          areaServed: [
            { '@type': 'Country', name: 'United Kingdom' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'United States' },
            { '@type': 'Country', name: 'Morocco' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/en/seo/technical-seo/#webpage',
          url: 'https://www.yassinechouraichi.com/en/seo/technical-seo/',
          name: 'Technical SEO Consultant | Crawl & Speed · Y.CHOURAICHI',
          description:
            'Resolve complex technical bottlenecks preventing indexation. Advanced crawl budget audits, JavaScript rendering optimization, and Core Web Vitals fixes.',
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
  'seo-audit-fr': {
    lang: 'fr',
    title: 'Audit SEO au Maroc | Diagnostic & Plan · Y.CHOURAICHI',
    description:
      'Audit SEO approfondi de votre site web par Yassine Chouraichi. Diagnostic technique, sémantique et concurrentiel avec feuille de route opérationnelle.',
    canonical: 'https://www.yassinechouraichi.com/seo/audit-seo/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/seo/audit-seo/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/seo-audit/',
    h1: 'Audit SEO au Maroc : Diagnostic Technique Approfondi & Plan de Croissance Clair',
    heroDesc:
      'Je suis Yassine CHOURAICHI, consultant SEO et développeur web. J’examine votre écosystème avec les outils d’exploration les plus pointus pour isoler chaque anomalie de crawl et bâtir votre feuille de route priorisée.',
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
          name: 'Audit SEO Approfondi & Diagnostic Complet',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Comprehensive SEO Audit Services',
          description:
            'Audit SEO approfondi de votre site web par Yassine Chouraichi. Diagnostic technique, sémantique et concurrentiel avec feuille de route opérationnelle.',
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'France' },
            { '@type': 'Country', name: 'United Arab Emirates' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/seo/audit-seo/#webpage',
          url: 'https://www.yassinechouraichi.com/seo/audit-seo/',
          name: 'Audit SEO au Maroc | Diagnostic & Plan · Y.CHOURAICHI',
          description:
            'Audit SEO approfondi de votre site web par Yassine Chouraichi. Diagnostic technique, sémantique et concurrentiel avec feuille de route opérationnelle.',
          inLanguage: 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
      ],
    },
  },
  'seo-audit-en': {
    lang: 'en',
    title: 'Comprehensive SEO Audit | In-Depth Diagnostic · Y.CHOURAICHI',
    description:
      'Uncover hidden ranking barriers and revenue opportunities with an exhaustive SEO audit. Technical, semantic, and competitor analysis with a clear roadmap.',
    canonical: 'https://www.yassinechouraichi.com/en/seo/seo-audit/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/seo/audit-seo/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/seo-audit/',
    h1: 'Comprehensive SEO Audit Services : Uncover Critical Roadblocks & Scale Organic Search Revenue',
    heroDesc:
      'I am Yassine CHOURAICHI, a senior SEO consultant and web software engineer. I audit your digital platform using advanced crawling engines to detect indexation bottlenecks and deliver an actionable revenue-first roadmap.',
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
          name: 'Comprehensive SEO Audit Services',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Comprehensive SEO Audit Services',
          description:
            'Uncover hidden ranking barriers and revenue opportunities with an exhaustive SEO audit. Technical, semantic, and competitor analysis with a clear roadmap.',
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
          name: 'Comprehensive SEO Audit | In-Depth Diagnostic · Y.CHOURAICHI',
          description:
            'Uncover hidden ranking barriers and revenue opportunities with an exhaustive SEO audit. Technical, semantic, and competitor analysis with a clear roadmap.',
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
  'ecommerce-seo-fr': {
    lang: 'fr',
    title: 'SEO E-commerce au Maroc | Visibilité Boutique · Y.CHOURAICHI',
    description:
      'Générez plus de ventes en ligne grâce au SEO e-commerce : gestion du crawl des facettes, balisage Schema et positionnement des fiches produits.',
    canonical: 'https://www.yassinechouraichi.com/seo/seo-ecommerce/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/seo/seo-ecommerce/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/ecommerce-seo/',
    h1: 'SEO E-Commerce au Maroc : Visibilité Catégories, Produits & Ventes Organiques',
    heroDesc:
      'Je suis Yassine CHOURAICHI, consultant SEO et développeur web. J’élimine les trappes de crawl des filtres, structure vos catégories sur les intentions d’achat les plus rentables et déploie le balisage Merchant pour transformer vos visiteurs en acheteurs réguliers.',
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
          name: 'Services SEO E-Commerce & Architecture de Catalogue',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'E-commerce Search Engine Optimization',
          description:
            'Générez plus de ventes en ligne grâce à un référencement e-commerce optimisé. Gestion du crawl des filtres, balisage Schema et positionnement des catégories.',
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
          name: 'SEO E-commerce au Maroc | Visibilité Boutique · Y.CHOURAICHI',
          description:
            'Générez plus de ventes en ligne grâce à un référencement e-commerce optimisé. Gestion du crawl des filtres, balisage Schema et positionnement des catégories.',
          inLanguage: 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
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
    title: 'SEO International & Multilingue | Hreflang · Y.CHOURAICHI',
    description:
      'Développez votre audience sur les marchés étrangers. Déploiement rigoureux des balises hreflang, architecture multi-pays et ciblage sémantique localisé.',
    canonical: 'https://www.yassinechouraichi.com/seo/seo-international/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/seo/seo-international/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/international-seo/',
    h1: 'Consultant SEO International : Stratégie Multilingue, Hreflang & Marchés Export',
    heroDesc:
      'Je suis Yassine CHOURAICHI, consultant SEO et développeur web. Je conçois des architectures hreflang réciproques irréprochables, structure vos sous-dossiers géolocalisés et neutralise la cannibalisation entre pays.',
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
          name: 'Services de SEO International & Stratégie Multilingue',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'International Search Engine Optimization',
          description:
            'Développez votre audience sur les marchés étrangers. Déploiement rigoureux des balises hreflang, architecture multi-pays et ciblage sémantique localisé.',
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'France' },
            { '@type': 'Country', name: 'United Arab Emirates' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/seo/seo-international/#webpage',
          url: 'https://www.yassinechouraichi.com/seo/seo-international/',
          name: 'SEO International & Multilingue | Hreflang · Y.CHOURAICHI',
          description:
            'Développez votre audience sur les marchés étrangers. Déploiement rigoureux des balises hreflang, architecture multi-pays et ciblage sémantique localisé.',
          inLanguage: 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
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
    title: 'Recherche de Mots-Clés & Contenu SEO · Y.CHOURAICHI',
    description:
      'Ciblez les requêtes à fort potentiel de conversion. Cartographie sémantique complète, analyse de l intention d achat et cocons sémantiques interconnectés.',
    canonical: 'https://www.yassinechouraichi.com/seo/recherche-mots-cles-contenu/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/seo/recherche-mots-cles-contenu/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/keyword-research-content/',
    h1: 'Recherche de Mots-Clés & Stratégie de Contenu SEO : Dominez les Requêtes Rentables',
    heroDesc:
      'Je suis Yassine CHOURAICHI, consultant en référencement naturel et développeur web. Je cartographie vos requêtes selon l’intention d’achat réelle, architecture vos cocons sémantiques interconnectés et déploie une autorité thématique pérenne pour transformer votre audience en clients réguliers.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Consultant Senior SEO & Ingénieur Web',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/seo/recherche-mots-cles-contenu/#service',
          name: 'Recherche de Mots-Clés SEO & Cocons Sémantiques',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Search Intent Keyword Research & Topical Clustering',
          description:
            'Ciblez les requêtes à fort potentiel de conversion. Cartographie sémantique complète, analyse de l intention d achat et cocons sémantiques interconnectés.',
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'France' },
            { '@type': 'Country', name: 'United Arab Emirates' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/seo/recherche-mots-cles-contenu/#webpage',
          url: 'https://www.yassinechouraichi.com/seo/recherche-mots-cles-contenu/',
          name: 'Recherche de Mots-Clés & Contenu SEO · Y.CHOURAICHI',
          description:
            'Ciblez les requêtes à fort potentiel de conversion. Cartographie sémantique complète, analyse de l intention d achat et cocons sémantiques interconnectés.',
          inLanguage: 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
      ],
    },
  },
  'keyword-research-en': {
    lang: 'en',
    title: 'Search Intent Keyword Research | Topic Maps · Y.CHOURAICHI',
    description:
      'Target the exact search queries that drive commercial conversions. Exhaustive keyword mapping, buyer intent clustering, and topical authority silos.',
    canonical: 'https://www.yassinechouraichi.com/en/seo/keyword-research-content/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/seo/recherche-mots-cles-contenu/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/keyword-research-content/',
    h1: 'Keyword Research & SEO Content Strategy : Capturing Commercial Search Intent',
    heroDesc:
      'I am Yassine CHOURAICHI, a senior SEO consultant and web software engineer. I map search queries by commercial buying intent, design interconnected topical clusters, and build authoritative semantic silos that outrank competitors and drive predictable inbound revenue.',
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
          name: 'Search Intent Keyword Research & Topic Maps',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Search Intent Keyword Research',
          description:
            'Target the exact search queries that drive commercial conversions. Exhaustive keyword mapping, buyer intent clustering, and topical authority silos.',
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
          name: 'Search Intent Keyword Research | Topic Maps · Y.CHOURAICHI',
          description:
            'Target the exact search queries that drive commercial conversions. Exhaustive keyword mapping, buyer intent clustering, and topical authority silos.',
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
  'geo-ai-fr': {
    lang: 'fr',
    title: 'GEO & AEO | Référencement Moteurs IA & Search · Y.CHOURAICHI',
    description:
      'Positionnez votre marque dans les réponses des moteurs d intelligence artificielle : ChatGPT, Perplexity et Google AI Overviews. Visibilité d avenir.',
    canonical: 'https://www.yassinechouraichi.com/seo/geo-recherche-ia/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/seo/geo-recherche-ia/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/geo-ai-search/',
    h1: 'GEO & AEO Référencement IA : Optimisation ChatGPT, Perplexity & Google AI',
    heroDesc:
      'Je suis Yassine CHOURAICHI, consultant en référencement naturel et développeur web. Je structure votre présence pour les grands modèles de langage, déploie un balisage d’entités haute précision et formate vos réponses directes pour faire de votre marque la source prioritaire citée par ChatGPT, Perplexity et Google AI Overviews.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Consultant Senior SEO & Ingénieur Moteurs IA',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/seo/geo-recherche-ia/#service',
          name: 'GEO & Référencement Moteurs IA (AEO)',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Generative Engine Optimization',
          description:
            'Positionnez votre marque dans les réponses des moteurs d intelligence artificielle : ChatGPT, Perplexity et Google AI Overviews. Visibilité d avenir.',
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'France' },
            { '@type': 'Country', name: 'United Arab Emirates' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/seo/geo-recherche-ia/#webpage',
          url: 'https://www.yassinechouraichi.com/seo/geo-recherche-ia/',
          name: 'GEO & AEO | Référencement Moteurs IA & Search · Y.CHOURAICHI',
          description:
            'Positionnez votre marque dans les réponses des moteurs d intelligence artificielle : ChatGPT, Perplexity et Google AI Overviews. Visibilité d avenir.',
          inLanguage: 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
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
    title: 'Référencement Naturel au Maroc | PME & B2B · Y.CHOURAICHI',
    description:
      'Référencement naturel dédié aux entreprises et PME au Maroc. Développez une présence pérenne sur Google face aux concurrents de votre secteur d activité.',
    canonical: 'https://www.yassinechouraichi.com/seo/seo-maroc/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/seo/seo-maroc/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/seo-morocco/',
    h1: 'Référencement Naturel au Maroc : Stratégie SEO Stratégique pour Entreprises & PME',
    heroDesc:
      'Je suis Yassine CHOURAICHI, consultant en référencement naturel et développeur web. J’accompagne les entreprises marocaines pour conquérir des positions pérennes sur Google, capter les intentions d’achat locales et B2B, et convertir votre audience en opportunités commerciales rentables.',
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
          name: 'Référencement Naturel au Maroc (SEO Maroc)',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Search Engine Optimization',
          description:
            'Référencement naturel dédié aux entreprises et PME au Maroc. Développez une présence pérenne sur Google face aux concurrents de votre secteur d activité.',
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
          name: 'Référencement Naturel au Maroc | PME & B2B · Y.CHOURAICHI',
          description:
            'Référencement naturel dédié aux entreprises et PME au Maroc. Développez une présence pérenne sur Google face aux concurrents de votre secteur d activité.',
          inLanguage: 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
      ],
    },
  },
  'seo-maroc-en': {
    lang: 'en',
    title: 'SEO Services in Morocco | Organic Growth · Y.CHOURAICHI',
    description:
      'Professional SEO services for businesses and SMEs in Morocco. Sustainable Google rankings, commercial visibility, and qualified organic client acquisition.',
    canonical: 'https://www.yassinechouraichi.com/en/seo/seo-morocco/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/seo/seo-maroc/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/seo-morocco/',
    h1: 'SEO Services in Morocco : Strategic Google Search Acquisition for Growing Businesses',
    heroDesc:
      'I am Yassine CHOURAICHI, an SEO consultant and web software developer. I help Moroccan enterprises and expanding brands capture dominant Google rankings, win high-intent commercial searches, and turn organic search visibility into sustainable business revenue.',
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
          name: 'SEO Services in Morocco',
          provider: { '@id': 'https://www.yassinechouraichi.com/#person' },
          serviceType: 'Search Engine Optimization',
          description:
            'Professional SEO services for businesses and SMEs in Morocco. Sustainable Google rankings, commercial visibility, and qualified organic client acquisition.',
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
          name: 'SEO Services in Morocco | Organic Growth · Y.CHOURAICHI',
          description:
            'Professional SEO services for businesses and SMEs in Morocco. Sustainable Google rankings, commercial visibility, and qualified organic client acquisition.',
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
  'consulting-pricing-fr': {
    lang: 'fr',
    title: 'Tarifs SEO Maroc | Forfaits & Prix Audit · Y.CHOURAICHI',
    description:
      'Combien coûte le SEO au Maroc ? Diagnostic dès 1 500 DH, accompagnement mensuel dès 4 500 DH, sans engagement. Forfaits et facteurs de prix détaillés.',
    canonical: 'https://www.yassinechouraichi.com/seo/tarifs-consultant-seo/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/seo/tarifs-consultant-seo/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/consulting-pricing/',
    h1: 'Tarifs SEO au Maroc : Forfaits & Devis de Conseil en Référencement Naturel',
    heroDesc:
      'Je suis Yassine CHOURAICHI, consultant en référencement naturel et développeur web. Je structure des forfaits d’accompagnement transparents, sans frais cachés, basés sur des livrables techniques précis et un calcul rigoureux de votre retour sur investissement organique.',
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
          name: 'Tarifs SEO & Forfaits de Conseil au Maroc',
          provider: {
            '@id': 'https://www.yassinechouraichi.com/#person',
          },
          serviceType: 'SEO Consulting and Strategy',
          description:
            'Tarification claire et sans frais cachés pour votre accompagnement SEO au Maroc. Forfaits mensuels, audits stratégiques et calcul prédictif de retour sur investissement.',
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: 'MAD',
            lowPrice: '1500',
            highPrice: '9500',
            offerCount: '4',
          },
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'France' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'United Kingdom' },
            { '@type': 'Country', name: 'United States' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/seo/tarifs-consultant-seo/#webpage',
          url: 'https://www.yassinechouraichi.com/seo/tarifs-consultant-seo/',
          name: 'Tarifs SEO Maroc | Forfaits & Conseil Stratégique · Y.CHOURAICHI',
          description:
            'Combien coûte le SEO au Maroc ? Diagnostic dès 1 500 DH, accompagnement mensuel dès 4 500 DH, sans engagement. Forfaits et facteurs de prix détaillés.',
          inLanguage: 'fr-MA',
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://www.yassinechouraichi.com/#website',
            name: 'Yassine Chouraichi',
          },
        },
      ],
    },
  },
  'consulting-pricing-en': {
    lang: 'en',
    title: 'SEO Consulting Pricing & Monthly Retainers · Y.CHOURAICHI',
    description:
      'Discover transparent SEO consulting fees and monthly retainers in Morocco. Predictable investment with documented ROI for SMEs and international brands.',
    canonical: 'https://www.yassinechouraichi.com/en/seo/consulting-pricing/',
    ogLocale: 'en_US',
    alternateFr: 'https://www.yassinechouraichi.com/seo/tarifs-consultant-seo/',
    alternateEn: 'https://www.yassinechouraichi.com/en/seo/consulting-pricing/',
    h1: 'SEO Consulting Pricing & Retainers : Transparent Performance-Driven Packages',
    heroDesc:
      'I am Yassine CHOURAICHI, senior search specialist and web developer. I structure predictable consulting retainers without hidden costs, driven by rigorous code-level deliverables and audited revenue ROI projections.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': 'https://www.yassinechouraichi.com/#person',
          name: 'Yassine CHOURAICHI',
          jobTitle: 'Senior SEO Specialist & Web Developer',
          url: 'https://www.yassinechouraichi.com/',
          sameAs: [
            'https://www.linkedin.com/in/yassine-chouraichi/',
            'https://github.com/yassine-chouraichi',
          ],
        },
        {
          '@type': 'Service',
          '@id': 'https://www.yassinechouraichi.com/en/seo/consulting-pricing/#service',
          name: 'SEO Consulting Pricing & Retainers',
          provider: {
            '@id': 'https://www.yassinechouraichi.com/#person',
          },
          serviceType: 'SEO Consulting and Strategy',
          description:
            'Transparent SEO consulting pricing, monthly retainers, and technical roadmaps tailored for businesses in Morocco and internationally. High ROI search engineering.',
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: 'USD',
            lowPrice: '150',
            highPrice: '950',
            offerCount: '4',
          },
          areaServed: [
            { '@type': 'Country', name: 'Morocco' },
            { '@type': 'Country', name: 'France' },
            { '@type': 'Country', name: 'United Arab Emirates' },
            { '@type': 'Country', name: 'United Kingdom' },
            { '@type': 'Country', name: 'United States' },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': 'https://www.yassinechouraichi.com/en/seo/consulting-pricing/#webpage',
          url: 'https://www.yassinechouraichi.com/en/seo/consulting-pricing/',
          name: 'SEO Consulting Pricing & Monthly Retainers · Y.CHOURAICHI',
          description:
            'Discover transparent SEO consulting fees and monthly retainers in Morocco. Predictable investment with documented ROI for SMEs and international brands.',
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
    title: 'Tarifs SEO & Développement Web dès 1 500 DH · Forfaits',
    description:
      'Tarification transparente des prestations SEO dès 1 500 DH. Forfaits mensuels, audits techniques et simulateur d’investissement en direct.',
    canonical: 'https://www.yassinechouraichi.com/pricing/',
    ogLocale: 'fr_FR',
    alternateFr: 'https://www.yassinechouraichi.com/pricing/',
    alternateEn: 'https://www.yassinechouraichi.com/en/pricing/',
    h1: 'Des Investissements Clairs, Des Résultats Commerciaux Mesurables.',
    heroDesc:
      'Conseil SEO senior et développement web haute performance pour les entreprises au Maroc, en Europe, au Royaume-Uni, aux Émirats et aux États-Unis. Des forfaits sans frais dissimulés.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Product',
          image: 'https://www.yassinechouraichi.com/Yassine_chouraichi_website.webp',
          name: 'Services SEO & Développement Web',
          description: 'Tarification transparente dès 1 500 DH. Forfaits mensuels et audits techniques.',
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: 'MAD',
            lowPrice: '1500',
            highPrice: '24000',
            offerCount: '6',
          },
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

  // 3b. Robots Meta Tag for noindex pages
  if (meta.noindex) {
    if (transformed.includes('name="robots"')) {
      transformed = transformed.replace(
        /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/,
        '<meta name="robots" content="noindex, follow" />'
      );
    } else {
      transformed = transformed.replace(
        '</head>',
        '  <meta name="robots" content="noindex, follow" />\n</head>'
      );
    }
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



  // 5. OpenGraph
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

  // 6. Twitter
  transformed = transformed.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`
  );
  transformed = transformed.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`
  );

  // 7. Schema.org JSON-LD
  const newJsonLd = JSON.stringify(meta.jsonLd, null, 2);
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
