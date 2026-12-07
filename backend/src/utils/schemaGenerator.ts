/**
 * Schema.org Structured Data Generator & Validator
 * Supports BlogPosting, BreadcrumbList, FAQPage, Person, Organization.
 * Validates JSON-LD conformance with Google Rich Results specifications.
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
  /** Article images with credit and licensing (banner first). Emitted as ImageObject. */
  images?: SchemaImageInput[];
  faqItems?: Array<{ question: string; answer: string }>;
}

export interface SchemaImageInput {
  url: string;
  width?: number | null;
  height?: number | null;
  name?: string | null;
  caption?: string | null;
  creator?: string | null;
  creditText?: string | null;
  copyrightNotice?: string | null;
  /** Licence page (Google Images "Licensable" badge uses license + acquireLicensePage). */
  license?: string | null;
  representativeOfPage?: boolean;
}

export function buildImageObject(img: SchemaImageInput): Record<string, unknown> {
  return {
    '@type': 'ImageObject',
    '@id': `${img.url}#image`,
    url: img.url,
    contentUrl: img.url,
    ...(img.width ? { width: img.width } : {}),
    ...(img.height ? { height: img.height } : {}),
    ...(img.name ? { name: img.name } : {}),
    ...(img.caption ? { caption: img.caption } : {}),
    ...(img.creator ? { creator: { '@type': 'Person', name: img.creator } } : {}),
    ...(img.creditText ? { creditText: img.creditText } : {}),
    ...(img.copyrightNotice ? { copyrightNotice: img.copyrightNotice } : {}),
    ...(img.license ? { license: img.license, acquireLicensePage: img.license } : {}),
    ...(img.representativeOfPage ? { representativeOfPage: true } : {})
  };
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

  const defaultFallbackUrl = `${baseUrl}/Yassine_chouraichi_website.webp`;
  const imageUrl = article.featuredImageUrl
    ? (article.featuredImageUrl.startsWith('http') ? article.featuredImageUrl : `${baseUrl}${article.featuredImageUrl}`)
    : defaultFallbackUrl;
  const primaryImageId = `${canonical}#primaryimage`;
  const primaryImageInput = article.images && article.images.length > 0
    ? article.images[0]
    : { url: imageUrl, width: article.featuredImageUrl ? 1600 : 1024, height: article.featuredImageUrl ? 840 : 1024, caption: headline };
  const primaryImageObject = {
    ...buildImageObject(primaryImageInput),
    '@id': primaryImageId,
    representativeOfPage: true
  };

  if (!headline) {
    validationErrors.push('BlogPosting requires a non-empty headline/title.');
  }
  if (!canonical || !canonical.startsWith('http')) {
    validationErrors.push('BlogPosting requires an absolute canonical URL.');
  }

  // 1. Author Person Schema
  const authorPerson = {
    '@type': 'Person',
    name: article.authorName || 'Yassine Chouraichi',
    jobTitle: lang === 'en' ? 'Technical SEO Consultant & Web Architect' : 'Consultant SEO & Architecte Web',
    url: `${baseUrl}/${lang === 'en' ? 'en/' : ''}`,
    image: {
      '@type': 'ImageObject',
      url: `${baseUrl}/own_image_profial.webp`,
      contentUrl: `${baseUrl}/own_image_profial.webp`,
      width: 1024,
      height: 682
    },
    sameAs: [
      'https://www.linkedin.com/in/yassine-chouraichi',
      'https://github.com/ychouraichi'
    ]
  };

  // 2. Publisher Organization Schema (Google Rich Results requires raster logo, never SVG)
  const publisherOrg = {
    '@type': 'Organization',
    name: 'Y.CHOURAICHI',
    url: baseUrl,
    logo: {
      '@type': 'ImageObject',
      url: `${baseUrl}/logo-256.webp`,
      contentUrl: `${baseUrl}/logo-256.webp`,
      width: 256,
      height: 256
    }
  };

  // 3. BreadcrumbList Schema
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

  // 4. WebPage + Main BlogPosting Schema
  const webPageSchema: Record<string, unknown> = {
    '@type': 'WebPage',
    '@id': canonical,
    url: canonical,
    name: headline,
    description,
    inLanguage: lang,
    primaryImageOfPage: { '@id': primaryImageId },
    image: { '@id': primaryImageId },
    thumbnailUrl: primaryImageInput.url
  };

  const blogPostingSchema: Record<string, unknown> = {
    '@type': 'BlogPosting',
    '@id': `${canonical}#blogposting`,
    mainEntityOfPage: {
      '@id': canonical
    },
    headline,
    description,
    image: article.images && article.images.length
      ? article.images.map((im, idx) => (idx === 0 ? primaryImageObject : buildImageObject(im)))
      : primaryImageObject,
    thumbnailUrl: primaryImageInput.url,
    inLanguage: lang,
    datePublished,
    dateModified,
    author: authorPerson,
    publisher: publisherOrg,
    articleSection: article.category?.name || 'SEO',
    ...(article.wordCount ? { wordCount: article.wordCount } : {})
  };

  // 5. Conditional FAQPage Schema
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

  const graphEntities: unknown[] = [webPageSchema, primaryImageObject, blogPostingSchema, breadcrumbSchema];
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

/**
 * Validates an arbitrary JSON-LD object for Schema.org requirements
 */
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
