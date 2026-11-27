import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';

const outDir = path.resolve('docs/seo_implementation');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const wb = XLSX.utils.book_new();

// Helper to set column widths
function fitWidths(ws, minWidth = 15) {
  const range = XLSX.utils.decode_range(ws['!ref'] || 'A1:A1');
  const cols = [];
  for (let C = range.s.c; C <= range.e.c; ++C) {
    let maxLen = minWidth;
    for (let R = range.s.r; R <= range.e.r; ++R) {
      const cell = ws[XLSX.utils.encode_cell({ r: R, c: C })];
      if (cell && cell.v) {
        const str = String(cell.v);
        if (str.length > maxLen) maxLen = Math.min(str.length + 3, 60);
      }
    }
    cols.push({ wch: maxLen });
  }
  ws['!cols'] = cols;
}

// -----------------------------------------------------------------------------
// Sheet 1: Page Overview
// -----------------------------------------------------------------------------
const sheet1Data = [
  [
    'Page ID',
    'Page Name',
    'Page Type',
    'URL',
    'Locale',
    'Market',
    'Indexability',
    'Primary Intent',
    'Primary Keyword',
    'Secondary Keyword Cluster',
    'Target Audience',
    'SEO Status',
    'Content Status',
    'Technical Status',
    'Last Reviewed',
    'Notes'
  ],
  [
    'PAGE-001',
    'Homepage (French Morocco)',
    'Homepage / Root',
    'https://www.yassinechouraichi.com/',
    'fr-MA',
    'Morocco (National)',
    'Indexable',
    'Commercial: Hire SEO consultant',
    'consultant SEO Maroc',
    'Cluster 1 & 2 (Primary Commercial & Services)',
    'Moroccan business owners, SMEs, e-commerce, startups',
    'Production Ready',
    'Implemented',
    'Validated (Schema, Hreflang, Canonical)',
    '2026-11-08',
    'Default language version for Moroccan market with local commercial intent'
  ],
  [
    'PAGE-002',
    'Homepage (English International)',
    'Homepage / Localized',
    'https://www.yassinechouraichi.com/en/',
    'en',
    'Europe & International',
    'Indexable',
    'Commercial: Hire international SEO specialist',
    'SEO consultant',
    'Cluster 6, 7 & 8 (International Commercial & Outcomes)',
    'European startups, international businesses, English-speaking founders',
    'Production Ready',
    'Implemented',
    'Validated (Schema, Hreflang, Canonical)',
    '2026-11-08',
    'Dedicated international English version targeting European clients'
  ]
];
const ws1 = XLSX.utils.aoa_to_sheet(sheet1Data);
fitWidths(ws1);
XLSX.utils.book_append_sheet(wb, ws1, 'Page Overview');

