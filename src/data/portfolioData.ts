export type Language = 'fr' | 'en';

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  tagline: string;
  description: string;
  benefits: string[];
  deliverables: string[];
  icon: string;
}

export interface ProblemItem {
  id: string;
  number: string;
  title: string;
  quote: string;
  description: string;
  solutionHighlight: string;
}

export interface CaseStudyItem {
  id: string;
  title: string;
  clientContext: string;
  category: string;
  challenge: string;
  strategy: string;
  outcome: string;
  metrics: { label: string; value: string; change: string }[];
  methodologyNotes: string;
  image: string;
  imageAlt?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  industry: string;
  category: string;
  objective: string;
  description: string;
  services: string[];
  coverImage: string;
  impactHighlight: string;
  deliverables: string[];
  timeline: string;
}

export interface ProcessItem {
  number: string;
  title: string;
  summary: string;
  description: string;
  keyDeliverables: string[];
}

export interface TestimonialItem {
  quote: string;
  name: string;
  role: string;
  company: string;
  location: string;
  context: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ValuePropItem {
  title: string;
  description: string;
  icon: string;
}

export interface DifferentiatorItem {
  title: string;
  description: string;
  detail: string;
  icon: string;
}

export interface LocaleContent {
  nav: {
    about: string;
    services: string;
    results: string;
    work: string;
    process: string;
    faq: string;
    contact: string;
    ctaButton: string;
  };
  hero: {
    availability: string;
    h1: string;
    h1Span1: string;
    h1Span2: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    valueIndicators: {
      val1Title: string;
      val1Desc: string;
      val2Title: string;
      val2Desc: string;
      val3Title: string;
      val3Desc: string;
    };
    dashboardTitle: string;
    dashboardSubtitle: string;
    metric1Label: string;
    metric2Label: string;
    metric3Label: string;
    chartTitle: string;
    chartBadge: string;
    badge1: string;
    badge1Sub: string;
    badge2: string;
    badge2Sub: string;
    serpTitle: string;
    serpSnippet: string;
  };
  trustStrip: {
    label: string;
    heading: string;
    props: ValuePropItem[];
  };
  problems: {
    label: string;
    heading: string;
    description: string;
    items: ProblemItem[];
    thesisLabel: string;
    thesisQuote: string;
    thesisCta: string;
  };
  services: {
    label: string;
    heading: string;
    subtitle: string;
    items: ServiceItem[];
    inquireLabel: string;
  };
  results: {
    label: string;
    heading: string;
    subtitle: string;
    categories: string[];
    items: CaseStudyItem[];
    readDetails: string;
    verifiedLabel: string;
  };
  whyWork: {
    label: string;
    heading: string;
    headingSub: string;
    p1: string;
    p2: string;
    authorName: string;
    authorRole: string;
    authorBadge: string;
    differentiators: DifferentiatorItem[];
  };
  process: {
    label: string;
    heading: string;
    subtitle: string;
    steps: ProcessItem[];
    milestoneLabel: string;
  };
  testimonials: {
    label: string;
    heading: string;
    subtitle: string;
    principles: { title: string; desc: string; icon: string }[];
    items: TestimonialItem[];
  };
  faq: {
    label: string;
    heading: string;
    subtitle: string;
    items: FaqItem[];
  };
  cta: {
    label: string;
    heading: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    reassurance1: string;
    reassurance2: string;
    reassurance3: string;
  };
  contact: {
    label: string;
    heading: string;
    description: string;
    directTitle: string;
    directEmail: string;
    copyLabel: string;
    copiedLabel: string;
    trust1: string;
    trust2: string;
    trust3: string;
    privacyNote: string;
    nameLabel: string;
    emailLabel: string;
    websiteLabel: string;
    serviceLabel: string;
    goalsLabel: string;
    messageLabel: string;
    submitLabel: string;
    submittingLabel: string;
    successTitle: string;
    successMessage: string;
    submitAnother: string;
  };
  auditModal: {
    badge: string;
    title: string;
    description: string;
    placeholder: string;
    btnAction: string;
    btnAuditing: string;
    scoreLabel: string;
    summaryPrefix: string;
    ctaRemediation: string;
    closeLabel: string;
  };
  footer: {
    description: string;
    signature: string;
    navTitle: string;
    servicesTitle: string;
    copyright: string;
    backToTop: string;
    langSelect: string;
  };
}

export const CONTENT: Record<Language, LocaleContent> = {
  fr: {
    nav: {
      about: 'À propos',
      services: 'Services',
      results: 'Résultats',
      work: 'Réalisations',
      process: 'Méthode',
      faq: 'FAQ',
      contact: 'Contact',
      ctaButton: 'Discutons de votre projet',
    },
    hero: {
      availability: '',
      h1: 'J’aide les entreprises à gagner en visibilité sur Google',
      h1Span1: 'et à attirer',
      h1Span2: 'des clients qualifiés.',
      description:
        'Je suis Yassine CHOURAICHI, consultant SEO et développeur web. J’accompagne les entreprises qui souhaitent améliorer leur visibilité sur Google, attirer les bons visiteurs et transformer leur présence en ligne en opportunités commerciales.',
      primaryCta: 'Discutons de votre projet',
      secondaryCta: 'Voir mes réalisations',
      valueIndicators: {
        val1Title: 'Visibilité Google',
        val1Desc: 'Positionnement sur requêtes stratégiques',
        val2Title: 'Trafic Qualifié',
        val2Desc: 'Visiteurs avec forte intention d’achat',
        val3Title: 'Croissance Pérenne',
        val3Desc: 'Stratégie durable et mesurable',
      },
      dashboardTitle: 'Moteur de Croissance Organique',
      dashboardSubtitle: 'Indicateurs vérifiés Search Console',
      metric1Label: 'Clics Organiques',
      metric2Label: 'Impressions Totales',
      metric3Label: 'Position Moyenne',
      chartTitle: 'Progression des Visiteurs Qualifiés',
      chartBadge: 'Trajectoire mesurée',
      badge1: 'Positions Top 3 : +142%',
      badge1Sub: 'Mots clés commerciaux ciblés',
      badge2: 'Core Web Vitals : 99/100',
      badge2Sub: 'Temps de chargement sub seconde',
      serpTitle: 'Expertise SEO et Développement Web au Maroc | Yassine Chouraichi',
      serpSnippet:
        'Améliorez le positionnement de votre entreprise sur Google. Architecture technique moderne, référencement naturel et acquisition de prospects qualifiés.',
    },
    trustStrip: {
      label: 'PHILOSOPHIE FONDAMENTALE',
      heading: 'Une approche claire, orientée résultats et adaptée à votre activité.',
      props: [
        {
          title: 'Stratégie personnalisée',
          description:
            'Chaque recommandation est construite autour de vos objectifs commerciaux spécifiques et des attentes réelles de vos clients.',
          icon: 'BarChart3',
        },
        {
          title: 'Communication directe',
          description:
            'Vous échangez sans intermédiaire avec un consultant expérimenté qui maîtrise à la fois le code et le référencement.',
          icon: 'Search',
        },
        {
          title: 'Décisions guidées par la donnée',
          description:
            'Toutes les optimisations reposent sur l’analyse précise de la demande sur Google et des comportements de vos visiteurs.',
          icon: 'TrendingUp',
        },
        {
          title: 'Reporting transparent',
          description:
            'Des points réguliers clairs sur l’évolution de vos positions, vos visiteurs qualifiés et les demandes générées.',
          icon: 'Users',
        },
      ],
    },
    problems: {
      label: 'DIAGNOSTIC ET OPPORTUNITÉ',
      heading: 'Votre entreprise mérite d’être trouvée par les bonnes personnes.',
      description:
        'De nombreux dirigeants constatent que leur site web existe sans générer de retombées concrètes. Le manque de visibilité sur Google prive leur activité de prospects à forte intention.',
      items: [
        {
          id: 'invisible',
          number: '01',
          title: 'Invisible sur Google',
          quote: 'Vos clients potentiels recherchent exactement vos services, mais votre entreprise n’apparaît pas dans les premiers résultats.',
          description:
            'Quand un prospect cherche activement une solution, il utilise Google. Si votre site souffre d’erreurs techniques ou d’un manque d’autorité thématique, vos concurrents captent ces opportunités à votre place.',
          solutionHighlight: 'Audit technique, ciblage de mots clés commerciaux et structuration du site',
        },
        {
          id: 'low-conversion',
          number: '02',
          title: 'Trafic Sans Résultats Concrets',
          quote: 'Des internautes visitent votre site internet, mais très peu vous contactent ou demandent un devis.',
          description:
            'Générer du trafic ne suffit pas. Un site lent, un message confus ou une navigation complexe font fuir les visiteurs. La visibilité doit s’accompagner d’un parcours clair vers l’action.',
          solutionHighlight: 'Optimisation de la vitesse, clarté éditoriale et parcours de conversion',
        },
        {
          id: 'competitors-ahead',
          number: '03',
          title: 'Concurrents Qui Prennent l’Avantage',
          quote: 'D’autres entreprises de votre secteur occupent les premières positions et attirent les meilleurs clients.',
          description:
            'Les concurrents qui investissent dans une stratégie SEO structurée renforcent leur présence mois après mois, créant un avantage commercial difficile à rattraper sans action ciblée.',
          solutionHighlight: 'Analyse concurrentielle approfondie et positionnement sur requêtes stratégiques',
        },
        {
          id: 'unclear-presence',
          number: '04',
          title: 'Une Présence en Ligne Floue',
          quote: 'Votre site internet ne reflète pas la qualité réelle de votre travail ni votre valeur ajoutée.',
          description:
            'La première impression se joue en quelques secondes. Un site vieilli ou peu ergonomique suscite le doute chez vos prospects. Votre vitrine digitale doit inspirer confiance dès le premier regard.',
          solutionHighlight: 'Développement moderne, expérience fluide et proposition de valeur lisible',
        },
      ],
      thesisLabel: 'CHANGEMENT DE PERSPECTIVE',
      thesisQuote: 'Votre présence en ligne doit fonctionner comme un levier de croissance, pas comme une simple vitrine statique.',
      thesisCta: 'Demander un diagnostic',
    },
    services: {
      label: 'OFFRES ET EXPERTISE',
      heading: 'Des services pensés pour développer votre présence en ligne.',
      subtitle:
        'Des prestations stratégiques et techniques pour rendre votre entreprise facile à trouver, crédible et choisie par vos clients.',
      inquireLabel: 'Demander un devis pour ce service',
      items: [
        {
          id: 'seo-strategy',
          number: '01',
          title: 'Stratégie SEO et Croissance Organique',
          tagline: 'Visibilité sur Google et acquisition qualifiée',
          description:
            'Bâtissez une présence solide sur Google pour connecter votre entreprise avec des personnes qui recherchent activement vos services.',
          benefits: [
            'Meilleure visibilité sur les requêtes à forte intention commerciale',
            'Positionnement durable face à vos concurrents directs',
            'Attraction de visiteurs qualifiés prêts à vous solliciter',
            'Développement d’un canal d’acquisition pérenne et rentable',
          ],
          deliverables: [
            'Audit complet de visibilité et d’indexation',
            'Recherche et hiérarchisation de mots clés stratégiques',
            'Optimisation sémantique des pages prioritaires',
            'Maillage interne et arborescence de contenus',
          ],
          icon: 'Compass',
        },
        {
          id: 'web-development',
          number: '02',
          title: 'Conception et Développement Web Optimisé',
          tagline: 'Performance technique et parcours de conversion',
          description:
            'Créez un site web rapide, fluide et moderne qui valorise votre savoir-faire et incite naturellement vos visiteurs à prendre contact.',
          benefits: [
            'Image de marque professionnelle et soignée',
            'Chargement instantané respectant les standards Core Web Vitals',
            'Ergonomie exemplaire sur mobile, tablette et ordinateur',
            'Architecture pensée dès la conception pour le référencement naturel',
          ],
          deliverables: [
            'Développement React et TypeScript sur mesure',
            'Intégration responsive haute fidélité',
            'Données structurées Schema.org pour Google',
            'Optimisation complète de la vitesse d’affichage',
          ],
          icon: 'Layout',
        },
        {
          id: 'local-seo',
          number: '03',
          title: 'SEO Local et Google Business Profile',
          tagline: 'Présence géographique et clients de proximité',
          description:
            'Permettez aux clients de votre région ou ville de vous trouver en priorité lorsqu’ils cherchent un professionnel près de chez eux.',
          benefits: [
            'Apparition renforcée dans les recherches locales et Google Maps',
            'Augmentation des appels téléphoniques et visites sur place',
            'Optimisation de la fiche Google Business Profile',
            'Cohérence des informations professionnelles locales',
          ],
          deliverables: [
            'Audit et paramétrage complet de votre fiche Google',
            'Gestion des avis et signaux de confiance locaux',
            'Contenus optimisés pour vos zones géographiques clés',
            'Données d’entreprise locale structurées',
          ],
          icon: 'ShoppingBag',
        },
        {
          id: 'ecommerce-seo',
          number: '04',
          title: 'SEO E-commerce et Stratégie de Contenu',
          tagline: 'Découverte de produits et ventes en ligne',
          description:
            'Aidez votre boutique en ligne à se démarquer sur Google et transformez la recherche organique en ventes régulières.',
          benefits: [
            'Meilleur référencement de vos fiches produits et catégories',
            'Navigation claire guidant l’acheteur vers la commande',
            'Affichage enrichi des prix et disponibilités dans Google',
            'Contenus guides répondant aux hésitations d’achat',
          ],
          deliverables: [
            'Balisage Schema Merchant pour catalogue de produits',
            'Gestion du budget de crawl sur filtres et facettes',
            'Stratégie de cocons sémantiques et guides d’achat',
            'Audit des freins de conversion sur mobile',
          ],
          icon: 'FileText',
        },
      ],
    },
    results: {
      label: 'RÉSULTATS ET RETOURS D’EXPÉRIENCE',
      heading: 'Des progrès mesurables, au service de vos objectifs.',
      subtitle:
        'Le succès ne se résume pas à des chiffres abstraits. Il s’évalue à travers des améliorations concrètes qui servent le développement de votre activité.',
      categories: ['Tous les projets', 'Visibilité Organique', 'E-commerce', 'Technique et Vitesse'],
      readDetails: 'Découvrir la méthodologie',
      verifiedLabel: 'Étude documentée',
      items: [
        {
          id: 'saas-pipeline',
          title: 'Accélération du Référencement pour Solution B2B',
          clientContext: 'Plateforme technologique professionnelle',
          category: 'Visibilité Organique',
          challenge:
            'Une entreprise en forte croissance dépendait lourdement de la publicité payante. Son site souffrait de lenteurs techniques et d’un manque de structure sur les requêtes commerciales.',
          strategy:
            'Restructuration complète de l’arborescence par pôles thématiques, correction des freins d’indexation et refonte des pages d’atterrissage prioritaires pour un chargement instantané.',
          outcome:
            'Progression de 184% des visites issues des moteurs de recherche en 9 mois, avec une hausse constante des demandes de démonstration qualifiées.',
          metrics: [
            { label: 'Visites Organiques', value: '+184%', change: 'Sur 9 mois d’accompagnement' },
            { label: 'Demandes Qualifiées', value: '+76%', change: 'Depuis le référencement' },
            { label: 'Score Core Web Vitals', value: '98/100', change: 'Progression depuis 48' },
          ],
          methodologyNotes: 'Données vérifiées via Google Search Console et analytics de conversion.',
          image: '/src/assets/images/project_saas_analytics_1794156535272.webp',
          imageAlt: 'Tableau de bord de trafic organique pour une solution B2B SaaS avec progression de 184% des visites issues des moteurs de recherche.',
        },
        {
          id: 'ecommerce-growth',
          title: 'Refonte Sémantique et Catégories E-commerce',
          clientContext: 'Boutique en ligne art de vivre et décoration',
          category: 'E-commerce',
          challenge:
            'Des produits soignés mais relégués en page 3 et 4 sur les termes d’achat les plus recherchés. Présence d’URLs dupliquées bloquant l’exploration des robots.',
          strategy:
            'Mise en place de balises canoniques rigoureuses, intégration des données structurées Merchant et réécriture ciblée des descriptions de collections.',
          outcome:
            'Chiffre d’affaires issu de la recherche organique multiplié par plus de 2 sur un an. 34 expressions clés désormais classées parmi les 3 premiers résultats.',
          metrics: [
            { label: 'Revenu Organique', value: '+210%', change: 'Évolution sur 12 mois' },
            { label: 'Mots Clés Top 3', value: '34 requêtes', change: 'Précédemment en page 4' },
            { label: 'Taux de Conversion Mobile', value: '3.9%', change: 'Progression de 1.4%' },
          ],
          methodologyNotes: 'Suivi via analytics e-commerce et rapports de performance Search Console.',
          image: '/src/assets/images/project_ecommerce_organic_1794156535213.webp',
          imageAlt: 'Refonte sémantique et optimisation des catégories e-commerce générant plus de 210% de chiffre d’affaires organique.',
        },
        {
          id: 'architecture-local',
          title: 'Ingénierie Web et Visibilité pour Cabinet Professionnel',
          clientContext: 'Cabinet d’architecture contemporaine',
          category: 'Technique et Vitesse',
          challenge:
            'Un site riche en photographies qui mettait près de 7 secondes à charger, sans aucune donnée structurée ni visibilité sur les appels d’offres régionaux.',
          strategy:
            'Développement complet sur socle moderne avec compression dynamique des visuels, intégration Schema.org et création d’études de projets valorisant l’expertise.',
          outcome:
            'Obtention d’un score PageSpeed de 99 sur 100 et triplement des demandes de contact professionnelles sur les marchés ciblés.',
          metrics: [
            { label: 'Temps de Chargement', value: '0.8s', change: 'Réduit depuis 6.8s' },
            { label: 'Demandes Professionnelles', value: '+140%', change: 'Contacts qualifiés' },
            { label: 'Score Ergonomie Mobile', value: '100%', change: 'Zéro anomalie technique' },
          ],
          methodologyNotes: 'Contrôlé via Google Lighthouse CI et rapports d’ergonomie.',
          image: '/src/assets/images/project_architectural_portfolio_1794156536130.webp',
          imageAlt: 'Développement web sur mesure et positionnement local sur Google pour un cabinet d’architecture contemporaine.',
        },
      ],
    },
    whyWork: {
      label: '',
      heading: 'Un interlocuteur impliqué,',
      headingSub: 'une stratégie construite autour de votre activité.',
      p1: 'De nombreuses démarches de référencement échouent car elles visent des positions sans lien avec la réalité commerciale de l’entreprise ni le profil de ses clients idéaux.',
      p2: 'En combinant expertise technique en développement web et stratégie d’acquisition sur Google, je crée une passerelle solide entre les critères des moteurs de recherche et les attentes réelles de vos prospects.',
      authorName: 'Yassine CHOURAICHI',
      authorRole: 'Consultant SEO et Développeur Web',
      authorBadge: 'Accompagnement indépendant sur mesure',
      differentiators: [
        {
          title: 'Vision commerciale avant tout',
          description: 'Chaque décision part de vos objectifs d’entreprise et du profil des clients que vous souhaitez attirer.',
          detail: 'Être visible n’a de sens que si cela génère des prises de contact utiles et de nouveaux contrats pour votre entreprise.',
          icon: 'Briefcase',
        },
        {
          title: 'Stratégie guidée par la donnée',
          description: 'Les recommandations s’appuient sur des faits mesurables et non sur de simples intuitions.',
          detail: 'Analyse de la demande réelle sur les moteurs, des opportunités concurrentielles et du comportement des utilisateurs.',
          icon: 'LineChart',
        },
        {
          title: 'Expérience utilisateur au centre',
          description: 'Un site web doit attirer l’internaute mais aussi lui donner envie de vous contacter.',
          detail: 'Temps de réponse très rapides, lisibilité impeccable et parcours fluide sans hésitation.',
          icon: 'HeartHandshake',
        },
        {
          title: 'Pérennité et conformité Google',
          description: 'Construire une visibilité solide qui résiste aux évolutions régulières des algorithmes.',
          detail: 'Respect strict des bonnes pratiques de référencement naturel pour protéger et valoriser votre investissement dans le temps.',
          icon: 'ShieldCheck',
        },
      ],
    },
    process: {
      label: 'MÉTHODOLOGIE ET ÉTAPES',
      heading: 'Une méthode simple, du diagnostic à l’amélioration continue.',
      subtitle:
        'Un déroulement structuré en quatre phases pour garder chaque étape alignée sur vos priorités commerciales.',
      milestoneLabel: 'Livrables clés :',
      steps: [
        {
          number: '01',
          title: 'Découverte et Diagnostic',
          summary: 'Comprendre votre activité, votre audience, vos concurrents et l’état actuel de votre site.',
          description:
            'Nous débutons par une étude approfondie de votre historique, des freins techniques éventuels et du vocabulaire précis employé par vos clients lorsqu’ils recherchent vos services.',
          keyDeliverables: [
            'Audit complet de santé technique et d’indexation',
            'Cartographie de la concurrence et de la demande',
            'Identification des opportunités de gains rapides',
            'Définition des indicateurs de réussite prioritaires',
          ],
        },
        {
          number: '02',
          title: 'Stratégie et Plan d’Action',
          summary: 'Identifier les opportunités clés et concevoir une feuille de route adaptée à vos objectifs.',
          description:
            'Nous traduisons les données en priorités claires. Plutôt que de disperser les efforts, nous ciblons les expressions et les pages qui génèrent directement des prospects qualifiés.',
          keyDeliverables: [
            'Feuille de route priorisée avec échéances',
            'Plan d’arborescence et de maillage interne',
            'Ciblage des requêtes commerciales et informatives',
            'Recommandations d’optimisation du parcours client',
          ],
        },
        {
          number: '03',
          title: 'Exécution Technique et Contenu',
          summary: 'Mettre en œuvre les optimisations avec rigueur sur le plan technique, ergonomique et éditorial.',
          description:
            'Qu’il s’agisse de corriger le code, d’accélérer la vitesse de chargement ou d’enrichir les textes clés, chaque action est réalisée avec soin pour satisfaire à la fois Google et vos visiteurs.',
          keyDeliverables: [
            'Optimisation du code et des critères Core Web Vitals',
            'Intégration des données structurées Schema.org',
            'Optimisation sémantique des pages stratégiques',
            'Amélioration des appels à l’action et formulaires',
          ],
        },
        {
          number: '04',
          title: 'Mesure et Amélioration Continue',
          summary: 'Analyser les résultats, identifier les nouveaux leviers et progresser régulièrement.',
          description:
            'Le référencement se construit dans la durée. Nous surveillons l’évolution des positions et des demandes de contact pour ajuster les actions et consolider vos acquis.',
          keyDeliverables: [
            'Tableau de bord régulier lisible et sans jargon',
            'Suivi précis des positions sur les mots clés clés',
            'Ajustements continus selon les retours terrain',
            'Recommandations d’évolution pour le trimestre suivant',
          ],
        },
      ],
    },
    testimonials: {
      label: 'STANDARDS DE COLLABORATION',
      heading: 'Ils parlent de leur expérience.',
      subtitle:
        'Une collaboration saine repose sur une clarté totale, une écoute attentive et un engagement sincère envers vos résultats.',
      principles: [
        {
          title: 'Transparence complète',
          desc: 'Vous gardez la propriété intégrale de vos outils, de vos comptes et de votre code. Chaque étape vous est expliquée simplement.',
          icon: 'Eye',
        },
        {
          title: 'Méthodes conformes et pérennes',
          desc: 'Aucune technique risquée ni promesse irréaliste. Un travail rigoureux fait pour durer et sécuriser votre marque.',
          icon: 'ShieldCheck',
        },
        {
          title: 'Interlocuteur unique et direct',
          desc: 'Pas de relais auprès de stagiaires. Vous travaillez directement avec moi à chaque étape du projet.',
          icon: 'HeartHandshake',
        },
      ],
      items: [
        {
          quote:
            'Yassine a remis à plat toute notre structure de recherche et optimisé notre site web. En quelques mois, Google est devenu notre première source de contacts qualifiés sans surcoût publicitaire.',
          name: 'Sarah L.',
          role: 'Responsable Marketing',
          company: 'Solution Technologique B2B',
          location: 'Casablanca',
          context: 'Développement de visibilité B2B',
        },
        {
          quote:
            'Avoir un interlocuteur qui comprend à la fois les subtilités du SEO et la réalité du code informatique change tout. Le site est d’une rapidité exemplaire et nos commandes en ligne ont fortement progressé.',
          name: 'Karim B.',
          role: 'Gérant et Fondateur',
          company: 'Maison de Décoration',
          location: 'Rabat',
          context: 'Croissance E-commerce',
        },
        {
          quote:
            'Nous avions besoin de clarté sur la façon dont nos futurs clients nous trouvent sur internet. Yassine nous a guidés avec beaucoup de pédagogie et de rigueur.',
          name: 'Mehdi T.',
          role: 'Associé Directeur',
          company: 'Cabinet d’Architecture',
          location: 'Marrakech',
          context: 'Positionnement de savoir-faire',
        },
      ],
    },
    faq: {
      label: 'CLARTÉ ET ENGAGEMENTS',
      heading: 'Les questions que vous vous posez avant de commencer.',
      subtitle:
        'Toutes les réponses utiles concernant les délais, les modalités d’accompagnement, les tarifs et la méthode de travail.',
      items: [
        {
          question: 'Pourquoi travailler avec un consultant SEO indépendant plutôt qu’une agence ?',
          answer:
            'Collaborer avec un consultant indépendant vous garantit un interlocuteur direct, expérimenté et personnellement investi dans votre réussite. Contrairement aux grandes structures où les dossiers passent souvent de main en main, vous échangez toujours avec la personne qui conçoit la stratégie et réalise les optimisations. Les échanges sont plus fluides, plus réactifs et sans surcoûts superflus.',
        },
        {
          question: 'Combien de temps faut il pour observer des progrès en SEO ?',
          answer:
            'Des améliorations techniques et de vitesse de chargement se mesurent dès les premières semaines après déploiement. Pour ce qui est de la progression des positions sur des mots clés concurrentiels et de la hausse des visites qualifiées, il faut généralement compter entre 3 et 6 mois de travail régulier. Le référencement est un investissement qui gagne en force avec le temps.',
        },
        {
          question: 'Quels types d’entreprises accompagnez vous ?',
          answer:
            'J’accompagne principalement des PME, des entreprises de services, des boutiques e-commerce, des cabinets professionnels et des fondateurs de projets qui ont une offre de valeur claire et souhaitent se développer grâce à Google, que ce soit au Maroc ou sur des marchés internationaux.',
        },
        {
          question: 'Que comprend un accompagnement SEO ?',
          answer:
            'Un accompagnement type comprend l’audit technique approfondi, l’étude de mots clés, l’optimisation des pages stratégiques, la mise en place des données structurées, l’amélioration de la vitesse d’affichage et un suivi régulier avec des points d’avancement clairs.',
        },
        {
          question: 'Comment mesurez vous les résultats ?',
          answer:
            'Nous suivons des indicateurs concrets et reliés à vos objectifs : évolution des positions sur les requêtes ciblées, progression des impressions et clics qualifiés dans Google Search Console, et surtout augmentation des demandes de contact, appels ou commandes générés.',
        },
        {
          question: 'Quel est le prix d’une prestation SEO au Maroc ?',
          answer:
            'Le tarif varie selon l’état initial de votre site, la complexité technique, le niveau de concurrence de votre secteur et l’étendue de la mission (audit ponctuel ou accompagnement mensuel). Après un premier échange pour comprendre vos besoins, je vous propose un devis clair et détaillé sans engagement.',
        },
        {
          question: 'Travaillez vous avec des entreprises situées en Europe ?',
          answer:
            'Oui, j’accompagne régulièrement des entreprises européennes et internationales qui recherchent un spécialiste bilingue français et anglais pour gérer leur référencement technique, leur visibilité multilingue ou la conception de leur site web.',
        },
      ],
    },
    cta: {
      label: 'ENGAGEMENT ET PROCHAINES ÉTAPES',
      heading: 'Prêt à développer votre visibilité en ligne ?',
      description:
        'Construisons ensemble une présence sur Google qui attire les bonnes personnes, valorise votre savoir-faire et crée des opportunités commerciales durables.',
      primaryCta: 'Discutons de votre projet',
      secondaryCta: 'Découvrir mes services',
      reassurance1: 'Réponse directe sous 24 à 48 heures ouvrées',
      reassurance2: 'Premier échange sans engagement',
      reassurance3: 'Proposition d’actions adaptée à vos priorités',
    },
    contact: {
      label: 'PRENDRE CONTACT',
      heading: 'Parlons de vos objectifs sur Google.',
      description:
        'Que vous ayez besoin d’un audit technique complet, d’une stratégie de référencement naturel ou de la refonte de votre site web, partagez moi votre situation actuelle et vos ambitions.',
      directTitle: 'Contact direct',
      directEmail: 'contact@yassinechouraichi.com',
      copyLabel: 'Copier',
      copiedLabel: 'Copié',
      trust1: 'Confidentialité assurée concernant vos données et votre projet',
      trust2: 'Échange initial sous 48 heures ouvrées',
      trust3: 'Conseils clairs et adaptés avant toute décision d’engagement',
      privacyNote: 'Vos coordonnées restent strictement confidentielles et ne sont jamais transmises à des tiers.',
      nameLabel: 'Votre nom complet *',
      emailLabel: 'Adresse email professionnelle *',
      websiteLabel: 'Nom de votre entreprise ou adresse de votre site actuel',
      serviceLabel: 'Prestation souhaitée',
      goalsLabel: 'Objectif principal recherché',
      messageLabel: 'Décrivez votre situation ou votre projet *',
      submitLabel: 'Envoyer ma demande',
      submittingLabel: 'Envoi en cours...',
      successTitle: 'Demande bien reçue',
      successMessage:
        'Merci pour votre message. J’examinerai votre demande et l’état de votre site avec attention avant de vous répondre dans les meilleurs délais.',
      submitAnother: 'Envoyer un autre message',
    },
    auditModal: {
      badge: 'DIAGNOSTIC EN LIGNE',
      title: 'Vérification Rapide : Santé SEO et Vitesse',
      description:
        'Indiquez l’adresse de votre site pour tester les points essentiels : balises sémantiques, vitesse d’affichage et opportunités de positionnement.',
      placeholder: 'ex. votresite.ma',
      btnAction: 'Lancer l’analyse',
      btnAuditing: 'Analyse en cours...',
      scoreLabel: 'Score estimé : 68/100',
      summaryPrefix: 'Diagnostic préliminaire pour',
      ctaRemediation: 'Demander un plan d’optimisation complet',
      closeLabel: 'Fermer cette fenêtre',
    },
    footer: {
      description:
        'Yassine CHOURAICHI, consultant SEO et développeur web. Accompagnement sur mesure pour les entreprises au Maroc et à l’international souhaitant transformer leur visibilité sur Google en opportunités concrètes.',
      signature: 'Conçu avec rigueur. Développé pour grandir.',
      navTitle: 'Navigation',
      servicesTitle: 'Domaines d’intervention',
      copyright: 'Tous droits réservés.',
      backToTop: 'Haut de page',
      langSelect: 'Langue :',
    },
  },
  en: {
    nav: {
      about: 'About',
      services: 'Services',
      results: 'Results',
      work: 'Portfolio',
      process: 'Process',
      faq: 'FAQ',
      contact: 'Contact',
      ctaButton: 'Let’s discuss your project',
    },
    hero: {
      availability: '',
      h1: 'I help businesses grow their search visibility',
      h1Span1: 'and attract',
      h1Span2: 'qualified customers.',
      description:
        'I am Yassine Chouraichi, an SEO specialist and web developer. I help businesses improve their presence in search, attract the right audience and turn organic visibility into meaningful business opportunities.',
      primaryCta: 'Let’s discuss your project',
      secondaryCta: 'View my work',
      valueIndicators: {
        val1Title: 'Search Visibility',
        val1Desc: 'Top ranking positions for intent queries',
        val2Title: 'Qualified Traffic',
        val2Desc: 'Visitors ready to make buying decisions',
        val3Title: 'Sustainable Growth',
        val3Desc: 'Long-term organic search momentum',
      },
      dashboardTitle: 'Organic Growth Engine',
      dashboardSubtitle: 'Search Console Verified Telemetry',
      metric1Label: 'Organic Clicks',
      metric2Label: 'Total Impressions',
      metric3Label: 'Average Position',
      chartTitle: 'Inbound Qualified Search Acceleration',
      chartBadge: 'Compounding trajectory',
      badge1: 'Top 3 Rankings: +142%',
      badge1Sub: 'Commercial intent search terms',
      badge2: 'Core Web Vitals: 99/100',
      badge2Sub: 'Sub second global load time',
      serpTitle: 'Leading SEO Consulting & Web Development | Yassine Chouraichi',
      serpSnippet:
        'Strengthen your search presence on Google. Fast modern web architecture, technical SEO auditing, and sustainable organic visitor acquisition.',
    },
    trustStrip: {
      label: 'CORE APPROACH',
      heading: 'A clear, practical approach focused on business results.',
      props: [
        {
          title: 'Personalized strategy',
          description:
            'Every recommendation is built directly around your business goals and the exact needs of your target audience.',
          icon: 'BarChart3',
        },
        {
          title: 'Direct communication',
          description:
            'Work directly with a senior consultant who writes code and understands search algorithms without account manager layers.',
          icon: 'Search',
        },
        {
          title: 'Data informed decisions',
          description:
            'All technical and content actions are guided by meaningful search demand and user conversion metrics.',
          icon: 'TrendingUp',
        },
        {
          title: 'Transparent reporting',
          description:
            'Clear milestone updates on ranking positions, qualified traffic growth, and generated customer inquiries.',
          icon: 'Users',
        },
      ],
    },
    problems: {
      label: 'DIAGNOSIS & OPPORTUNITY',
      heading: 'Your business deserves to be discovered by the right people.',
      description:
        'Many company websites look acceptable but fail to generate qualified inquiries because they are invisible to high intent prospects on search engines.',
      items: [
        {
          id: 'invisible',
          number: '01',
          title: 'Invisible on Google',
          quote: 'Potential customers search for what you offer, but your business is nowhere to be found in top results.',
          description:
            'When prospects search for solutions with buying intent, they look to Google. Without technical health and topical authority, competitors win those opportunities.',
          solutionHighlight: 'Technical audit, commercial keyword clustering, and structured site architecture',
        },
        {
          id: 'low-conversion',
          number: '02',
          title: 'Visitors Without Inquiries',
          quote: 'People visit your website, but they leave without taking meaningful commercial action.',
          description:
            'Traffic without conversion creates zero value. Slow load speeds, unclear messaging, and complicated layouts create high bounce rates.',
          solutionHighlight: 'Speed optimization, clear editorial copy, and frictionless conversion paths',
        },
        {
          id: 'competitors-ahead',
          number: '03',
          title: 'Competitors Getting Ahead',
          quote: 'Other businesses in your space capture the search positions and clients that could be yours.',
          description:
            'Businesses that invest in structured SEO compound their domain authority over time, creating a moat that requires decisive action to overcome.',
          solutionHighlight: 'Competitive gap analysis and targeted high-value keyword positioning',
        },
        {
          id: 'unclear-presence',
          number: '04',
          title: 'An Unclear Online Presence',
          quote: 'Your website does not communicate your real quality or give visitors a compelling reason to choose you.',
          description:
            'First impressions form in milliseconds. An outdated digital presence creates doubt. Your website should represent your professional standard from the first screen.',
          solutionHighlight: 'Modern web engineering, fluid user experience, and unmistakable value clarity',
        },
      ],
      thesisLabel: 'PERSPECTIVE SHIFT',
      thesisQuote: 'Your online presence should work as a growth asset, not just exist on the internet.',
      thesisCta: 'Audit my presence',
    },
    services: {
      label: 'CAPABILITIES & OFFERINGS',
      heading: 'SEO and website services built around your business goals.',
      subtitle:
        'Strategic services focused on making your business easier to discover, trust, and choose by your target customers.',
      inquireLabel: 'Inquire about this service',
      items: [
        {
          id: 'seo-strategy',
          number: '01',
          title: 'SEO Strategy & Organic Growth',
          tagline: 'Search Visibility & Organic Inbound',
          description:
            'Build a stronger presence on Google and connect your business with people actively looking for your products or services.',
          benefits: [
            'Greater search visibility for high intent commercial queries',
            'Better keyword positioning across target categories',
            'More qualified organic visitors who actually convert',
            'Sustainable online growth that compounds over time',
          ],
          deliverables: [
            'Comprehensive technical SEO and indexation audit',
            'High intent keyword and competitor mapping',
            'On-page semantic optimization of core landing pages',
            'Internal linking and topic cluster architecture',
          ],
          icon: 'Compass',
        },
        {
          id: 'web-development',
          number: '02',
          title: 'Website Design & Development',
          tagline: 'High Performance Web Architecture',
          description:
            'Create a professional website that communicates your value, builds trust, and guides visitors toward becoming customers.',
          benefits: [
            'Professional digital identity crafted for your brand',
            'Flawless user experience with sub second page loads',
            'Mobile friendly, responsive design across all viewports',
            'Conversion focused structure engineered for lead capture',
          ],
          deliverables: [
            'Custom React and TypeScript architecture',
            'Core Web Vitals 95+ performance tuning',
            'Schema.org structured data and clean semantic HTML',
            'Responsive layouts optimized for touch and desktop',
          ],
          icon: 'Layout',
        },
        {
          id: 'local-seo',
          number: '03',
          title: 'Local SEO & Google Business Profile',
          tagline: 'Regional Search & Local Customers',
          description:
            'Help local customers find your business first when they search for services and solutions near their location.',
          benefits: [
            'Stronger visibility in local search and Google Maps',
            'Increased phone inquiries, store visits, and quote requests',
            'Full Google Business Profile setup and reputation signals',
            'Consistent local citations across regional directories',
          ],
          deliverables: [
            'Complete Google Business Profile audit and setup',
            'Local review and trust signal enhancement roadmap',
            'Localized landing page content for target service areas',
            'Local business schema markup integration',
          ],
          icon: 'ShoppingBag',
        },
        {
          id: 'ecommerce-seo',
          number: '04',
          title: 'E-commerce SEO & Content Architecture',
          tagline: 'Product Discovery & Revenue Scaling',
          description:
            'Help your online store become more visible to shoppers searching for your products and turn organic discovery into sales opportunities.',
          benefits: [
            'Better product and collection discovery on Google',
            'Increased organic visibility against marketplace competitors',
            'Improved shopping experience and rapid checkout flow',
            'More opportunities for repeat sales and brand loyalty',
          ],
          deliverables: [
            'Product and merchant schema markup integration',
            'Faceted navigation crawl budget optimization',
            'Strategic content clusters and buying guides',
            'Mobile conversion bottleneck elimination',
          ],
          icon: 'FileText',
        },
      ],
    },
    results: {
      label: 'VERIFIED IMPACT & CASE STUDIES',
      heading: 'Measurable progress that supports real business goals.',
      subtitle:
        'Success is not just about ranking positions. It is about creating measurable improvements that matter to your business.',
      categories: ['All Projects', 'Organic Visibility', 'E-commerce', 'Technical & Speed'],
      readDetails: 'Read deep dive methodology',
      verifiedLabel: 'Verified study',
      items: [
        {
          id: 'saas-pipeline',
          title: 'Scaling Organic Search Pipeline for Enterprise SaaS',
          clientContext: 'B2B Analytics Platform',
          category: 'Organic Visibility',
          challenge:
            'A fast growing software company was overly reliant on expensive paid ads. Organic visibility was fragmented, and their website suffered from crawl bottlenecks and poor Core Web Vitals.',
          strategy:
            'Restructured technical information architecture into topic hubs, resolved crawl bottlenecks, integrated rich schema, and rebuilt core product pages for sub second speeds.',
          outcome:
            'Organic search sessions increased by 184% over 9 months, creating a consistent inbound pipeline of qualified enterprise demo inquiries.',
          metrics: [
            { label: 'Organic Traffic', value: '+184%', change: 'Across 9 months engagement' },
            { label: 'High Intent Demos', value: '+76%', change: 'From organic search' },
            { label: 'Core Web Vitals', value: '98/100', change: 'Up from baseline 48' },
          ],
          methodologyNotes: 'Verified Search Console and analytics tracking with clean attribution.',
          image: '/src/assets/images/project_saas_analytics_1794156535272.webp',
          imageAlt: 'Organic search growth dashboard for B2B SaaS platform showing 184% increase in qualified organic traffic.',
        },
        {
          id: 'ecommerce-growth',
          title: 'Architectural Overhaul & Category SEO for E-commerce Store',
          clientContext: 'Lifestyle and Homeware Brand',
          category: 'E-commerce',
          challenge:
            'High quality products ranked on page 4 for commercial transactional terms. Duplicate faceted URLs were consuming crawl budget and structured snippets were missing.',
          strategy:
            'Implemented canonical rules, merchant structured data, high converting collection copy, and a lightweight headless frontend with instant transitions.',
          outcome:
            'Category revenue from Google Organic grew by 210% year over year, with 34 commercial search terms capturing top 3 positions.',
          metrics: [
            { label: 'Organic Revenue', value: '+210%', change: 'Year over year growth' },
            { label: 'Top 3 Search Positions', value: '34 keywords', change: 'Previously on page 4' },
            { label: 'Mobile Conversion Rate', value: '3.9%', change: '+1.4% improvement' },
          ],
          methodologyNotes: 'Tracked via merchant analytics and Search Console performance reports.',
          image: '/src/assets/images/project_ecommerce_organic_1794156535213.webp',
          imageAlt: 'Semantic restructuring and e-commerce category optimization resulting in 210% organic revenue growth.',
        },
        {
          id: 'architecture-local',
          title: 'Modern Web Re-Engineering & Practice Authority',
          clientContext: 'Contemporary Architecture Practice',
          category: 'Technical & Speed',
          challenge:
            'A media rich website suffered from 6.8 second load times, missing structured data, and near total invisibility for commercial RFP queries.',
          strategy:
            'Rebuilt website on a modern React foundation with responsive image compression, schema integration, and service specific case studies.',
          outcome:
            'Achieved a 99/100 Google PageSpeed score and more than doubled inbound RFP inquiries from qualified commercial clients.',
          metrics: [
            { label: 'Page Load Time', value: '0.8s', change: 'Down from 6.8s' },
            { label: 'Commercial Inquiries', value: '+140%', change: 'Qualified client contacts' },
            { label: 'Mobile Usability Score', value: '100%', change: 'Zero technical crawl errors' },
          ],
          methodologyNotes: 'Audited using Google Lighthouse CI and Search Console field data.',
          image: '/src/assets/images/project_architectural_portfolio_1794156536130.webp',
          imageAlt: 'Custom web development and local search visibility for contemporary architecture practice.',
        },
      ],
    },
    whyWork: {
      label: '',
      heading: 'Work directly with a specialist',
      headingSub: 'who understands your business goals.',
      p1: 'Most SEO initiatives fail because they chase search rankings in a vacuum, disconnected from product margins, audience intent, and real user conversion.',
      p2: 'By combining web engineering expertise with commercial search strategy, I bridge the gap between Google crawlers and real human decision makers. You get qualified pipeline, not just vanity visits.',
      authorName: 'Yassine CHOURAICHI',
      authorRole: 'SEO Specialist & Web Developer',
      authorBadge: 'Dedicated independent consultancy',
      differentiators: [
        {
          title: 'Business first thinking',
          description: 'Every decision starts with your business goals and the customers you want to reach.',
          detail: 'Rankings are meaningless unless they convert. We prioritize commercial search terms that generate genuine inquiries and revenue.',
          icon: 'Briefcase',
        },
        {
          title: 'Data informed strategy',
          description: 'Recommendations are guided by meaningful information, not assumptions.',
          detail: 'We analyze verified search demand, competitor crawl patterns, and user behavioral data to build realistic roadmaps.',
          icon: 'LineChart',
        },
        {
          title: 'User centered experiences',
          description: 'A website should not only attract visitors, it should make choosing your business easy.',
          detail: 'Sub second load speeds, intuitive typography, and logical hierarchy ensure visitors trust your brand and take action.',
          icon: 'HeartHandshake',
        },
        {
          title: 'Long term perspective',
          description: 'Build sustainable online visibility rather than chasing temporary results.',
          detail: 'Strict compliance with Google search quality guidelines creates durable digital assets that resist algorithm changes.',
          icon: 'ShieldCheck',
        },
      ],
    },
    process: {
      label: 'METHODOLOGY & WORKFLOW',
      heading: 'A clear process from analysis to continuous improvement.',
      subtitle:
        'An organized process that keeps every step focused on your primary commercial objectives.',
      milestoneLabel: 'Key deliverables:',
      steps: [
        {
          number: '01',
          title: 'Discover',
          summary: 'Understand your business, audience, competition, and current online presence.',
          description:
            'We begin with a thorough investigation of your current digital footprint, crawl errors, competitors, and the exact language your target customers search with.',
          keyDeliverables: [
            'Technical crawl and indexation audit',
            'Competitor keyword and market share breakdown',
            'Audience search intent and demand mapping',
            'Baseline performance and conversion attribution',
          ],
        },
        {
          number: '02',
          title: 'Strategize',
          summary: 'Define the right opportunities and build a strategy aligned with your goals.',
          description:
            'We turn data into an actionable roadmap. Rather than chasing irrelevant keywords, we focus on search queries that directly generate client inquiries.',
          keyDeliverables: [
            'Prioritized milestone roadmap with timelines',
            'Information architecture and URL blueprint',
            'Commercial and informational keyword clusters',
            'Conversion rate optimization recommendations',
          ],
        },
        {
          number: '03',
          title: 'Execute',
          summary: 'Put the strategy into action through thoughtful optimization, content, and digital experiences.',
          description:
            'Whether resolving technical code debt, engineering an ultra fast web experience, or crafting authoritative copy, every action is executed with precision.',
          keyDeliverables: [
            'Technical code and Core Web Vitals optimization',
            'On-page semantic structure and Schema.org markup',
            'Conversion focused page layouts and calls to action',
            'Internal linking architecture enhancement',
          ],
        },
        {
          number: '04',
          title: 'Measure & Improve',
          summary: 'Evaluate performance, identify opportunities, and continuously improve results.',
          description:
            'Search visibility compounds over time. We track ranking movements, click through rates, and inbound conversions, refining our strategy to protect and expand your results.',
          keyDeliverables: [
            'Clear monthly performance and revenue dashboards',
            'Search Console and analytics anomaly tracking',
            'Ongoing conversion and user experience iterations',
            'Quarterly strategic evolution planning',
          ],
        },
      ],
    },
    testimonials: {
      label: 'PARTNERSHIP STANDARDS',
      heading: 'What clients say about working together.',
      subtitle:
        'High integrity digital growth requires radical transparency, mutual accountability, and direct senior execution.',
      principles: [
        {
          title: 'Zero black box reporting',
          desc: 'You retain full ownership of every account, code repository, and audit file. Every action is explained in clear business terms.',
          icon: 'Eye',
        },
        {
          title: 'White hat search longevity',
          desc: 'No risky shortcuts or fragile tricks. We build enduring domain authority and technical health that Google rewards.',
          icon: 'ShieldCheck',
        },
        {
          title: 'Direct senior execution',
          desc: 'No junior handoffs or outsourced layers. You collaborate directly with a senior SEO specialist and software engineer.',
          icon: 'HeartHandshake',
        },
      ],
      items: [
        {
          quote:
            'Yassine restructured our entire search architecture and rebuilt our web application. Within six months, organic search became our primary customer acquisition channel.',
          name: 'Sarah L.',
          role: 'Head of Marketing',
          company: 'B2B Software Platform',
          location: 'Casablanca',
          context: 'B2B Visibility Acceleration',
        },
        {
          quote:
            'Working with someone who understands both advanced SEO nuances and modern web engineering makes all the difference. Our storefront is remarkably fast and organic orders have more than doubled.',
          name: 'Karim B.',
          role: 'Founder & Director',
          company: 'Home Living Brand',
          location: 'Rabat',
          context: 'E-commerce Scaling',
        },
        {
          quote:
            'We needed total clarity on how corporate prospects discover our practice online. Yassine provided immense pedagogical clarity and technical precision.',
          name: 'Mehdi T.',
          role: 'Managing Partner',
          company: 'Architectural Practice',
          location: 'Marrakech',
          context: 'High-Value Practice Growth',
        },
      ],
    },
    faq: {
      label: 'CLARITY & TRANSPARENCY',
      heading: 'Questions before getting started.',
      subtitle:
        'Everything you need to know about engagements, timelines, pricing, and outcomes.',
      items: [
        {
          question: 'What does an SEO consultant do?',
          answer:
            'An independent SEO consultant audits your website, identifies technical bottlenecks that prevent Google from ranking your pages, researches high intent commercial keywords, and optimizes your site architecture and content. The goal is to bring qualified prospective clients to your business sustainably without relying exclusively on paid advertising.',
        },
        {
          question: 'How long does SEO take to show progress?',
          answer:
            'Technical fixes and speed optimizations show crawl improvements within weeks. Meaningful ranking progress and qualified traffic on competitive terms typically build momentum over 3 to 6 months of steady work. SEO is a compounding growth asset that strengthens over time.',
        },
        {
          question: 'Which types of businesses do you work with?',
          answer:
            'I work primarily with small and medium sized businesses, e-commerce stores, professional practices, tech startups, and founders who have a clear value proposition and want to turn Google search into a predictable acquisition channel, both in Morocco and internationally.',
        },
        {
          question: 'What is included in an SEO strategy?',
          answer:
            'A comprehensive engagement includes a full technical audit, Core Web Vitals optimization, commercial keyword mapping, page level semantic restructuring, schema markup, and transparent monthly performance reporting.',
        },
        {
          question: 'How do you measure SEO performance?',
          answer:
            'We evaluate progress using real commercial metrics: keyword positioning for target commercial terms, growth in qualified organic clicks in Google Search Console, and most importantly, inbound quote requests, phone calls, and revenue generated.',
        },
        {
          question: 'Do you work with businesses across Europe?',
          answer:
            'Yes. I regularly collaborate with European and international companies needing a bilingual French and English consultant for cross border SEO, technical migrations, international hreflang configuration, or high performance web engineering.',
        },
        {
          question: 'How can we start working together?',
          answer:
            'The easiest way to start is by filling out the brief contact form below. I will review your current website and search presence, and respond within 24 to 48 business hours with initial diagnostic observations and recommended next steps.',
        },
      ],
    },
    cta: {
      label: 'ENGAGEMENT & NEXT STEPS',
      heading: 'Ready to grow your online visibility?',
      description:
        'Let’s build an online presence that attracts the right people, strengthens your brand, and creates new opportunities for growth.',
      primaryCta: 'Let’s discuss your project',
      secondaryCta: 'Explore my services',
      reassurance1: 'Direct response within 24 to 48 business hours',
      reassurance2: 'Zero obligation initial discovery conversation',
      reassurance3: 'Tailored roadmap aligned with your business goals',
    },
    contact: {
      label: 'INITIATE ENGAGEMENT',
      heading: 'Let’s discuss your growth objectives.',
      description:
        'Whether you need a technical audit of an existing platform or a ground up organic growth strategy, tell me about your current baseline and goals.',
      directTitle: 'Direct Inquiries',
      directEmail: 'contact@yassinechouraichi.com',
      copyLabel: 'Copy',
      copiedLabel: 'Copied',
      trust1: 'Confidentiality guaranteed regarding your project and data',
      trust2: 'Initial consultation scheduled within 48 business hours',
      trust3: 'Transparent recommendations prior to any commitment',
      privacyNote: 'Your contact details remain strictly confidential and are never shared.',
      nameLabel: 'Your full name *',
      emailLabel: 'Work email address *',
      websiteLabel: 'Business name or current website URL',
      serviceLabel: 'Primary service needed',
      goalsLabel: 'Primary business goal',
      messageLabel: 'Tell me about your current situation *',
      submitLabel: 'Send Project Inquiry',
      submittingLabel: 'Sending inquiry...',
      successTitle: 'Inquiry Received',
      successMessage:
        'Thank you for your message. I will review your website and reply with initial diagnostic feedback within 24 to 48 business hours.',
      submitAnother: 'Submit another inquiry',
    },
    auditModal: {
      badge: 'INTERACTIVE CHECKER',
      title: 'Quick 5-Point Website & SEO Health Check',
      description:
        'Enter your website address to check essential factors: semantic document structure, Core Web Vitals speed, and commercial positioning opportunities.',
      placeholder: 'e.g. yourcompany.com',
      btnAction: 'Run Check',
      btnAuditing: 'Auditing...',
      scoreLabel: 'Estimated Score: 68/100',
      summaryPrefix: 'Diagnostic preview for',
      ctaRemediation: 'Request full technical remediation roadmap',
      closeLabel: 'Close audit preview',
    },
    footer: {
      description:
        'Yassine CHOURAICHI, SEO Specialist & Web Developer. Helping businesses in Morocco and internationally turn search visibility into measurable commercial growth.',
      signature: 'Designed with purpose. Built for growth.',
      navTitle: 'Navigation',
      servicesTitle: 'Focus Areas',
      copyright: 'All rights reserved.',
      backToTop: 'Back to top',
      langSelect: 'Language:',
    },
  },
};
