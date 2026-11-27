/**
 * Schema.org Structured Data Generator & Validator (Frontend Client)
 * Generates and validates BlogPosting, BreadcrumbList, FAQPage, Person, Organization JSON-LD.
 */

export interface SchemaArticleInput {
  title: string;
  seoTitle?: string | null;
  slug: string;
  excerpt?: string | null;
  metaDescription?: string | null;
  canonicalUrl?: string | null;
  language?: string;
  wordCount?: number;
  publishedAt?: string | Date | null;
  updatedAt?: string | Date | null;
  category?: {
    name: string;
    slug: string;
    siloPath?: string | null;
  } | null;
  authorName?: string;
  featuredImageUrl?: string | null;
  faqItems?: Array<{ question: string; answer: string }>;
}

export interface GeneratedSchemaBundle {
  schemaTypes: string[];
  jsonLd: Record<string, unknown>;
  isValid: boolean;
  validationErrors: string[];
}

export function generateArticleJsonLd(article: SchemaArticleInput): GeneratedSchemaBundle {
  const validationErrors: string[] = [];
  const schemaTypes: string[] = ['BlogPosting', 'BreadcrumbList', 'Person', 'Organization'];

  const lang = article.language || 'fr';
  const baseUrl = 'https://www.yassinechouraichi.com';
  const canonical = article.canonicalUrl || `${baseUrl}/${lang === 'en' ? 'en/' : ''}blog/${article.slug}/`;
  const headline = (article.seoTitle || article.title || '').trim();
  const description = (article.metaDescription || article.excerpt || article.title || '').trim();
  const datePublished = article.publishedAt
    ? new Date(article.publishedAt).toISOString()
    : new Date().toISOString();
  const dateModified = article.updatedAt
    ? new Date(article.updatedAt).toISOString()
    : datePublished;

  const imageUrl =
    article.featuredImageUrl || `${baseUrl}/images/og-default-${lang}.jpg`;

  if (!headline) {
    validationErrors.push('BlogPosting requires a non-empty headline/title.');
  }
  if (!canonical || !canonical.startsWith('http')) {
    validationErrors.push('BlogPosting requires an absolute canonical URL.');
  }

  const authorPerson = {
    '@type': 'Person',
    name: article.authorName || 'Yassine Chouraichi',
    jobTitle: lang === 'en' ? 'Technical SEO Consultant & Web Architect' : 'Consultant SEO & Architecte Web',
    url: `${baseUrl}/${lang === 'en' ? 'en/' : ''}about/`,
    sameAs: [
      'https://www.linkedin.com/in/yassine-chouraichi',
      'https://github.com/ychouraichi'
    ]
  };

  const publisherOrg = {
    '@type': 'Organization',
    name: 'Y.CHOURAICHI',
    url: baseUrl,
    logo: {
      '@type': 'ImageObject',
      url: `${baseUrl}/favicon.svg`
    }
  };

  const homeName = lang === 'en' ? 'Home' : 'Accueil';
  const homeUrl = lang === 'en' ? `${baseUrl}/en/` : `${baseUrl}/`;

  const categoryName = article.category?.name || (lang === 'en' ? 'SEO & Web Insights' : 'Blog SEO & Web');
  const categoryUrl = article.category?.siloPath
    ? `${baseUrl}${article.category.siloPath}`
    : `${baseUrl}/${lang === 'en' ? 'en/' : ''}blog/`;

  const breadcrumbItems = [
    {
      '@type': 'ListItem',
      position: 1,
      name: homeName,
      item: homeUrl
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: categoryName,
      item: categoryUrl
    },
    {
      '@type': 'ListItem',
      position: 3,
      name: headline,
      item: canonical
    }
  ];

  const breadcrumbSchema = {
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbItems
  };

  const blogPostingSchema: Record<string, unknown> = {
    '@type': 'BlogPosting',
    '@id': `${canonical}#blogposting`,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonical
    },
    headline,
    description,
    image: imageUrl,
    inLanguage: lang,
    datePublished,
    dateModified,
    author: authorPerson,
    publisher: publisherOrg,
    articleSection: article.category?.name || 'SEO',
    ...(article.wordCount ? { wordCount: article.wordCount } : {})
  };

  let faqSchema: Record<string, unknown> | null = null;
  if (article.faqItems && article.faqItems.length > 0) {
    schemaTypes.push('FAQPage');
    faqSchema = {
      '@type': 'FAQPage',
      mainEntity: article.faqItems.map((item) => ({
        '@type': 'Question',
        name: item.question.trim(),
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer.trim()
        }
      }))
    };
  }

  const graphEntities: unknown[] = [blogPostingSchema, breadcrumbSchema];
  if (faqSchema) {
    graphEntities.push(faqSchema);
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': graphEntities
  };

  return {
    schemaTypes,
    jsonLd,
    isValid: validationErrors.length === 0,
    validationErrors
  };
}

export function validateJsonLd(jsonLd: unknown): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!jsonLd || typeof jsonLd !== 'object') {
    return { isValid: false, errors: ['JSON-LD payload must be a non-null object.'] };
  }

  const obj = jsonLd as Record<string, unknown>;

  if (obj['@context'] !== 'https://schema.org' && obj['@context'] !== 'http://schema.org') {
    errors.push('@context must be "https://schema.org".');
  }

  if (!obj['@type'] && !obj['@graph']) {
    errors.push('JSON-LD must specify "@type" or an "@graph" array.');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}