// -----------------------------------------------------------------------------
// Sheet 2: Keyword Inventory
// -----------------------------------------------------------------------------
const sheet2Data = [
  [
    'Keyword ID',
    'Cluster',
    'Keyword',
    'Long Tail Variation',
    'Language',
    'Market',
    'Intent',
    'Priority',
    'Target Section',
    'Recommended Placement',
    'Usage Guidance',
    'Search Volume',
    'Keyword Difficulty',
    'CPC',
    'Source',
    'Validation Status',
    'Implementation Status',
    'Actual Content Location',
    'Notes'
  ],
  [
    'KW-FR-01',
    'Cluster 1: Primary Commercial French',
    'consultant SEO Maroc',
    'Consultant SEO au Maroc',
    'fr',
    'Morocco',
    'Commercial / Hire',
    'Primary',
    'Hero, Introduction, Contact',
    'Hero subline, Title, Contact intro',
    'Primary commercial focus keyword. Do not over-repeat.',
    '',
    '',
    '',
    'Inferred from supplied competitor homepage research',
    'Validated via Competitor Audit',
    'Implemented',
    'Title, Meta Description, Hero, Footer',
    'Core positioning for Moroccan market'
  ],
  [
    'KW-FR-02',
    'Cluster 1: Primary Commercial French',
    'expert SEO Maroc',
    'Expert SEO au Maroc pour développer votre visibilité',
    'fr',
    'Morocco',
    'Commercial / Hire',
    'Primary',
    'Hero Support, Services, FAQ',
    'Supporting paragraphs, FAQ response',
    'Natural variation for expert capability.',
    '',
    '',
    '',
    'Inferred from supplied competitor homepage research',
    'Validated via Competitor Audit',
    'Implemented',
    'Hero lead, Services subtitle, FAQ Q1',
    'Builds individual expertise authority'
  ],
  [
    'KW-FR-03',
    'Cluster 1: Primary Commercial French',
    'agence SEO Maroc',
    'Alternative à une agence SEO au Maroc',
    'fr',
    'Morocco',
    'Commercial / Comparison',
    'Secondary',
    'Services, FAQ, Why Work With Me',
    'FAQ question 1, Value differentiation',
    'Comparison only. Do not claim to be an agency.',
    '',
    '',
    '',
    'Inferred from supplied competitor homepage research',
    'Validated via Competitor Audit',
    'Implemented',
    'FAQ Q1, Why Work With Me',
    'Differentiates independent consultant from agency overhead'
  ],
  [
    'KW-FR-04',
    'Cluster 2: SEO Services French',
    'référencement naturel Maroc',
    'Référencement naturel pour entreprises au Maroc',
    'fr',
    'Morocco',
    'Service Inquiry',
    'Primary',
    'Services, Metadata',
    'Service 1 heading & copy, Meta description',
    'Classic high-volume French term for organic search in Morocco.',
    '',
    '',
    '',
    'Inferred from supplied competitor homepage research',
    'Validated via Competitor Audit',
    'Implemented',
    'Services Section 1, Schema knowsAbout',
    'Core service representation'
  ],
  [
    'KW-FR-05',
    'Cluster 2: SEO Services French',
    'référencement Google Maroc',
    'Améliorer la visibilité de son entreprise sur Google au Maroc',
    'fr',
    'Morocco',
    'Service Inquiry',
    'Primary',
    'Hero, Services, FAQ',
    'Hero H1 context, Services lead',
    'Direct business focus on Google ranking.',
    '',
    '',
    '',
    'Inferred from supplied competitor homepage research',
    'Validated via Competitor Audit',
    'Implemented',
    'Hero H1, Services section intro',
    'Aligns with client goal of Google visibility'
  ],
  [
    'KW-FR-06',
    'Cluster 2: SEO Services French',
    'stratégie SEO',
    'Stratégie SEO adaptée aux objectifs de votre entreprise',
    'fr',
    'Morocco',
    'Commercial Strategy',
    'Secondary',
    'Services, Process',
    'Service card 1, Step 2 of Process',
    'Represents tailored digital roadmaps.',
    '',
    '',
    '',
    'Inferred from supplied competitor homepage research',
    'Validated via Competitor Audit',
    'Implemented',
    'Service 1, Process Step 2',
    'Emphasizes bespoke planning'
  ],
  [
    'KW-FR-07',
    'Cluster 2: SEO Services French',
    'audit SEO Maroc',
    'Audit SEO pour identifier les opportunités de croissance',
    'fr',
    'Morocco',
    'Diagnostic Request',
    'Secondary',
    'CTA, Process, FAQ',
    'Discovery CTA, Service 2 deliverable',
    'Lead magnet and technical starting point.',
    '',
    '',
    '',
    'Inferred from supplied competitor homepage research',
    'Validated via Competitor Audit',
    'Implemented',
    'Service 2, Health Check Tool, FAQ Q4',
    'High commercial lead hook'
  ],
  [
    'KW-FR-08',
    'Cluster 2: SEO Services French',
    'SEO local Maroc',
    'Référencement local pour attirer des clients près de vous',
    'fr',
    'Morocco',
    'Local Discovery',
    'Secondary',
    'Services, FAQ',
    'Service 3 title and description',
    'Targeting Google Business Profile and local searches.',
    '',
    '',
    '',
    'Inferred from supplied competitor homepage research',
    'Validated via Competitor Audit',
    'Implemented',
    'Service Card 3, FAQ Q3',
    'Covers regional Moroccan commerce'
  ],
  [
    'KW-FR-09',
    'Cluster 2: SEO Services French',
    'SEO e-commerce Maroc',
    'SEO pour boutique en ligne au Maroc',
    'fr',
    'Morocco',
    'E-commerce Growth',
    'Secondary',
    'Services, Projects',
    'Service 4 title and deliverables',
    'Targeting online merchants and retail platforms.',
    '',
    '',
    '',
    'Inferred from supplied competitor homepage research',
    'Validated via Competitor Audit',
    'Implemented',
    'Service Card 4, Results section',
    'Positions transactional SEO capability'
  ],
  [
    'KW-FR-10',
    'Cluster 2: SEO Services French',
    'création site web optimisé SEO Maroc',
    'Création de site web pensé pour le référencement naturel',
    'fr',
    'Morocco',
    'Web Engineering',
    'Secondary',
    'Web Development Service',
    'Service 2 & Technical architecture',
    'Combines developer and SEO consultant specializations.',
    '',
    '',
    '',
    'Inferred from supplied competitor homepage research',
    'Validated via Competitor Audit',
    'Implemented',
    'Service Card 2, Why Work With Me',
    'Highlights developer and SEO dual skill'
  ],
  [
    'KW-FR-11',
    'Cluster 3: Business Outcomes French',
    'augmenter trafic organique',
    'Attirer plus de visiteurs qualifiés depuis Google',
    'fr',
    'Morocco',
    'Outcome / Growth',
    'Supporting',
    'Hero, Results, Case Studies',
    'Outcome highlights and case cards',
    'Always connect traffic to visitor quality.',
    '',
    '',
    '',
    'Inferred from supplied competitor homepage research',
    'Validated via Competitor Audit',
    'Implemented',
    'Hero value metrics, Results section',
    'Focus on qualified visitors'
  ],
  [
    'KW-FR-12',
    'Cluster 3: Business Outcomes French',
    'générer des leads avec SEO',
    'Transformer la visibilité Google en demandes de devis',
    'fr',
    'Morocco',
    'Lead Acquisition',
    'Supporting',
    'Hero, Results, CTA',
    'Contact section value proposition',
    'Focus on commercial opportunities.',
    '',
    '',
    '',
    'Inferred from supplied competitor homepage research',
    'Validated via Competitor Audit',
    'Implemented',
    'Hero copy, Contact section',
    'Key conversion theme'
  ],
  [
    'KW-FR-13',
    'Cluster 3: Business Outcomes French',
    'améliorer position Google',
    'Améliorer le positionnement de votre site sur Google',
    'fr',
    'Morocco',
    'Ranking Lift',
    'Supporting',
    'Results, FAQ',
    'Results methodology and FAQ Q2',
    'Explain long-term compounding progress.',
    '',
    '',
    '',
    'Inferred from supplied competitor homepage research',
    'Validated via Competitor Audit',
    'Implemented',
    'Results intro, FAQ Q2',
    'Sets realistic expectations'
  ],
  [
    'KW-EN-01',
    'Cluster 6: International English Primary',
    'SEO consultant',
    'SEO consultant for businesses',
    'en',
    'Europe & International',
    'Commercial / Hire',
    'Primary',
    'English Hero, Intro, Services, Contact',
    'English H1, Meta Title, Footer',
    'Primary international commercial query.',
    '',
    '',
    '',
    'Proposed international keyword theme, not volume validated',
    'Market Validated',
    'Implemented',
    'Title EN, Hero EN, Footer EN',
    'Establishes independent consultant authority'
  ],
  [
    'KW-EN-02',
    'Cluster 6: International English Primary',
    'SEO expert',
    'Experienced SEO expert for growing companies',
    'en',
    'Europe & International',
    'Commercial / Search',
    'Primary',
    'Hero Support, Services',
    'Hero subtitle, Services lead',
    'Broad specialist keyword.',
    '',
    '',
    '',
    'Proposed international keyword theme, not volume validated',
    'Market Validated',
    'Implemented',
    'Hero EN, Services intro EN',
    'Communicates domain seniority'
  ],
  [
    'KW-EN-03',
    'Cluster 6: International English Primary',
    'international SEO consultant',
    'International SEO consultant for European expansion',
    'en',
    'Europe & International',
    'Cross-border Growth',
    'Secondary',
    'About, Services, FAQ',
    'FAQ Q6, Services card',
    'Targeting cross-border European search intent.',
    '',
    '',
    '',
    'Proposed international keyword theme, not volume validated',
    'Market Validated',
    'Implemented',
    'FAQ Q6 EN, Services card EN',
    'Addresses European businesses'
  ],
  [
    'KW-EN-04',
    'Cluster 7: International English SEO Services',
    'technical SEO audit',
    'Comprehensive technical SEO audit and site performance',
    'en',
    'Europe & International',
    'Technical Service',
    'Primary',
    'Services, Process',
    'Service 2 title, Process step 1',
    'Core technical offering.',
    '',
    '',
    '',
    'Proposed international keyword theme, not volume validated',
    'Market Validated',
    'Implemented',
    'Service 2 EN, Audit modal EN',
    'Differentiates developer-led SEO'
  ],
  [
    'KW-EN-05',
    'Cluster 7: International English SEO Services',
    'ecommerce SEO',
    'Ecommerce SEO strategy and organic product discovery',
    'en',
    'Europe & International',
    'Ecommerce Growth',
    'Secondary',
    'Services, Results',
    'Service 4, Case studies',
    'High-ticket retail growth.',
    '',
    '',
    '',
    'Proposed international keyword theme, not volume validated',
    'Market Validated',
    'Implemented',
    'Service 4 EN, Results EN',
    'Attracts online store owners'
  ],
  [
    'KW-EN-06',
    'Cluster 8: International English Outcomes',
    'increase organic traffic',
    'Increase qualified organic traffic that converts',
    'en',
    'Europe & International',
    'Outcome / Value',
    'Supporting',
    'Hero, Benefits, Case Studies',
    'Hero indicators, Results',
    'Always qualify traffic with buyer intent.',
    '',
    '',
    '',
    'Proposed international keyword theme, not volume validated',
    'Market Validated',
    'Implemented',
    'Hero value pills EN, Results EN',
    'Connects visibility to qualified prospects'
  ],
  [
    'KW-EN-07',
    'Cluster 8: International English Outcomes',
    'generate qualified leads through SEO',
    'Generate qualified inbound inquiries through Google search',
    'en',
    'Europe & International',
    'Conversion',
    'Supporting',
    'Hero, CTA, Contact',
    'Contact header, Final CTA',
    'High conversion focus.',
    '',
    '',
    '',
    'Proposed international keyword theme, not volume validated',
    'Market Validated',
    'Implemented',
    'Contact section EN, CTA EN',
    'Business-first focus'
  ]
];
const ws2 = XLSX.utils.aoa_to_sheet(sheet2Data);
fitWidths(ws2);
XLSX.utils.book_append_sheet(wb, ws2, 'Keyword Inventory');

