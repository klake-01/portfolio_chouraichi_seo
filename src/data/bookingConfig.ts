/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BookingTimeSlot {
  time: string; // e.g. "10:00", "11:30"
  available: boolean;
}

export interface DayAvailability {
  date: string; // "YYYY-MM-DD"
  dayNameFr: string; // "Lundi 17 Nov"
  dayNameEn: string; // "Monday Nov 17"
  slots: BookingTimeSlot[];
}

export interface QualificationOption {
  value: string;
  label: { fr: string; en: string };
  badge?: { fr: string; en: string };
  routeScore: 'standard' | 'ecommerce' | 'international' | 'enterprise' | 'technical';
}

export interface QualificationStep {
  id: string;
  stepNumber: number;
  title: { fr: string; en: string };
  subtitle: { fr: string; en: string };
  options: QualificationOption[];
}

export const SUPPORTED_TIMEZONES = [
  { id: 'Africa/Casablanca', label: 'Casablanca (GMT+1)' },
  { id: 'Europe/Paris', label: 'Paris, Bruxelles, Genève (GMT+1)' },
  { id: 'Europe/London', label: 'London, Dublin (GMT+0)' },
  { id: 'Asia/Dubai', label: 'Dubai, Abu Dhabi (GMT+4)' },
  { id: 'America/New_York', label: 'New York, Toronto (EST, GMT-5)' },
];

export const QUALIFICATION_STEPS: QualificationStep[] = [
  {
    id: 'service',
    stepNumber: 1,
    title: {
      fr: 'Quel est le besoin prioritaire de votre entreprise ?',
      en: 'What is your company’s primary priority?',
    },
    subtitle: {
      fr: 'Sélectionnez le domaine d’intervention principal pour orienter notre échange.',
      en: 'Select the primary operational domain to guide our session.',
    },
    options: [
      {
        value: 'seo-local',
        label: {
          fr: 'Référencement local et visibilité Google Maps (Commerces, cabinets, TPE)',
          en: 'Local SEO & Google Maps Pack visibility (Clinics, local shops, SMEs)',
        },
        badge: { fr: 'Visibilité Proximité', en: 'Local Footprint' },
        routeScore: 'standard',
      },
      {
        value: 'seo-technical',
        label: {
          fr: 'Audit technique SEO et levée de freins d’indexation (Dette technique, vitesse)',
          en: 'Technical SEO audit & indexation fixes (Crawl debt, Core Web Vitals)',
        },
        badge: { fr: 'Ingénierie Source', en: 'Codebase Engineering' },
        routeScore: 'technical',
      },
      {
        value: 'seo-ecommerce',
        label: {
          fr: 'SEO E-commerce et génération de chiffre d’affaires (Boutique en ligne, catalogue)',
          en: 'Ecommerce SEO & organic revenue growth (Online catalog, shopping facets)',
        },
        badge: { fr: 'Ventes & Panier', en: 'Revenue Driven' },
        routeScore: 'ecommerce',
      },
      {
        value: 'seo-international',
        label: {
          fr: 'Expansion SEO internationale et multi-pays (UAE, UK, USA, Europe)',
          en: 'International SEO scale & multi-region expansion (UAE, UK, USA, EU)',
        },
        badge: { fr: 'Haute Envergure', en: 'Global Scale' },
        routeScore: 'international',
      },
      {
        value: 'web-development',
        label: {
          fr: 'Conception web sur mesure, refonte ultra-rapide ou application SaaS',
          en: 'Custom web development, ultra-fast redesign, or SaaS application',
        },
        badge: { fr: 'Architecture Web', en: 'Custom Software' },
        routeScore: 'technical',
      },
    ],
  },
  {
    id: 'market',
    stepNumber: 2,
    title: {
      fr: 'Quel est votre marché géographique prioritaire ?',
      en: 'What is your primary target geographic market?',
    },
    subtitle: {
      fr: 'Permet de calibrer les recommandations selon les moteurs régionaux.',
      en: 'Enables precise alignment with regional algorithmic behaviors.',
    },
    options: [
      {
        value: 'morocco',
        label: {
          fr: 'Maroc (Marché national ou régional Casablanca, Rabat, Marrakech)',
          en: 'Morocco (National or regional focus Casablanca, Rabat, Marrakech)',
        },
        routeScore: 'standard',
      },
      {
        value: 'europe',
        label: {
          fr: 'Union Européenne (France, Belgique, Suisse, Espagne)',
          en: 'European Union (France, Belgium, Switzerland, Spain)',
        },
        routeScore: 'international',
      },
      {
        value: 'uae',
        label: {
          fr: 'Émirats Arabes Unis et pays du Golfe (Dubaï, Abu Dhabi, Arabie Saoudite)',
          en: 'United Arab Emirates & GCC (Dubai, Abu Dhabi, Saudi Arabia)',
        },
        routeScore: 'international',
      },
      {
        value: 'anglosaxon',
        label: {
          fr: 'Royaume-Uni et États-Unis (UK & USA)',
          en: 'United Kingdom and United States (UK & USA)',
        },
        routeScore: 'international',
      },
      {
        value: 'multilingual',
        label: {
          fr: 'Multi-territoires et plateformes multilingues simultanées',
          en: 'Multi-region and concurrent multilingual platforms',
        },
        routeScore: 'enterprise',
      },
    ],
  },
  {
    id: 'budget',
    stepNumber: 3,
    title: {
      fr: 'Quelle enveloppe d’investissement mensuelle envisagez-vous ?',
      en: 'What planned monthly investment bracket do you envision?',
    },
    subtitle: {
      fr: 'Garantit que nous vous orientons vers la formule la plus rentable et réaliste.',
      en: 'Ensures we guide you toward the most profitable and realistic tier.',
    },
    options: [
      {
        value: 'starter',
        label: {
          fr: '1 500 DH à 3 500 DH (~140 € à 320 € / $150 à $350) · Diagnostic et Starter',
          en: '1,500 DH to 3,500 DH (~140 € to 320 € / $150 to $350) · Diagnostic & Starter',
        },
        routeScore: 'standard',
      },
      {
        value: 'growth',
        label: {
          fr: '4 500 DH à 8 000 DH (~420 € à 750 € / $450 à $800) · Accompagnement Croissance',
          en: '4,500 DH to 8,000 DH (~420 € to 750 € / $450 to $800) · Growth Retainer',
        },
        routeScore: 'ecommerce',
      },
      {
        value: 'scale',
        label: {
          fr: '9 500 DH à 20 000 DH+ (~880 € à 1 850 €+ / $950 à $2,000+) · Envergure Internationale',
          en: '9,500 DH to 20,000 DH+ (~880 € to 1,850 €+ / $950 to $2,000+) · Enterprise Scale',
        },
        routeScore: 'enterprise',
      },
      {
        value: 'fixed-project',
        label: {
          fr: 'Projet forfaitaire au livrable (Refonte, audit ponctuel, développement)',
          en: 'Fixed-price milestone engagement (Redesign, deep audit, development)',
        },
        routeScore: 'technical',
      },
    ],
  },
  {
    id: 'timeline',
    stepNumber: 4,
    title: {
      fr: 'À quelle échéance souhaitez-vous débuter les interventions ?',
      en: 'What is your desired project start timeline?',
    },
    subtitle: {
      fr: 'Pour planifier le temps d’ingénierie et l’audit préalable.',
      en: 'To schedule engineering availability and preliminary audit checks.',
    },
    options: [
      {
        value: 'immediate',
        label: {
          fr: 'Immédiatement (Sous 7 à 14 jours)',
          en: 'Immediately (Within 7 to 14 days)',
        },
        routeScore: 'technical',
      },
      {
        value: 'month',
        label: {
          fr: 'Dans le mois à venir',
          en: 'Within the coming month',
        },
        routeScore: 'standard',
      },
      {
        value: 'quarter',
        label: {
          fr: 'D’ici le prochain trimestre (Planification et cadrage préalable)',
          en: 'Next quarter (Pre-planning and strategic framing)',
        },
        routeScore: 'enterprise',
      },
    ],
  },
];

