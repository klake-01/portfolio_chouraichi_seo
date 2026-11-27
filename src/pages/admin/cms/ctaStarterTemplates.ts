/**
 * Starter CTA templates for the template manager. Each one follows the same conversion pattern:
 * a heading that names the reader's problem or goal, one sentence of concrete scope, and a button
 * that starts with a verb and says what happens next. Destinations are real pages of the site.
 * No figures, guarantees or client claims: those belong to the person writing the final copy.
 */

export interface CtaStarterCopy {
  title: string;
  description: string;
  buttonText: string;
  destinationUrl: string;
}

export interface CtaStarter {
  id: string;
  name: string;
  intent: string;
  ctaType: 'SEO_AUDIT' | 'BOOK_CALL' | 'QUOTATION' | 'SILO_SERVICE';
  visualStyle: 'MINT_HIGHLIGHT' | 'OBSIDIAN_EXECUTIVE' | 'MINIMAL_BORDER';
  fr: CtaStarterCopy;
  en: CtaStarterCopy;
}

export const CTA_STARTERS: CtaStarter[] = [
  {
    id: 'audit',
    name: 'Audit SEO',
    intent: 'Article diagnostic, lecteur qui constate un problème',
    ctaType: 'SEO_AUDIT',
    visualStyle: 'MINT_HIGHLIGHT',
    fr: {
      title: 'Votre site freine-t-il votre visibilité sur Google ?',
      description: 'Un audit technique de l’indexation, de la vitesse et de la structure, avec des actions classées par impact.',
      buttonText: 'Demander un audit SEO',
      destinationUrl: '/seo/audit-seo/'
    },
    en: {
      title: 'Is your website holding back its Google visibility?',
      description: 'A technical audit of indexing, speed and site structure, with fixes ranked by impact.',
      buttonText: 'Request an SEO audit',
      destinationUrl: '/en/seo/seo-audit/'
    }
  },
  {
    id: 'call',
    name: 'Appel stratégique',
    intent: 'Fin d’article, lecteur prêt à passer à l’action',
    ctaType: 'BOOK_CALL',
    visualStyle: 'OBSIDIAN_EXECUTIVE',
    fr: {
      title: 'Parlons de vos objectifs d’acquisition',
      description: 'Un échange direct pour faire le point sur votre site, vos blocages et les priorités des prochains mois.',
      buttonText: 'Réserver un appel',
      destinationUrl: '/book-a-call/'
    },
    en: {
      title: 'Let’s talk about your growth goals',
      description: 'A direct conversation about your website, what is blocking it and what to prioritise next.',
      buttonText: 'Book a call',
      destinationUrl: '/en/book-a-call/'
    }
  },
  {
    id: 'pricing',
    name: 'Estimation de budget',
    intent: 'Lecteur qui compare les prix ou les prestataires',
    ctaType: 'QUOTATION',
    visualStyle: 'MINT_HIGHLIGHT',
    fr: {
      title: 'Combien coûterait votre projet ?',
      description: 'Estimez votre budget en quelques clics : formules, options et délais affichés sans demande de devis.',
      buttonText: 'Estimer mon budget',
      destinationUrl: '/pricing/'
    },
    en: {
      title: 'What would your project cost?',
      description: 'Estimate your budget in a few clicks: packages, options and timelines shown upfront.',
      buttonText: 'Estimate my budget',
      destinationUrl: '/en/pricing/'
    }
  },
  {
    id: 'technical',
    name: 'SEO technique',
    intent: 'En cours de lecture, sujet crawl / rendu / performance',
    ctaType: 'SILO_SERVICE',
    visualStyle: 'MINIMAL_BORDER',
    fr: {
      title: 'Besoin d’aller plus loin sur le SEO technique ?',
      description: 'Crawl, rendu JavaScript, Core Web Vitals et données structurées : la prestation complète.',
      buttonText: 'Voir la prestation',
      destinationUrl: '/seo/referencement-technique/'
    },
    en: {
      title: 'Need to go further with technical SEO?',
      description: 'Crawling, JavaScript rendering, Core Web Vitals and structured data: the full service.',
      buttonText: 'See the service',
      destinationUrl: '/en/seo/technical-seo/'
    }
  },
  {
    id: 'ecommerce',
    name: 'SEO e-commerce',
    intent: 'Articles boutique, catalogue, fiches produits',
    ctaType: 'SILO_SERVICE',
    visualStyle: 'MINT_HIGHLIGHT',
    fr: {
      title: 'Votre boutique perd-elle du trafic organique ?',
      description: 'Fiches produits, catégories et facettes : un SEO e-commerce pensé pour les pages qui vendent.',
      buttonText: 'Découvrir le SEO e-commerce',
      destinationUrl: '/seo/seo-ecommerce/'
    },
    en: {
      title: 'Is your store losing organic traffic?',
      description: 'Product pages, categories and facets: e-commerce SEO built around the pages that sell.',
      buttonText: 'Explore e-commerce SEO',
      destinationUrl: '/en/seo/ecommerce-seo/'
    }
  },
  {
    id: 'geo',
    name: 'GEO / recherche IA',
    intent: 'Articles sur ChatGPT, AI Overviews, moteurs de réponse',
    ctaType: 'SILO_SERVICE',
    visualStyle: 'OBSIDIAN_EXECUTIVE',
    fr: {
      title: 'Votre marque est-elle citée par les moteurs IA ?',
      description: 'ChatGPT, Perplexity, AI Overviews : rendez vos contenus citables par les moteurs de réponse.',
      buttonText: 'Découvrir le GEO',
      destinationUrl: '/seo/geo-recherche-ia/'
    },
    en: {
      title: 'Is your brand cited by AI search engines?',
      description: 'ChatGPT, Perplexity, AI Overviews: make your content citable by answer engines.',
      buttonText: 'Explore GEO',
      destinationUrl: '/en/seo/geo-ai-search/'
    }
  },
  {
    id: 'redesign',
    name: 'Refonte sans perte',
    intent: 'Articles migration, refonte, changement de CMS',
    ctaType: 'SILO_SERVICE',
    visualStyle: 'MINT_HIGHLIGHT',
    fr: {
      title: 'Refaire votre site sans perdre votre trafic',
      description: 'Redirections, migration des contenus et performance : une refonte préparée pour Google dès le départ.',
      buttonText: 'Voir la refonte de site',
      destinationUrl: '/web-development/website-redesign/'
    },
    en: {
      title: 'Redesign your website without losing traffic',
      description: 'Redirects, content migration and performance: a redesign prepared for search from day one.',
      buttonText: 'See website redesign',
      destinationUrl: '/en/web-development/website-redesign/'
    }
  },
  {
    id: 'maintenance',
    name: 'Maintenance & performance',
    intent: 'Articles après lancement, sécurité, vitesse',
    ctaType: 'SILO_SERVICE',
    visualStyle: 'MINIMAL_BORDER',
    fr: {
      title: 'Gardez un site rapide et à jour après le lancement',
      description: 'Mises à jour, surveillance et corrections de performance prises en charge en continu.',
      buttonText: 'Voir la maintenance',
      destinationUrl: '/web-development/maintenance-performance/'
    },
    en: {
      title: 'Keep your website fast and up to date after launch',
      description: 'Updates, monitoring and performance fixes handled continuously.',
      buttonText: 'See maintenance plans',
      destinationUrl: '/en/web-development/maintenance-performance/'
    }
  }
];