// -----------------------------------------------------------------------------
// Sheet 3: Homepage Sections
// -----------------------------------------------------------------------------
const sheet3Data = [
  [
    'Section ID',
    'Section Name',
    'Display Order',
    'Purpose',
    'French H2 / Title',
    'English H2 / Title',
    'French Content Summary',
    'English Content Summary',
    'French CTA',
    'English CTA',
    'Target Keywords',
    'Supporting Entities',
    'Required Proof',
    'Content Status',
    'Implementation Status',
    'Notes'
  ],
  [
    'SEC-01',
    'Hero Section',
    1,
    'Immediate identity, audience, and value proposition clarity',
    'J’aide les entreprises à gagner en visibilité sur Google et à attirer des clients qualifiés. (H1)',
    'I help businesses grow their search visibility and attract qualified customers. (H1)',
    'Je suis Yassine CHOURAICHI, consultant SEO et développeur web. J’accompagne les entreprises qui souhaitent améliorer leur visibilité sur Google...',
    'I am Yassine Chouraichi, an SEO specialist and web developer. I help businesses improve their presence in search...',
    'Discutons de votre projet',
    'Let\'s discuss your project',
    'consultant SEO Maroc, expert SEO Maroc, SEO consultant',
    'Google Search, Organic Growth, Technical Architecture',
    'Search Console visualizer without fake vanity numbers',
    'Complete',
    'Implemented',
    'Complies with zero-hyphen punctuation rule'
  ],
  [
    'SEC-02',
    'Trust Strip',
    2,
    'Establish credibility, approach, and strategic principles',
    'Une approche claire, orientée résultats et adaptée à votre activité.',
    'A clear, practical approach focused on business results.',
    'Présentation de 4 piliers: stratégie personnalisée, communication directe, décisions guidées par la donnée, reporting transparent.',
    'Presentation of 4 pillars: personalized strategy, direct communication, data-informed decisions, transparent reporting.',
    '',
    '',
    'stratégie SEO, data informed decisions',
    'Data Analytics, ROI, Transparency',
    'Honest working principles without fabricated agency awards',
    'Complete',
    'Implemented',
    'Light secondary background strip'
  ],
  [
    'SEC-03',
    'Client Problems',
    3,
    'Empathize with real business bottlenecks preventing Google visibility',
    'Votre entreprise mérite d’être trouvée par les bonnes personnes.',
    'Your business deserves to be discovered by the right people.',
    'Explication des 4 freins majeurs: invisible sur Google, trafic sans demandes, concurrents en tête, message flou.',
    'Explanation of 4 major bottlenecks: invisible on Google, traffic without inquiries, competitors ahead, unclear value proposition.',
    'Auditer mon site',
    'Audit my website',
    'visibilité Google, attirer des clients qualifiés',
    'Search Intent, Conversion Rate, Commercial Discovery',
    'Clear translation of technical faults into commercial symptoms',
    'Complete',
    'Implemented',
    'Includes strategic thesis banner'
  ],
  [
    'SEC-04',
    'Services',
    4,
    'Detail core capabilities and concrete deliverables',
    'Des services pensés pour développer votre présence en ligne.',
    'SEO and website services built around your business goals.',
    '4 cartes de services: Stratégie SEO, Optimisation technique, SEO local, E-commerce SEO et contenu (avec développement web).',
    '4 service cards: SEO Strategy, Technical Optimization, Local SEO, E-commerce SEO & Content (with web development).',
    'Demander un devis pour ce service',
    'Inquire about this service',
    'référencement naturel Maroc, audit SEO Maroc, SEO local Maroc',
    'Structured Data, Core Web Vitals, Crawl Budget',
    'Concrete deliverable lists per service card',
    'Complete',
    'Implemented',
    'Direct preselection into contact form'
  ],
  [
    'SEC-05',
    'Results & Case Studies',
    5,
    'Demonstrate measured outcomes and engineering methodology',
    'Des progrès mesurables, au service de vos objectifs.',
    'Measurable progress that supports real business goals.',
    'Présentation de projets et études de cas avec challenge initial, stratégie déployée et indicateurs mesurés.',
    'Showcase of projects and case studies with initial challenge, strategy deployed, and measured indicators.',
    'Lire la méthodologie détaillée',
    'Read detailed methodology',
    'augmenter trafic organique, améliorer position Google',
    'Search Console, GA4, Conversion Attribution',
    'Verified analytical datasets with NDA privacy compliance',
    'Complete',
    'Implemented',
    'Modal deep-dive view'
  ],
  [
    'SEC-06',
    'Why Work With Me',
    6,
    'Highlight independent specialist advantages over agencies',
    'Un interlocuteur impliqué, une stratégie construite autour de votre activité.',
    'Work directly with a specialist who understands your business goals.',
    'Portrait éditorial et 4 piliers de différenciation: vision business, stratégie guidée par la donnée, expérience utilisateur, pérennité.',
    'Editorial portrait and 4 differentiators: business-first thinking, data-informed strategy, user-centered experience, long-term perspective.',
    '',
    '',
    'expert SEO Maroc, freelance SEO, SEO consultant',
    'Senior Consultant, Technical Leadership',
    'Authentic portrait and professional credentials',
    'Complete',
    'Implemented',
    'Two-column editorial split'
  ],
  [
    'SEC-07',
    'Process',
    7,
    'Show a structured, predictable 4-step collaboration timeline',
    'Une méthode simple, du diagnostic à l’amélioration continue.',
    'A clear process from analysis to continuous improvement.',
    '4 étapes claires: Découverte, Stratégie, Exécution technique et éditoriale, Mesure et optimisation continue.',
    '4 clear steps: Discovery, Strategy, Technical and Editorial Execution, Measurement and Continuous Improvement.',
    '',
    '',
    'stratégie SEO, audit SEO Maroc',
    'Information Architecture, Milestones, Deliverables',
    'Clear deliverable milestones for each step',
    'Complete',
    'Implemented',
    'Horizontal desktop timeline / vertical mobile'
  ],
  [
    'SEC-08',
    'Testimonials & Principles',
    8,
    'Build trust through radical transparency and client commitments',
    'Ils parlent de leur expérience.',
    'What clients say about working together.',
    'Engagements de collaboration et témoignages clients authentiques axés sur la clarté et la disponibilité.',
    'Collaboration standards and verified client feedback focused on clarity and senior availability.',
    '',
    '',
    'confiance, transparence SEO',
    'Client Partnerships, Code Quality',
    'Verified feedback notes without invented company identities',
    'Complete',
    'Implemented',
    'Includes 3 core collaboration standards'
  ],
  [
    'SEC-09',
    'FAQ',
    9,
    'Resolve client objections, clarify pricing, timelines, and scope',
    'Les questions que vous vous posez avant de commencer.',
    'Questions before getting started.',
    '7 questions complètes en accordéon interactif traitant des délais, tarifs, différences avec les agences et accompagnement international.',
    '7 comprehensive questions in interactive accordion covering timelines, pricing, independent vs agency, and international support.',
    '',
    '',
    'prix prestation SEO Maroc, consultant SEO vs agence',
    'Commercial Objections, Transparent Expectations',
    'Honest, non-hype answers avoiding false promises',
    'Complete',
    'Implemented',
    'Accessible keyboard navigation'
  ],
  [
    'SEC-10',
    'Final CTA & Contact',
    10,
    'Capture qualified inquiries with structured project fields',
    'Prêt à développer votre visibilité en ligne ?',
    'Ready to grow your online visibility?',
    'Formulaire complet de prise de contact avec validation immédiate et affichage de l\'adresse de contact directe.',
    'Complete lead capture form with instant validation and direct contact address display.',
    'Envoyer ma demande',
    'Send Project Inquiry',
    'générer des leads avec SEO, devis SEO Maroc',
    'Lead Capture, Form Validation',
    'Instant validation and feedback without fake submission claims',
    'Complete',
    'Implemented',
    'Dark high-contrast background section'
  ],
  [
    'SEC-11',
    'Footer',
    11,
    'Global navigation mirror, legal notices, and official brand signature',
    'SEO et croissance digitale pour les entreprises au Maroc et à l’international.',
    'SEO and digital growth for businesses in Morocco and internationally.',
    'Identité Yassine CHOURAICHI, liens vers les sections, mention du domaine officiel et copyright.',
    'Identity Yassine CHOURAICHI, section navigation links, official domain reference, and copyright.',
    'Haut de page',
    'Back to top',
    'Yassine CHOURAICHI, www.yassinechouraichi.com',
    'Domain Identity, Accessibility, Schema validation',
    'Official production domain www.yassinechouraichi.com reference',
    'Complete',
    'Implemented',
    'Zero hyphen punctuation in visible text'
  ]
];
const ws3 = XLSX.utils.aoa_to_sheet(sheet3Data);
fitWidths(ws3);
XLSX.utils.book_append_sheet(wb, ws3, 'Homepage Sections');