export function generateMockAvailability(): DayAvailability[] {
  // Generate 7 upcoming business days starting tomorrow
  const days: DayAvailability[] = [];
  const now = new Date();
  let count = 0;
  let offset = 1;

  const dayNamesFr = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const dayNamesEn = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const monthNamesFr = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
  const monthNamesEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  while (count < 6) {
    const d = new Date(now);
    d.setDate(now.getDate() + offset);
    offset++;

    const dayOfWeek = d.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) continue; // Skip Saturday & Sunday

    const dateStr = d.toISOString().split('T')[0];
    const dayFr = `${dayNamesFr[dayOfWeek]} ${d.getDate()} ${monthNamesFr[d.getMonth()]}`;
    const dayEn = `${dayNamesEn[dayOfWeek]}, ${monthNamesEn[d.getMonth()]} ${d.getDate()}`;

    days.push({
      date: dateStr,
      dayNameFr: dayFr,
      dayNameEn: dayEn,
      slots: [
        { time: '10:00', available: true },
        { time: '11:30', available: count !== 1 },
        { time: '14:30', available: true },
        { time: '16:00', available: count !== 3 },
        { time: '17:30', available: true },
      ],
    });

    count++;
  }

  return days;
}

export function generateIcsContent(data: {
  name: string;
  email: string;
  date: string;
  time: string;
  service: string;
  website: string;
}): string {
  const [year, month, day] = data.date.split('-');
  const [hour, minute] = data.time.split(':');

  const startIso = `${year}${month}${day}T${hour}${minute}00`;
  const endHour = String(Number(hour) + (Number(minute) + 30 >= 60 ? 1 : 0)).padStart(2, '0');
  const endMinute = String((Number(minute) + 30) % 60).padStart(2, '0');
  const endIso = `${year}${month}${day}T${endHour}${endMinute}00`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Yassine Chouraichi//SEO & Web Consulting//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:REQUEST',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@yassinechouraichi.com`,
    `DTSTAMP:${startIso}Z`,
    `DTSTART:${startIso}`,
    `DTEND:${endIso}`,
    `SUMMARY:Consultation Stratégique SEO & Web (30 min) : Yassine Chouraichi x ${data.name}`,
    `DESCRIPTION:Consultation stratégique individuelle de 30 minutes.\\nSite web examiné : ${data.website}\\nPrestation ciblée : ${data.service}\\nLien visioconférence : Google Meet (inclus dans l'invitation)`,
    'LOCATION:Google Meet (En ligne)',
    'STATUS:CONFIRMED',
    'BEGIN:VALARM',
    'TRIGGER:-PT15M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Rappel consultation stratégique SEO dans 15 minutes',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