// ------------------------------------------------------------------ conversion checks

const VERBS_FR = /^(demander|réserver|reserver|estimer|voir|découvrir|decouvrir|obtenir|télécharger|telecharger|lancer|parler|recevoir|calculer|planifier|consulter|accéder|acceder|commencer|discuter|contacter|prendre|comparer|tester|lire|explorer|écrire|ecrire|recevez|obtenez|réservez|demandez|estimez|découvrez|téléchargez)\b/i;
const VERBS_EN = /^(request|book|get|see|explore|estimate|download|start|talk|discover|view|calculate|schedule|check|try|compare|read|contact|plan|claim|find|audit|grow|fix|join|message|chat)\b/i;
const GENERIC = /^(en savoir plus|cliquez ici|cliquer ici|plus d’infos|plus d'infos|envoyer|valider|learn more|click here|read more|submit|more info|here)$/i;

export interface CtaCheck {
  id: string;
  ok: boolean;
  label: string;
  tip: string;
}

export function runCtaChecks(
  form: { title: string; description: string; buttonText: string; destinationUrl: string; language: string },
  knownPaths: string[]
): CtaCheck[] {
  const en = form.language === 'en';
  const title = form.title.trim();
  const desc = form.description.trim();
  const btn = form.buttonText.trim();
  const url = form.destinationUrl.trim();
  const words = btn ? btn.split(/\s+/).length : 0;
  const internal = url.startsWith('/');
  const normalized = url.split(/[?#]/)[0].replace(/([^/])$/, '$1/');

  const checks: CtaCheck[] = [
    {
      id: 'title-length',
      ok: title.length >= 25 && title.length <= 90,
      label: 'Titre de 25 à 90 caractères',
      tip: title.length < 25 ? 'Nommez le problème ou le résultat attendu.' : 'Raccourcissez : le titre doit se lire d’un coup d’œil.'
    },
    {
      id: 'title-reader',
      // A question, "you/your", or a French imperative ("Gardez…", "Découvrez…") all address the reader.
      ok: /\?$/.test(title) || (en ? /\b(you|your)\b/i : /(\b(vous|votre|vos)\b|^\p{L}+ez\b)/iu).test(title),
      label: 'Le titre parle au lecteur',
      tip: en ? 'Ask a question or address “you / your”.' : 'Posez une question ou adressez-vous au lecteur (vous, votre).'
    },
    {
      id: 'description',
      ok: desc.length >= 50 && desc.length <= 200,
      label: 'Description concrète (50 à 200 caractères)',
      tip: 'Une phrase qui dit ce que le lecteur obtient, sans promesse chiffrée.'
    },
    {
      id: 'button-verb',
      ok: Boolean(btn) && (en ? VERBS_EN : VERBS_FR).test(btn) && !GENERIC.test(btn),
      label: 'Bouton qui commence par un verbe d’action',
      tip: en ? 'e.g. “Request an audit”, “Book a call”. Avoid “Learn more”.' : 'Ex. « Demander un audit », « Réserver un appel ». Évitez « En savoir plus ».'
    },
    {
      id: 'button-length',
      ok: words >= 2 && words <= 5 && btn.length <= 28,
      label: 'Bouton de 2 à 5 mots, une ligne sur mobile',
      tip: `${btn.length}/28 caractères, ${words} mot(s).`
    },
    {
      id: 'destination-lang',
      ok: !internal || (en ? url.startsWith('/en/') : !url.startsWith('/en/')),
      label: 'Destination dans la langue du CTA',
      tip: en ? 'English CTAs link to /en/ pages.' : 'Un CTA français pointe vers une page sans /en/.'
    }
  ];

  if (internal && knownPaths.length) {
    checks.push({
      id: 'destination-live',
      ok: knownPaths.some((p) => p.replace(/([^/])$/, '$1/') === normalized),
      label: 'Destination publiée sur le site',
      tip: 'Choisissez une page de la liste proposée sous le champ Destination.'
    });
  }
  return checks;
}