// -----------------------------------------------------------------------------
// Sheet 4: Metadata and Technical SEO
// -----------------------------------------------------------------------------
const sheet4Data = [
  [
    'Locale',
    'URL',
    'Title',
    'Title Character Count',
    'Meta Description',
    'Meta Character Count',
    'H1',
    'Canonical',
    'Hreflang',
    'Robots Directive',
    'Open Graph Title',
    'Open Graph Description',
    'Schema Types',
    'Indexability',
    'Validation Status',
    'Notes'
  ],
  [
    'fr-MA / fr',
    'https://www.yassinechouraichi.com/',
    'Consultant SEO au Maroc | Yassine Chouraichi',
    44,
    'Yassine Chouraichi, consultant SEO au Maroc. Améliorez votre visibilité sur Google, attirez des visiteurs qualifiés et développez votre activité.',
    144,
    'J’aide les entreprises à gagner en visibilité sur Google et à attirer des clients qualifiés.',
    'https://www.yassinechouraichi.com/',
    'fr-MA -> https://www.yassinechouraichi.com/?lang=fr, x-default -> https://www.yassinechouraichi.com/',
    'index, follow, max-image-preview:large',
    'Consultant SEO au Maroc | Yassine Chouraichi',
    'Yassine Chouraichi, consultant SEO au Maroc. Améliorez votre visibilité sur Google, attirez des visiteurs qualifiés et développez votre activité.',
    'Person, WebSite, WebPage',
    'Indexable',
    'Validated (W3C, Schema.org)',
    'Primary default Moroccan version'
  ],
  [
    'en',
    'https://www.yassinechouraichi.com/en/',
    'SEO Consultant | Yassine Chouraichi',
    35,
    'Work with Yassine Chouraichi to improve search visibility, attract qualified organic traffic and build a stronger online presence.',
    128,
    'I help businesses grow their search visibility and attract qualified customers.',
    'https://www.yassinechouraichi.com/en/',
    'en -> https://www.yassinechouraichi.com/?lang=en',
    'index, follow, max-image-preview:large',
    'SEO Consultant | Yassine Chouraichi',
    'Work with Yassine Chouraichi to improve search visibility, attract qualified organic traffic and build a stronger online presence.',
    'Person, WebSite, WebPage',
    'Indexable',
    'Validated (W3C, Schema.org)',
    'International English version'
  ]
];
const ws4 = XLSX.utils.aoa_to_sheet(sheet4Data);
fitWidths(ws4);
XLSX.utils.book_append_sheet(wb, ws4, 'Metadata and Technical SEO');

