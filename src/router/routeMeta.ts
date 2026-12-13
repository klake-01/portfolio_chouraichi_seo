/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Language } from '../data/portfolioData';
import { getRouteMediaLocalized } from '../data/routeMedia';
import { RouteType } from './routeParser';

export function updateMetaTag(selector: string, attribute: string, value: string) {
  if (typeof document === 'undefined') return;
  let el = document.querySelector(selector);
  if (!el) {
    const isLink = selector.startsWith('link');
    el = document.createElement(isLink ? 'link' : 'meta');
    if (selector.includes('name=')) {
      const match = selector.match(/name="([^"]+)"/);
      if (match) el.setAttribute('name', match[1]);
    } else if (selector.includes('property=')) {
      const match = selector.match(/property="([^"]+)"/);
      if (match) el.setAttribute('property', match[1]);
    } else if (selector.includes('rel=')) {
      const match = selector.match(/rel="([^"]+)"/);
      if (match) el.setAttribute('rel', match[1]);
    }
    document.head.appendChild(el);
  }
  el.setAttribute(attribute, value);
}

export function updateClientMeta(currentRoute: RouteType, lang: Language) {
  if (typeof document === 'undefined') return;

  document.documentElement.lang = lang;
  const isEn = lang === 'en';

  // Published articles own their head (server shell + applyArticleHeadMeta). Writing the generic blog
  // values here made the rendered canonical point to the blog hub and de-indexed every article.
  if (currentRoute === 'blog-article') return;

  let title = '';
  let description = '';
  let canonical = '';
  let noindex = false;

  if (currentRoute === 'web-development') {
    title = isEn
      ? 'Custom Web Development Services | Fast & Scalable Sites'
      : 'Création Site Web Maroc 2026 : Sur-Mesure, SEO & Tarifs DH';
    description = isEn
      ? 'Engineering high-performance custom websites, web applications and digital platforms for international enterprises. Sub-second speed and native SEO.'
      : 'Création de site web au Maroc (vitrine, e-commerce, React/SaaS) : vitesse Core Web Vitals, SEO & GEO intégrés dès le code, conformité CNDP et tarifs en DH.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/web-development/'
      : 'https://www.yassinechouraichi.com/web-development/';
  } else if (currentRoute === 'web-dev-custom') {
    title = isEn
      ? 'Bespoke Web Software Development | Tailored Engineering'
      : 'Développement Web Sur Mesure Maroc | Code Propriétaire';
    description = isEn
      ? 'Bespoke web software development for scaling startups and enterprises. Clean TypeScript, decoupled APIs, zero vendor lock-in, and full code ownership.'
      : 'Ingénierie web sur mesure au Maroc : architectures performantes, zéro CMS lock-in, code propriétaire et conformité CNDP. Consultez nos experts.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/web-development/custom-development/'
      : 'https://www.yassinechouraichi.com/web-development/custom-development/';
  } else if (currentRoute === 'web-dev-ecommerce') {
    title = isEn
      ? 'Ecommerce Website Development | Fast & High Conversion'
      : 'Création Site E-Commerce Maroc 2026 : CMI, COD & Tarifs DH';
    description = isEn
      ? 'Custom ecommerce website development engineered for high sales conversion: instant page loads, international payment gateways, and friction-free checkout.'
      : 'Création de site e-commerce au Maroc (WooCommerce, Shopify, sur-mesure) : paiement CMI & COD, vitesse mobile 4G, SEO fiches produits et tarifs en DH.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/web-development/ecommerce/'
      : 'https://www.yassinechouraichi.com/web-development/ecommerce/';
  } else if (currentRoute === 'web-dev-web-applications') {
    title = isEn
      ? 'React Web Application Development | Modern SaaS Portals'
      : 'Développement React Marrakech & Maroc : Apps Web & SaaS';
    description = isEn
      ? 'React and Next.js web application development: responsive dashboards, SaaS client portals, real-time interfaces, and resilient TypeScript backends.'
      : 'Ingénieur React, Next.js et TypeScript à Marrakech et au Maroc : applications web SaaS, portails clients B2B, APIs sécurisées et hébergement souverain.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/web-development/web-applications/'
      : 'https://www.yassinechouraichi.com/web-development/web-applications/';
  } else if (currentRoute === 'web-dev-mobile-apps') {
    title = isEn
      ? 'Mobile App Development Services | iOS & Android Apps'
      : 'Développement Mobile Marrakech & Maroc : Apps iOS & Android';
    description = isEn
      ? 'Full-cycle mobile app development services for iOS and Android. Cross-platform React Native and Flutter engineering with seamless backend integrations.'
      : 'Développement d’application mobile à Marrakech et au Maroc (iOS, Android, React Native, Flutter) : architecture API, UX mobile, publication Stores et devis.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/web-development/mobile-apps/'
      : 'https://www.yassinechouraichi.com/web-development/mobile-apps/';
  } else if (currentRoute === 'web-dev-wordpress') {
    title = isEn
      ? 'Custom WordPress Development | Headless & Lightweight'
      : 'Développeur WordPress Maroc : Sur-Mesure, Vitesse & Tarifs';
    description = isEn
      ? 'Custom WordPress development built for high-performance publishing: custom Gutenberg blocks, zero plugin bloat, sub-second TTFB, and rock-solid security.'
      : 'Développeur WordPress indépendant au Maroc : thèmes Gutenberg & ACF sur-mesure, zéro plugin lourd, WooCommerce CMI, PageSpeed 95+ et tarifs clairs en DH.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/web-development/wordpress/'
      : 'https://www.yassinechouraichi.com/web-development/wordpress/';
  } else if (currentRoute === 'web-dev-ux-ui-design') {
    title = isEn
      ? 'UX UI Design Services | High-Conversion Product Design'
      : 'Conception UX UI Design Maroc | Figma & Conversion Web';
    description = isEn
      ? 'User-centric UX UI design services: deep user journey research, Figma interactive design systems, responsive wireframes, and measurable conversion lift.'
      : 'Design UX/UI stratégique au Maroc : wireframes interactifs, prototypes Figma, design systems scalables et optimisation du taux de conversion (CRO).';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/web-development/ux-ui-design/'
      : 'https://www.yassinechouraichi.com/web-development/ux-ui-design/';
  } else if (currentRoute === 'web-dev-maintenance-performance') {
    title = isEn
      ? 'Website Maintenance & Optimization | 24/7 SLA Support'
      : 'Maintenance Site Web & Performance | Support 24/7 Maroc';
    description = isEn
      ? 'Proactive website maintenance and optimization: 24/7 uptime monitoring, security patching, Core Web Vitals speed tuning, and SLA-backed support.'
      : 'Contrats de maintenance web au Maroc : infogérance, mises à jour critiques, monitoring 24/7, optimisation Core Web Vitals et conformité CNDP continue.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/web-development/maintenance-performance/'
      : 'https://www.yassinechouraichi.com/web-development/maintenance-performance/';
  } else if (currentRoute === 'web-dev-website-redesign') {
    title = isEn
      ? 'SEO Website Redesign Services | Zero Ranking Loss Plan'
      : 'Refonte Site Web Maroc : Sans Perte SEO & Performance';
    description = isEn
      ? 'Strategic SEO website redesign services: modern full-stack UI overhaul, 301 redirect architecture, and seamless migration with zero organic traffic loss.'
      : 'Refonte de site web au Maroc avec migration SEO sécurisée : audit pré-refonte, redirections 301, UX/UI moderne et Core Web Vitals. Devis clair sous 24h.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/web-development/website-redesign/'
      : 'https://www.yassinechouraichi.com/web-development/website-redesign/';
  } else if (currentRoute === 'web-dev-pricing') {
    title = isEn
      ? 'Web Development Cost Estimate | Transparent Rates 2026'
      : 'Tarif Création Site Web Maroc 2026 | Prix Réels & Devis';
    description = isEn
      ? 'Web development cost estimate & transparent pricing guide: showcase websites, custom web apps, and ecommerce. Transparent written quotes in 24 hours.'
      : 'Guide transparent des tarifs de création de site web au Maroc en 2026 : site vitrine, e-commerce, application sur-mesure. Devis clair sous 24h.';
    // Legacy URL, 301-redirected to the single pricing page: never advertise it as canonical.
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/pricing/'
      : 'https://www.yassinechouraichi.com/pricing/';
  } else if (currentRoute === 'seo') {
    title = isEn
      ? 'International SEO Consulting & Strategy | Y.CHOURAICHI'
      : 'Expert SEO Maroc : Améliorer Votre Référencement sur Google';
    description = isEn
      ? 'Scale your organic search visibility with senior SEO consulting by Yassine Chouraichi. Technical audits, commercial intent clustering, Core Web Vitals, and compound ROI.'
      : 'Améliorez votre référencement naturel au Maroc avec un expert SEO & ingénieur web : audit, SEO technique, local, e-commerce, GEO et tarifs clairs en DH.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/seo/'
      : 'https://www.yassinechouraichi.com/seo/';
  } else if (currentRoute === 'local-seo') {
    title = isEn
      ? 'Local SEO Services | Google Map Pack & Maps · Y.CHOURAICHI'
      : 'SEO Local Maroc & Casablanca : Google Maps & Fiche GBP';
    description = isEn
      ? 'Drive high-intent local customers to your business. Comprehensive Google Business Profile optimization, citation audits, and prominent map pack rankings.'
      : 'Référencement local au Maroc (Casablanca, Rabat, Marrakech) : optimisation fiche Google Business Profile, Google Maps, avis clients et NAP. Audit offert.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/seo/local-seo/'
      : 'https://www.yassinechouraichi.com/seo/referencement-local/';
  } else if (currentRoute === 'technical-seo') {
    title = isEn
      ? 'Technical SEO Consultant : Crawl, JS Rendering & Speed QA'
      : 'SEO Technique Maroc : Core Web Vitals, Crawl & Indexation';
    description = isEn
      ? 'Independent technical SEO consultant and full-stack engineer: server log audits, React/Next.js SSR, Core Web Vitals, Schema @graph, and PR-ready fixes.'
      : 'Ingénieur SEO technique au Maroc : optimisation Core Web Vitals (LCP, INP, CLS), indexation, rendu JavaScript, canonicals et sprint technique en 2 semaines.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/seo/technical-seo/'
      : 'https://www.yassinechouraichi.com/seo/referencement-technique/';
  } else if (currentRoute === 'seo-audit') {
    title = isEn
      ? 'Forensic SEO Audit Services : Traffic Drop & Technical QA'
      : 'Audit & Analyse SEO Maroc : Diagnostic Complet & Plan 2026';
    description = isEn
      ? 'Senior forensic SEO audit for traffic drops, Core Update recovery, crawl traps, and JS rendering issues. Manual engineering diagnostics & P0/P1 roadmap.'
      : 'Audit et analyse SEO complet au Maroc : diagnostic technique, sémantique et concurrentiel sur 40+ points, livrable priorisé et tarifs clairs en DH.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/seo/seo-audit/'
      : 'https://www.yassinechouraichi.com/seo/audit-seo/';
  } else if (currentRoute === 'ecommerce-seo') {
    title = isEn
      ? 'Ecommerce SEO Services | Scale Online Revenue · Y.CHOURAICHI'
      : 'Référencement Site E-commerce Maroc : SEO Boutique 2026';
    description = isEn
      ? 'Turn search queries into steady online orders. Strategic category architecture, clean faceted navigation handling, and high-impact product page SEO.'
      : 'Référencement site e-commerce au Maroc (Shopify, WooCommerce, PrestaShop) : architecture catégories, filtres, fiches produits, Schema Product et ventes.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/seo/ecommerce-seo/'
      : 'https://www.yassinechouraichi.com/seo/seo-ecommerce/';
  } else if (currentRoute === 'international-seo') {
    title = isEn
      ? 'Multilingual SEO Strategy | Global Growth · Y.CHOURAICHI'
      : 'Référencement International Maroc : Hreflang & Multilingue';
    description = isEn
      ? 'Expand seamlessly into foreign markets. Flawless reciprocal hreflang architecture, localized search intent alignment, and international domain strategy.'
      : 'Référencement international depuis le Maroc : architecture multilingue (FR/EN/AR), balises hreflang, transcréation et netlinking export. Audit offert.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/seo/international-seo/'
      : 'https://www.yassinechouraichi.com/seo/seo-international/';
  } else if (currentRoute === 'keyword-research-content') {
    title = isEn
      ? 'Keyword Site Analysis & Search Intent Strategy · Topic Maps'
      : 'Recherche de Mots-Clés SEO & Stratégie de Contenu au Maroc';
    description = isEn
      ? 'In-depth keyword site analysis, competitor gap mapping, cannibalization cleanup, and commercial topical clusters engineered to rank Page 1 and convert.'
      : 'Étude sémantique et recherche de mots-clés SEO au Maroc : analyse d’intention, cocons sémantiques anti-cannibalisation, briefs éditoriaux et ROI Google.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/seo/keyword-research-content/'
      : 'https://www.yassinechouraichi.com/seo/recherche-mots-cles-contenu/';
  } else if (currentRoute === 'geo-ai-search') {
    title = isEn
      ? 'Generative Engine Optimization | AI Search · Y.CHOURAICHI'
      : 'Référencement IA & GEO Maroc : Visibilité ChatGPT & Google';
    description = isEn
      ? 'Position your brand prominently within AI search engines. Authoritative entity management, direct answer formatting for ChatGPT, Perplexity, and Gemini.'
      : 'Expert référencement IA (GEO) au Maroc : positionnez votre marque dans ChatGPT, Perplexity et Google AI Overviews grâce aux entités, llms.txt et JSON-LD.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/seo/geo-ai-search/'
      : 'https://www.yassinechouraichi.com/seo/geo-recherche-ia/';
  } else if (currentRoute === 'seo-maroc') {
    title = isEn
      ? 'SEO Consultant & Agency Alternative in Morocco · Google.ma'
      : 'Référencement Naturel Maroc : Consultant SEO & Croissance';
    description = isEn
      ? 'Looking for an SEO agency in Morocco? Work directly with a senior SEO engineer in Casablanca for Google.ma rankings, technical SEO, and measurable leads.'
      : 'Boostez votre visibilité sur Google.ma : stratégie de référencement naturel au Maroc pour PME et B2B, SEO technique, contenu et GEO. Audit initial offert.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/seo/seo-morocco/'
      : 'https://www.yassinechouraichi.com/seo/seo-maroc/';
  } else if (currentRoute === 'consulting-pricing') {
    title = isEn
      ? 'Monthly SEO Consulting & Pricing : Transparent Retainers'
      : 'Combien Coûte le SEO au Maroc ? Tarifs & Devis SEO (2026)';
    description = isEn
      ? 'Transparent monthly SEO consulting pricing with zero lock-in: clear USD/EUR/GBP retainers, month-by-month deliverables, direct senior execution, and ROI.'
      : 'Prix du SEO au Maroc en 2026 : fourchettes en DH (audit, SEO local, PME, e-commerce), facteurs de coût, comparatif consultant vs agence et devis sous 24h.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/seo/consulting-pricing/'
      : 'https://www.yassinechouraichi.com/seo/tarifs-consultant-seo/';
  } else if (currentRoute === 'pricing') {
    title = isEn
      ? 'Web Development & Digital Pricing : Packages & Estimator'
      : 'Tarif Création Site Web & Forfaits Digitaux Maroc · Devis';
    description = isEn
      ? 'Transparent web development & digital pricing starting from 1,500 DH (~$150 / 140 €). Explore fixed-price web packages, custom apps, and instant project cost estimation.'
      : 'Estimez le prix de votre site web (vitrine, e-commerce, React) ou forfait digital au Maroc dès 1 500 DH. Simulateur en direct, livrables clairs et devis sous 24h.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/pricing/'
      : 'https://www.yassinechouraichi.com/pricing/';
  } else if (currentRoute === 'book-a-call') {
    title = isEn
      ? 'Book a Free 30-Min Strategy Call | Yassine Chouraichi'
      : 'Réserver une Consultation Stratégique SEO Gratuite 30min';
    description = isEn
      ? 'Schedule a free 30-minute one-on-one consultation with senior consultant Yassine CHOURAICHI to inspect your search performance and growth priorities.'
      : 'Planifiez un entretien individuel offert de 30 minutes avec Yassine CHOURAICHI pour diagnostiquer vos freins de visibilité et définir votre plan d’action.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/book-a-call/'
      : 'https://www.yassinechouraichi.com/book-a-call/';
  } else if (currentRoute === 'blog') {
    title = isEn
      ? 'SEO Blog & Search Growth Insights | Yassine Chouraichi'
      : 'Blog SEO & Analyses Techniques Stratégiques | Guides';
    description = isEn
      ? 'In-depth engineering blueprints, Core Web Vitals case studies, and advanced SEO experiments by Yassine Chouraichi.'
      : 'Analyses approfondies, guides d’ingénierie SEO, benchmarks et méthodologies d’acquisition Google par Yassine Chouraichi.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/blog/'
      : 'https://www.yassinechouraichi.com/blog/';
  } else if (currentRoute === 'privacy-policy') {
    title = isEn
      ? 'Privacy Policy | Data Protection & GDPR | Yassine Chouraichi'
      : 'Politique de Confidentialité : Protection Données CNDP';
    description = isEn
      ? 'Transparent privacy policy detailing data processing, retention, international security, and user rights under GDPR and Moroccan Law 09-08.'
      : 'Politique de confidentialité officielle encadrant la collecte, le traitement et vos droits d’accès selon la Loi 09-08 marocaine (CNDP) et le RGPD européen.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/privacy-policy/'
      : 'https://www.yassinechouraichi.com/privacy-policy/';
  } else if (currentRoute === 'cookie-policy') {
    title = isEn
      ? 'Cookie Policy : Tracker Inventory & Data Privacy Guide'
      : 'Politique des Cookies : Gestion des Traceurs & RGPD';
    description = isEn
      ? 'Comprehensive cookie inventory, session storage disclosure, Google Consent Mode v2, technical tracking mechanisms and direct preference management.'
      : 'Inventaire transparent des cookies et traceurs, conformité directive ePrivacy et centre de gestion des préférences utilisateurs.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/cookie-policy/'
      : 'https://www.yassinechouraichi.com/cookie-policy/';
  } else if (currentRoute === 'terms') {
    title = isEn
      ? 'Terms and Conditions | Legal Agreements · Y.CHOURAICHI'
      : 'Conditions Générales de Services & CGU | Yassine Chouraichi';
    description = isEn
      ? 'Terms governing SEO consulting engagements, web development deliverables, obligation of means, intellectual property, and billing.'
      : 'Conditions contractuelles régissant les prestations de conseil SEO, les livrables d’ingénierie web, l’obligation de moyens et la propriété intellectuelle.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/terms-and-conditions/'
      : 'https://www.yassinechouraichi.com/terms-and-conditions/';
  } else if (currentRoute === 'legal-notice') {
    title = isEn
      ? 'Legal Notice & Imprint : Statutory Disclosure Guide'
      : 'Mentions Légales : Éditeur & Hébergement · Y.CHOURAICHI';
    description = isEn
      ? 'Statutory disclosure regarding site ownership, professional registration, cloud hosting infrastructure, and publishing director.'
      : 'Informations réglementaires obligatoires relatives à l’éditeur du site, son immatriculation, l’hébergeur et la direction de la publication.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/legal-notice/'
      : 'https://www.yassinechouraichi.com/legal-notice/';
  } else if (currentRoute === 'accessibility') {
    title = isEn
      ? 'Accessibility Statement : WCAG 2.2 AA · Y.CHOURAICHI'
      : 'Déclaration d’Accessibilité : Normes Web WCAG 2.2 AA';
    description = isEn
      ? 'Formal accessibility commitment, keyboard navigability specifications, screen reader compliance, high-contrast support, and direct contact details.'
      : 'Engagement formel en matière d’accessibilité numérique, navigabilité clavier, compatibilité lecteurs d’écran et conformité WCAG 2.2 niveau AA.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/accessibility/'
      : 'https://www.yassinechouraichi.com/accessibility/';
  } else if (currentRoute === 'privacy-requests') {
    title = isEn
      ? 'Privacy Requests | Exercise Your Rights | Yassine Chouraichi'
      : 'Exercice des Droits Personnels : Portail CNDP & RGPD';
    description = isEn
      ? 'Direct portal to submit data access, rectification, objection, or erasure requests under applicable international privacy laws.'
      : 'Formulaire officiel et sécurisé pour exercer vos droits d’accès, de rectification, de suppression ou d’opposition sur vos données personnelles.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/privacy-requests/'
      : 'https://www.yassinechouraichi.com/privacy-requests/';
  } else if (currentRoute === 'disclaimer') {
    title = isEn
      ? 'Disclaimer & SEO Reality : Algorithmic Risk Guidance'
      : 'Avertissement Légal & Réalité SEO : Algorithmes Google';
    description = isEn
      ? 'Professional disclosure clarifying search engine ranking limits, generative AI variations, and the historical nature of case studies.'
      : 'Mise en garde professionnelle précisant l’obligation de moyens en SEO, la variabilité des moteurs IA et la portée des études de cas publiées.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/disclaimer/'
      : 'https://www.yassinechouraichi.com/disclaimer/';
  } else if (currentRoute === 'admin-dashboard') {
    title = 'Système d’Administration Sécurisé | Yassine Chouraichi';
    description = 'Espace de gestion interne et suivi des prospects.';
    canonical = 'https://www.yassinechouraichi.com/my-admin-portfolio-dashboard';
    noindex = true;
  } else if (currentRoute === 'sign-invoice') {
    title = 'Signature Électronique Sécurisée | Yassine Chouraichi';
    description = 'Portail privé de consultation et de signature électronique certifiée.';
    canonical = 'https://www.yassinechouraichi.com/';
    noindex = true;
  } else if (currentRoute === '404') {
    title = isEn
      ? 'Page Not Found (404) | Yassine Chouraichi'
      : 'Page Introuvable (404) | Yassine Chouraichi';
    description = isEn
      ? 'The requested page could not be found on this domain.'
      : 'La page demandée est introuvable sur ce domaine.';
    canonical = 'https://www.yassinechouraichi.com/';
  } else {
    // Homepage
    title = isEn
      ? 'SEO Consultant & Search Growth Strategist | Y.CHOURAICHI'
      : 'Consultant SEO Maroc : Expert Référencement & Dev Web';
    description = isEn
      ? 'Work with Yassine Chouraichi to improve search visibility, attract qualified organic traffic and build a stronger online presence.'
      : 'Yassine Chouraichi, consultant SEO au Maroc et ingénieur web : audits techniques, SEO local, e-commerce, GEO/IA et création de sites rapides. Devis 24h.';
    canonical = isEn
      ? 'https://www.yassinechouraichi.com/en/'
      : 'https://www.yassinechouraichi.com/';
  }

  const pageMedia = getRouteMediaLocalized(currentRoute, lang);

  document.title = title;
  updateMetaTag('meta[name="description"]', 'content', description);
  updateMetaTag('link[rel="canonical"]', 'href', canonical);
  updateMetaTag('meta[property="og:title"]', 'content', title);
  updateMetaTag('meta[property="og:description"]', 'content', description);
  updateMetaTag('meta[property="og:url"]', 'content', canonical);
  updateMetaTag('meta[property="og:locale"]', 'content', isEn ? 'en_US' : 'fr_FR');
  updateMetaTag('meta[property="og:image"]', 'content', pageMedia.url);
  updateMetaTag('meta[property="og:image:width"]', 'content', String(pageMedia.width));
  updateMetaTag('meta[property="og:image:height"]', 'content', String(pageMedia.height));
  updateMetaTag('meta[property="og:image:alt"]', 'content', pageMedia.alt);
  updateMetaTag('meta[name="twitter:card"]', 'content', 'summary_large_image');
  updateMetaTag('meta[name="twitter:title"]', 'content', title);
  updateMetaTag('meta[name="twitter:description"]', 'content', description);
  updateMetaTag('meta[name="twitter:image"]', 'content', pageMedia.url);
  updateMetaTag('meta[name="twitter:image:alt"]', 'content', pageMedia.alt);

  // Robots meta: utility pages stay out of the index; indexable pages explicitly allow large SERP image previews
  if (currentRoute === 'sign-invoice' || currentRoute === 'admin-dashboard') {
    updateMetaTag('meta[name="robots"]', 'content', 'noindex, nofollow');
  } else if (noindex) {
    updateMetaTag('meta[name="robots"]', 'content', 'noindex, follow');
  } else {
    updateMetaTag('meta[name="robots"]', 'content', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
  }

  // Official Minimalist Brand Favicon
  updateMetaTag('link[rel="icon"][type="image/svg+xml"]', 'href', '/favicon.svg');
  updateMetaTag('link[rel="shortcut icon"]', 'href', '/favicon.ico');
}