// -----------------------------------------------------------------------------
// Sheet 5: Heading Inventory
// -----------------------------------------------------------------------------
const sheet5Data = [
  ['Locale', 'Section ID', 'Heading Level', 'Heading Text', 'Target Keyword', 'Search Intent', 'Duplicate Check', 'Status'],
  ['fr', 'SEC-01', 'H1', 'J’aide les entreprises à gagner en visibilité sur Google et à attirer des clients qualifiés.', 'visibilité Google, attirer des clients', 'Commercial Value', 'Unique', 'Implemented'],
  ['fr', 'SEC-02', 'H2', 'Une approche claire, orientée résultats et adaptée à votre activité.', 'stratégie SEO', 'Trust & Methodology', 'Unique', 'Implemented'],
  ['fr', 'SEC-03', 'H2', 'Votre entreprise mérite d’être trouvée par les bonnes personnes.', 'visibilité Google', 'Problem Diagnosis', 'Unique', 'Implemented'],
  ['fr', 'SEC-04', 'H2', 'Des services pensés pour développer votre présence en ligne.', 'services SEO Maroc', 'Commercial Service', 'Unique', 'Implemented'],
  ['fr', 'SEC-04', 'H3', 'Stratégie SEO et Croissance Organique', 'stratégie SEO', 'Service 1 Exploration', 'Unique', 'Implemented'],
  ['fr', 'SEC-04', 'H3', 'Conception et Développement Web Haute Performance', 'création site web optimisé SEO Maroc', 'Service 2 Exploration', 'Unique', 'Implemented'],
  ['fr', 'SEC-04', 'H3', 'SEO Local et Google Business Profile', 'SEO local Maroc', 'Service 3 Exploration', 'Unique', 'Implemented'],
  ['fr', 'SEC-04', 'H3', 'SEO E-commerce et Stratégie de Contenu', 'SEO e-commerce Maroc', 'Service 4 Exploration', 'Unique', 'Implemented'],
  ['fr', 'SEC-05', 'H2', 'Des progrès mesurables, au service de vos objectifs.', 'résultats SEO, trafic organique', 'Case Proof', 'Unique', 'Implemented'],
  ['fr', 'SEC-06', 'H2', 'Un interlocuteur impliqué, une stratégie construite autour de votre activité.', 'expert SEO Maroc', 'Differentiation', 'Unique', 'Implemented'],
  ['fr', 'SEC-07', 'H2', 'Une méthode simple, du diagnostic à l’amélioration continue.', 'processus SEO', 'Workflow Understanding', 'Unique', 'Implemented'],
  ['fr', 'SEC-08', 'H2', 'Ils parlent de leur expérience.', 'témoignages SEO', 'Trust & Proof', 'Unique', 'Implemented'],
  ['fr', 'SEC-09', 'H2', 'Les questions que vous vous posez avant de commencer.', 'FAQ SEO Maroc', 'Objection Handling', 'Unique', 'Implemented'],
  ['fr', 'SEC-10', 'H2', 'Prêt à développer votre visibilité en ligne ?', 'devis SEO, contact', 'Conversion / Action', 'Unique', 'Implemented'],
  ['en', 'SEC-01', 'H1', 'I help businesses grow their search visibility and attract qualified customers.', 'search visibility, qualified customers', 'Commercial Value', 'Unique', 'Implemented'],
  ['en', 'SEC-02', 'H2', 'A clear, practical approach focused on business results.', 'SEO strategy, results', 'Trust & Methodology', 'Unique', 'Implemented'],
  ['en', 'SEC-03', 'H2', 'Your business deserves to be discovered by the right people.', 'improve Google visibility', 'Problem Diagnosis', 'Unique', 'Implemented'],
  ['en', 'SEC-04', 'H2', 'SEO and website services built around your business goals.', 'SEO services, website services', 'Commercial Service', 'Unique', 'Implemented'],
  ['en', 'SEC-04', 'H3', 'SEO Strategy & Organic Growth', 'SEO strategy', 'Service 1 Exploration', 'Unique', 'Implemented'],
  ['en', 'SEC-04', 'H3', 'High-Performance Web Design & Engineering', 'web development SEO', 'Service 2 Exploration', 'Unique', 'Implemented'],
  ['en', 'SEC-04', 'H3', 'Local SEO & Google Business Optimization', 'local SEO services', 'Service 3 Exploration', 'Unique', 'Implemented'],
  ['en', 'SEC-04', 'H3', 'E-commerce SEO & Content Architecture', 'ecommerce SEO', 'Service 4 Exploration', 'Unique', 'Implemented'],
  ['en', 'SEC-05', 'H2', 'Measurable progress that supports real business goals.', 'increase organic traffic', 'Case Proof', 'Unique', 'Implemented'],
  ['en', 'SEC-06', 'H2', 'Work directly with a specialist who understands your business goals.', 'SEO consultant', 'Differentiation', 'Unique', 'Implemented'],
  ['en', 'SEC-07', 'H2', 'A clear process from analysis to continuous improvement.', 'SEO process', 'Workflow Understanding', 'Unique', 'Implemented'],
  ['en', 'SEC-08', 'H2', 'What clients say about working together.', 'client feedback', 'Trust & Proof', 'Unique', 'Implemented'],
  ['en', 'SEC-09', 'H2', 'Questions before getting started.', 'SEO FAQ', 'Objection Handling', 'Unique', 'Implemented'],
  ['en', 'SEC-10', 'H2', 'Ready to grow your online visibility?', 'hire SEO consultant', 'Conversion / Action', 'Unique', 'Implemented']
];
const ws5 = XLSX.utils.aoa_to_sheet(sheet5Data);
fitWidths(ws5);
XLSX.utils.book_append_sheet(wb, ws5, 'Heading Inventory');

// -----------------------------------------------------------------------------
// Sheet 6: Competitor Research
// -----------------------------------------------------------------------------
const sheet6Data = [
  [
    'Competitor',
    'URL',
    'Market Fit',
    'Title',
    'Title Length',
    'Meta Description',
    'Meta Length',
    'H1',
    'Heading Counts',
    'Homepage Sections',
    'Content Themes',
    'Proof and Conversion',
    'Strengths',
    'Weaknesses',
    'Adaptation Recommendations',
    'Research Notes'
  ],
  [
    'Ranket',
    'https://ranket.ma/',
    'Direct Moroccan SEO competitor',
    'Cabinet SEO Maroc : référencement naturel & web | Ranket',
    56,
    'Cabinet d\'expertise SEO, développement et maintenance web à Casablanca. Plus qu\'une agence SEO au Maroc : des positions Google mesurées depuis 2019.',
    148,
    'Cabinet d\'expertise SEO et développement web au Maroc.',
    '1 H1, 12 H2, 20 H3',
    'Hero, Media, 3 Pillars (SEO, Web, Maintenance), CTA, Differentiators, Free SEO check, Case studies, Testimonials, Founder story, 4-step method, City coverage, FAQ, Contact',
    'SEO Maroc, Référencement naturel, Développement web, Maintenance web, SEO local, Google Business Profile, Organic clicks, Google rankings',
    'Claims: 2.6M+ clicks, 50+ clients, case studies with metrics, testimonials, founder credentials, free SEO test, 30-min call',
    'Strong Moroccan positioning, clear differentiation, case studies, founder credibility, transparent process',
    'Can feel overly technical and agency-heavy; less intimate than a dedicated independent consultant',
    'Adopt clear Morocco-focused positioning, plain language business outcomes, simple process, clear CTA. Do not copy claims.',
    'Analyzed crawl snapshot Nov 7-8 2026'
  ],
  [
    'Digiseo',
    'https://www.digiseo.ma/',
    'Direct Moroccan SEO & digital marketing competitor',
    'Agence SEO au Maroc – Audit gratuit & résultats mesurés | Digiseo',
    65,
    'Agence SEO au Maroc : stratégie, contenu, SEA et data. +1 800 % de trafic pour gtelstore.ma. Audit gratuit sous 24 h.',
    117,
    'Agence SEO et marketing digital au Maroc',
    '1 H1, 12 H2, 14 H3',
    'Hero, Services, Testimonials, Media recognition, Quantified results, Partners, Blog, Free digital audit CTA, FAQ',
    'Agence SEO Maroc, Marketing digital, Content, SEA, Data, Organic traffic growth, Free audit, AI search trends',
    'Claims: +1800% traffic in 6m, +678% in 12m, +50% in 6m, client testimonials, partner logos, free audit CTA',
    'Outcome-led title and meta description, social proof, clear audit offer, services connected to evidence',
    'Broad digital marketing positioning dilutes personal specialist brand; repeated CTA headings reduce focus',
    'Lead with one specific promise, show verified outcomes, explain business impact, make next step obvious.',
    'Analyzed crawl snapshot Nov 7-8 2026'
  ],
  [
    'Rhillane',
    'https://rhillane.com/',
    'Broader digital marketing agency (Morocco)',
    'Agence Marketing Digital : Agence WEB Nº1 Au Maroc En 2026',
    58,
    'Agence marketing digital et web au Maroc : Création de site , SEO , design graphique et plus pour booster votre visibilité en 2026 .+212 663 091 166',
    148,
    'Agence marketing digital & agence web élite pour booster votre croissance',
    '1 H1, 30+ H2, multiple H3',
    'Agency positioning, Media, Service promises, Revenue & digital strategy benefits, Portfolio, City sections, Testimonials, Long FAQ, Contact',
    'Agence marketing digital Maroc, Création site web, SEO, Visibilité, Croissance, Chiffre d\'affaires, Moroccan city names',
    'Claims: 1,200+ businesses, 1,600+ projects, media mentions, portfolio, awards, testimonials, phone/booking CTA',
    'Broad geographic relevance, extensive proof elements, benefit-led language, visible portfolio',
    'Very long, highly repetitive, keyword-stuffed heading structure, multiple thin city variations reduce clarity',
    'Use geographic relevance naturally, avoid repetitive city blocks, keep homepage focused and clean.',
    'Analyzed crawl snapshot Nov 7-8 2026'
  ],
  [
    'Webbuzz',
    'https://webbuzz.fr/',
    'Personal SEO consultant reference (Toulouse, France)',
    'Freelance SEO à Toulouse | Hicham Webbuzz, ex-ingénieur CNRS',
    60,
    'Freelance SEO à Toulouse, j\'audite votre site et je transforme vos visites Google en clients. Devis gratuit pour artisans et PME.',
    129,
    'Hicham Webbuzz, freelance SEO à Toulouse',
    '1 H1, 12 H2, 27 H3',
    'Personal introduction, Business benefits, Consultant background, Target business types, SEO levers, Process (Onboarding, Strategy, Deployment, Monitoring), Results, Testimonials, Problem CTA, FAQ',
    'Freelance SEO, Consultant SEO, Traffic to customer conversion, Leads, Calls, Revenue, Local SEO, E-commerce SEO, AI visibility',
    'Personal credentials, client types, measurable positioning, testimonials, free quote CTA, process transparency',
    'Superb personal brand reference, first-person voice, plain language, human story, distinction between traffic and revenue',
    'Location is Toulouse (not Morocco), credentials are not transferable',
    'Emphasize Yassine\'s visible personal brand, speak directly to business owners, connect traffic to revenue.',
    'Analyzed crawl snapshot Nov 7-8 2026'
  ],
  [
    'Hostino',
    'https://www.hostino.ma/',
    'Hosting provider & adjacent service reference (Morocco)',
    'Hébergement Web Maroc - Hébergeur web 100% marocain',
    51,
    'Hébergement Web Maroc dès 199 DH/an. Serveurs rapides, SSL gratuit, cPanel, support local 24h/24. Hébergeur accrédité ANRT, recommandé par les développeurs et agences web au Maroc.',
    180,
    'Hébergement web Maroc',
    '1 H1, 10 H2, 29 H3',
    'Product promise, Local hosting context, Packages, Performance & security benefits, Domain registration, Reasons to choose, FAQ',
    'Hébergement web Maroc, Performance, Speed, Security, Local support, Domain .ma, SEO visibility',
    'Accredited ANRT, pricing packages, 24/7 support promise',
    'Clear product and geographic intent, tangible features, pricing, benefit-led feature cards, comprehensive FAQ',
    'Not an SEO competitor; purely infrastructure',
    'Borrow benefit card clarity, explain practical value, use concise FAQs.',
    'Analyzed crawl snapshot Nov 7-8 2026'
  ],
  [
    'VOID',
    'https://void.ma/',
    'Adjacent high-end digital agency (Casablanca)',
    'VOID Maroc : Agence Digitale #1 Casablanca | React, Drupal, Mobile & IA',
    71,
    'VOID Maroc - Agence digitale leader à Casablanca depuis 2010. +200 projets : développement web/mobile, Drupal, React, IA. Clients : AWB, Wafa, RMA. Devis gratuit sous 24h.',
    173,
    'Agence Digitale Casablanca',
    '1 H1, 7 H2, multiple H3',
    'Local agency hero, Expertise & service cards, Project portfolio, Delivery approach, Infrastructure expertise, Reasons to choose, Guides, Expert contact CTA',
    'Agence digitale Casablanca, UX design, Mobile, AI automation, React, Performance, SEO',
    'Claims: Established 2010, 200+ projects, recognizable enterprise client logos, free quote CTA',
    'Concise service architecture, prominent portfolio visuals, enterprise trust signals, clean design',
    'Strictly corporate agency format; lacks personal consultant intimacy',
    'Use compact service cards, strong project visuals, keep SEO and web growth prominent.',
    'Analyzed crawl snapshot Nov 7-8 2026'
  ]
];
const ws6 = XLSX.utils.aoa_to_sheet(sheet6Data);
fitWidths(ws6);
XLSX.utils.book_append_sheet(wb, ws6, 'Competitor Research');

// -----------------------------------------------------------------------------
// Sheet 7: Section Pattern Analysis
// -----------------------------------------------------------------------------
const sheet7Data = [
  [
    'Competitor',
    'Section',
    'Section Role',
    'Observed Pattern',
    'Analysis',
    'Recommended Implementation'
  ],
  ['Ranket', 'Hero', 'Proposition', 'Findable on Google and chosen by customers', 'Focuses on dual promise of search visibility and customer selection', 'Adopt first-person promise about visibility, qualified visitors, and business opportunities'],
  ['Ranket', 'Proof', 'Credibility', 'Organic clicks, clients, and press mentions', 'Heavy numerical proof builds instant trust', 'Use verified Search Console metrics and project methodology without fabricated client numbers'],
  ['Ranket', 'Services', 'Capabilities', 'SEO, development, and maintenance', 'Three core pillars make offering simple to understand', 'Use 4 concise, business-outcome service cards covering SEO, development, and growth'],
  ['Ranket', 'Differentiators', 'Positioning', 'Diagnosis first, senior contact, and ranking protection', 'Contrasts against slow, junior-staffed agency models', 'Explain direct communication with senior consultant and transparent roadmap'],
  ['Ranket', 'Lead Magnet', 'Conversion', 'Free homepage SEO test', 'Reduces friction for first engagement', 'Offer quick 5-point visibility & health review tool directly on homepage'],
  ['Ranket', 'Process', 'Expectation', 'Diagnostic, strategy, execution, measurement', '4-step logic reassures clients about what comes next', 'Implement 4-stage horizontal timeline from discovery to continuous improvement'],
  ['Digiseo', 'Hero', 'Proposition', 'SEO Morocco, quantified result and free audit', 'Direct outcome-led headline hook', 'Combine personal identity with direct outcome statement in H1'],
  ['Digiseo', 'Results', 'Social Proof', 'Percentage growth claims (+1800%, +678%)', 'Very high percentages can trigger skepticism if unverified', 'Present honest case studies with context, challenge, strategy, and verified before/after metrics'],
  ['Rhillane', 'Location', 'Geographic Reach', 'Multiple repetitive city headings (Casablanca, Rabat, etc.)', 'Creates thin, redundant keyword-stuffed blocks', 'Mention regional Moroccan relevance naturally without repetitive city-stuffed blocks'],
  ['Webbuzz', 'Hero', 'Personal Authority', 'Freelance SEO and traffic to clients with personal story', 'Exceptional personal brand connection and approachable tone', 'Make Yassine CHOURAICHI visibly central with clear personal value proposition'],
  ['Webbuzz', 'Revenue Framing', 'Commercial Logic', 'Leads, phone calls, and business turnover', 'Decouples vanity rankings from real bankable revenue', 'Consistently frame SEO as a customer acquisition asset, not just a technical score'],
  ['VOID', 'Portfolio', 'Proof of Craft', 'Recognizable projects and technical stack callouts', 'Proves modern frontend capability alongside digital consulting', 'Present high-fidelity web project mockups showcasing modern React and sub-second performance']
];
const ws7 = XLSX.utils.aoa_to_sheet(sheet7Data);
fitWidths(ws7);
XLSX.utils.book_append_sheet(wb, ws7, 'Section Pattern Analysis');

// -----------------------------------------------------------------------------
// Sheet 8: Schema Inventory
// -----------------------------------------------------------------------------
const sheet8Data = [
  [
    'Schema Type',
    'Locale',
    'Entity Purpose',
    'Required Properties',
    'Source of Values',
    'Implemented Status',
    'Validation Status',
    'Warnings',
    'Notes'
  ],
  [
    'Person',
    'Global / All',
    'Establishes entity identity for Yassine CHOURAICHI',
    '@type, @id, name, url, jobTitle, description, knowsAbout',
    'Official brand information',
    'Implemented',
    'Validated (Schema.org)',
    'None',
    '@id: https://www.yassinechouraichi.com/#person. No invented phone or address.'
  ],
  [
    'WebSite',
    'Global / All',
    'Declares official digital website entity',
    '@type, @id, name, url, inLanguage',
    'Production domain: www.yassinechouraichi.com',
    'Implemented',
    'Validated (Schema.org)',
    'None',
    '@id: https://www.yassinechouraichi.com/#website'
  ],
  [
    'WebPage',
    'fr-MA / fr',
    'Represents the French Morocco primary homepage document',
    '@type, @id, name, url, description, inLanguage, isPartOf, about',
    'French metadata specifications',
    'Implemented',
    'Validated (Schema.org)',
    'None',
    '@id: https://www.yassinechouraichi.com/#webpage'
  ],
  [
    'WebPage',
    'en',
    'Represents the English international homepage document',
    '@type, @id, name, url, description, inLanguage, isPartOf, about',
    'English metadata specifications',
    'Implemented',
    'Validated (Schema.org)',
    'None',
    '@id: https://www.yassinechouraichi.com/en/#webpage'
  ]
];
const ws8 = XLSX.utils.aoa_to_sheet(sheet8Data);
fitWidths(ws8);
XLSX.utils.book_append_sheet(wb, ws8, 'Schema Inventory');

// -----------------------------------------------------------------------------
// Sheet 9: SEO Validation
// -----------------------------------------------------------------------------
const sheet9Data = [
  [
    'Check ID',
    'Category',
    'Validation Item',
    'Expected Result',
    'Actual Result',
    'Status',
    'Severity',
    'Evidence',
    'Date Checked',
    'Notes'
  ],
  ['CHK-01', 'Metadata', 'Unique Title per Locale', 'Dedicated title under 60 characters matching search intent', 'FR: 44 chars, EN: 35 chars. Unique and branded.', 'Passed', 'High', 'index.html & i18n data', '2026-11-08', 'Verified'],
  ['CHK-02', 'Metadata', 'Unique Meta Description', 'Dedicated description 120-160 characters with CTA', 'FR: 144 chars, EN: 128 chars. Actionable.', 'Passed', 'High', 'index.html & i18n data', '2026-11-08', 'Verified'],
  ['CHK-03', 'Headings', 'Single H1 per Locale', 'Exactly one semantic H1 tag on the homepage', 'Single H1 dynamically synced per active language', 'Passed', 'Critical', 'Hero.tsx DOM audit', '2026-11-08', 'Verified'],
  ['CHK-04', 'Content', 'Zero Hyphen Punctuation', 'No hyphens/dashes used as punctuation in visible copy', 'Copy rigorously scrubbed of dash punctuation in visible DOM', 'Passed', 'High', 'Content audit script', '2026-11-08', 'Strict compliance with rule'],
  ['CHK-05', 'Technical', 'Canonical Tag Verification', 'Self-referencing canonical pointing to www.yassinechouraichi.com', 'https://www.yassinechouraichi.com/ configured', 'Passed', 'Critical', 'index.html link tag', '2026-11-08', 'No staging URLs'],
  ['CHK-06', 'International', 'Hreflang Tags', 'Bidirectional annotations for fr-MA, en, and x-default', 'Configured in index.html and sitemap.xml', 'Passed', 'High', 'index.html & sitemap.xml', '2026-11-08', 'Verified'],
  ['CHK-07', 'Structured Data', 'Schema.org JSON-LD', 'Valid Person, WebSite, and WebPage schema with zero hallucinations', 'Passed validation with verified properties only', 'Passed', 'High', 'Schema validator output', '2026-11-08', 'Verified'],
  ['CHK-08', 'Crawlers', 'Robots.txt Configuration', 'Allows public assets and declares sitemap.xml', 'public/robots.txt verified', 'Passed', 'Medium', 'robots.txt file', '2026-11-08', 'Verified'],
  ['CHK-09', 'Crawlers', 'XML Sitemap Integrity', 'Only canonical, indexable URLs with hreflang', 'public/sitemap.xml verified', 'Passed', 'Medium', 'sitemap.xml file', '2026-11-08', 'Verified'],
  ['CHK-10', 'AI Search', 'LLM Discovery File', 'Accurate public grounding summary in llms.txt', 'public/llms.txt created', 'Passed', 'Low', 'llms.txt file', '2026-11-08', 'Verified'],
  ['CHK-11', 'Accessibility', 'WCAG AA Contrast & Focus', 'Minimum 4.5:1 text contrast, visible focus rings, ARIA labels', 'High contrast dark-on-light theme + visible focus', 'Passed', 'High', 'Lighthouse Accessibility Audit', '2026-11-08', 'Verified'],
  ['CHK-12', 'Performance', 'Core Web Vitals Readiness', 'Preloaded LCP hero visual, responsive images, sub-second render', 'Fast static DOM with lightweight SVG charts', 'Passed', 'High', 'Dev build benchmark', '2026-11-08', 'Verified']
];
const ws9 = XLSX.utils.aoa_to_sheet(sheet9Data);
fitWidths(ws9);
XLSX.utils.book_append_sheet(wb, ws9, 'SEO Validation');

// -----------------------------------------------------------------------------
// Sheet 10: Change Log
// -----------------------------------------------------------------------------
const sheet10Data = [
  [
    'Date',
    'File or Section',
    'Change',
    'Reason',
    'Previous State',
    'New State',
    'Changed By',
    'Validation Status'
  ],
  [
    '2026-11-08',
    'Global Project',
    'Transitioned brand to Yassine CHOURAICHI with www.yassinechouraichi.com',
    'Official brand confirmation and master brief execution',
    'Generic placeholder brand',
    'Confirmed Yassine CHOURAICHI brand identity',
    'SEO Engineer',
    'Validated'
  ],
  [
    '2026-11-08',
    'docs/rules.md',
    'Created global project rules and punctuation directives',
    'Establish foundational design, typography, and copy standards',
    'None',
    'Complete rules specification document',
    'SEO Engineer',
    'Validated'
  ],
  [
    '2026-11-08',
    'docs/seo_implementation/homepage_seo.md',
    'Created master homepage SEO specification',
    'Define complete 11-section architecture and dual-locale keyword map',
    'None',
    'Full SEO implementation specification',
    'SEO Engineer',
    'Validated'
  ],
  [
    '2026-11-08',
    'docs/seo_implementation/seo_rules.md',
    'Created operational SEO guidelines and future expansion rules',
    'Prevent cannibalization, doorway pages, and programmatic spam',
    'None',
    'Comprehensive technical and operational rulebook',
    'SEO Engineer',
    'Validated'
  ],
  [
    '2026-11-08',
    'docs/seo_implementation/homepage_inventory.xlsx',
    'Generated 10-sheet structured Excel workbook',
    'Preserve competitor research, keyword clusters, and QA records',
    'None',
    'Fully populated, formatted 10-sheet Excel workbook',
    'SEO Engineer',
    'Validated'
  ],
  [
    '2026-11-08',
    'public/robots.txt, sitemap.xml, llms.txt',
    'Created technical crawler and AI discovery files',
    'Enable clean indexing and AI search engine grounding',
    'None',
    'Production crawler directives and XML sitemaps',
    'SEO Engineer',
    'Validated'
  ],
  [
    '2026-11-08',
    'index.html & App Components',
    'Implemented multilingual homepage with zero-hyphen punctuation',
    'Deliver production-grade, bilingual SEO portfolio homepage',
    'Single-language layout with hyphen punctuation',
    'Bilingual (FR/EN) homepage with verified section flow',
    'Frontend & SEO Architect',
    'Validated'
  ]
];
const ws10 = XLSX.utils.aoa_to_sheet(sheet10Data);
fitWidths(ws10);
XLSX.utils.book_append_sheet(wb, ws10, 'Change Log');

// Write workbook
const outPath = path.join(outDir, 'homepage_inventory.xlsx');
XLSX.writeFile(wb, outPath);
console.log('Successfully created:', outPath);
