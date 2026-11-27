import { z } from 'zod';
import {
  CmsArticle,
  TiptapDoc,
  TiptapNode,
  SearchIntent,
  ArticleStatus
} from '../pages/admin/cms/types';
import { slugifyArticleTitle } from './articleUtils';
import { extractNodePlainText } from './tiptapDocumentEngine';

export type TemplateBlockType =
  | 'heading'
  | 'paragraph'
  | 'bulletList'
  | 'orderedList'
  | 'blockquote'
  | 'table'
  | 'imageFigure'
  | 'ctaBlock'
  | 'faqAccordionBlock'
  | 'callout'
  | 'keyTakeaways'
  | 'codeBlock'
  | 'divider';

export type TemplateBlock =
  | { type: 'heading'; level: 2 | 3 | 4; text: string; id?: string }
  | {
      type: 'paragraph';
      text: string;
      marks?: Array<{ type: 'bold' | 'italic' | 'code' | 'link'; href?: string }>;
    }
  | { type: 'bulletList'; items: string[] }
  | { type: 'orderedList'; items: string[] }
  | { type: 'blockquote'; text: string; cite?: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | {
      type: 'imageFigure';
      src: string;
      alt: string;
      caption?: string;
      webpUrl?: string;
      avifUrl?: string;
      mediaId?: string;
    }
  | {
      type: 'ctaBlock';
      ctaType: string;
      title: string;
      description: string;
      buttonText: string;
      destinationUrl: string;
      visualStyle?: string;
    }
  | {
      type: 'faqAccordionBlock';
      items: Array<{ question: string; answer: string }>;
    }
  | { type: 'callout'; tone: 'info' | 'tip' | 'warning'; title?: string; text: string }
  | { type: 'keyTakeaways'; title?: string; items: string[] }
  | { type: 'codeBlock'; language?: string; code: string }
  | { type: 'divider' };

export interface MasterArticleTemplateJson {
  $schema: string;
  templateVersion: string;
  exportedAt: string;
  instructions: string;
  meta: {
    language: 'fr' | 'en';
    title: string;
    slug: string;
    excerpt: string;
    categorySlug?: string;
    searchIntent: SearchIntent;
    status: ArticleStatus;
  };
  seo: {
    seoTitle: string;
    metaDescription: string;
    canonicalUrl?: string;
    robotsDirective: string;
  };
  keywords: {
    primary: {
      keywordText: string;
      country: string;
      searchVolume?: number;
      targetDensityPercent?: number;
    };
    secondary: Array<{
      keywordText: string;
      country: string;
      searchVolume?: number;
    }>;
    semanticLsi: string[];
  };
  content: {
    chapo: string;
    sections: TemplateBlock[];
  };
  schemaOrg: {
    type: 'BlogPosting';
    headline: string;
    description: string;
    faq?: Array<{ question: string; answer: string }>;
  };
}

export const MasterArticleTemplateSchema = z.object({
  $schema: z.string().optional().default('https://www.yassinechouraichi.com/schemas/cms-article-template.v1.json'),
  templateVersion: z.string().optional().default('1.0'),
  exportedAt: z.string().optional(),
  instructions: z.string().optional(),
  meta: z.object({
    language: z.enum(['fr', 'en']),
    title: z.string().min(1, 'Le titre principal H1 est obligatoire'),
    slug: z.string().min(1, 'Le slug URL est obligatoire'),
    excerpt: z.string().optional().default(''),
    categorySlug: z.string().optional(),
    searchIntent: z.enum(['INFORMATIONAL', 'COMMERCIAL', 'TRANSACTIONAL', 'NAVIGATIONAL']).default('INFORMATIONAL'),
    status: z.enum([
      'IDEA',
      'DRAFT',
      'AI_REVIEW',
      'EDITORIAL_REVIEW',
      'APPROVED',
      'SCHEDULED',
      'PUBLISHED',
      'ARCHIVED'
    ]).default('DRAFT')
  }),
  seo: z.object({
    seoTitle: z.string().optional().default(''),
    metaDescription: z.string().optional().default(''),
    canonicalUrl: z.string().optional(),
    robotsDirective: z.string().optional().default('index, follow')
  }),
  keywords: z.object({
    primary: z.object({
      keywordText: z.string().min(1, 'Le mot-clé principal est obligatoire'),
      country: z.string().optional().default('MA'),
      searchVolume: z.number().optional().default(0),
      targetDensityPercent: z.number().optional().default(1.5)
    }),
    secondary: z.array(
      z.object({
        keywordText: z.string(),
        country: z.string().optional().default('MA'),
        searchVolume: z.number().optional().default(0)
      })
    ).optional().default([]),
    semanticLsi: z.array(z.string()).optional().default([])
  }),
  content: z.object({
    chapo: z.string().optional().default(''),
    sections: z.array(
      z.discriminatedUnion('type', [
        z.object({
          type: z.literal('heading'),
          level: z.union([z.literal(2), z.literal(3), z.literal(4)]).default(2),
          text: z.string().min(1, 'Le texte du titre ne peut être vide'),
          id: z.string().optional()
        }),
        z.object({
          type: z.literal('paragraph'),
          text: z.string(),
          marks: z.array(
            z.object({
              type: z.enum(['bold', 'italic', 'code', 'link']),
              href: z.string().optional()
            })
          ).optional()
        }),
        z.object({
          type: z.literal('bulletList'),
          items: z.array(z.string())
        }),
        z.object({
          type: z.literal('orderedList'),
          items: z.array(z.string())
        }),
        z.object({
          type: z.literal('blockquote'),
          text: z.string(),
          cite: z.string().optional()
        }),
        z.object({
          type: z.literal('table'),
          headers: z.array(z.string()),
          rows: z.array(z.array(z.string()))
        }),
        z.object({
          type: z.literal('imageFigure'),
          src: z.string(),
          alt: z.string(),
          caption: z.string().optional(),
          webpUrl: z.string().optional(),
          avifUrl: z.string().optional(),
          mediaId: z.string().optional()
        }),
        z.object({
          type: z.literal('ctaBlock'),
          ctaType: z.string().default('AUDIT'),
          title: z.string(),
          description: z.string(),
          buttonText: z.string(),
          destinationUrl: z.string(),
          visualStyle: z.string().optional().default('MINT_HIGHLIGHT')
        }),
        z.object({
          type: z.literal('faqAccordionBlock'),
          items: z.array(
            z.object({
              question: z.string(),
              answer: z.string()
            })
          )
        }),
        z.object({
          type: z.literal('callout'),
          tone: z.enum(['info', 'tip', 'warning']).default('info'),
          title: z.string().optional(),
          text: z.string()
        }),
        z.object({
          type: z.literal('keyTakeaways'),
          title: z.string().optional(),
          items: z.array(z.string())
        }),
        z.object({
          type: z.literal('codeBlock'),
          language: z.string().optional(),
          code: z.string()
        }),
        z.object({
          type: z.literal('divider')
        })
      ])
    ).min(1, 'L\'article doit comporter au moins une section ou un paragraphe')
  }),
  schemaOrg: z.object({
    type: z.literal('BlogPosting').default('BlogPosting'),
    headline: z.string(),
    description: z.string(),
    faq: z.array(
      z.object({
        question: z.string(),
        answer: z.string()
      })
    ).optional()
  }).optional().default({
    type: 'BlogPosting',
    headline: '',
    description: ''
  })
});

/**
 * Generates an exhaustive blank master template adhering to SEO best practices.
 */
export function generateBlankMasterTemplate(lang: 'fr' | 'en' = 'fr'): MasterArticleTemplateJson {
  const isFr = lang === 'fr';

  return {
    $schema: 'https://www.yassinechouraichi.com/schemas/cms-article-template.v1.json',
    templateVersion: '1.0',
    exportedAt: new Date().toISOString(),
    instructions: isFr
      ? 'MODÈLE D\'ARTICLE MAÎTRE SEO & TECHNIQUE : Remplissez ce fichier JSON avec vos données éditoriales et SEO avant de l\'importer dans le CMS Yassine CHOURAICHI. Tous les blocs (H2, H3, paragraphes, listes, tableaux, FAQs, CTAs) seront automatiquement traduits en structure Tiptap et vérifiés par l\'audit SEO.'
      : 'MASTER SEO & TECHNICAL ARTICLE TEMPLATE: Fill this JSON document with your editorial and SEO data before uploading into Yassine CHOURAICHI CMS. All blocks (H2, H3, paragraphs, lists, tables, FAQs, CTAs) will be normalized into Tiptap and verified by SEO audits.',
    meta: {
      language: lang,
      title: isFr
        ? 'Guide Complet : Stratégie SEO & Ingénierie Web Haute Performance'
        : 'Complete Guide: High-Performance SEO & Web Engineering Strategy',
      slug: isFr
        ? 'guide-complet-strategie-seo-ingenierie-web'
        : 'complete-guide-high-performance-seo-web-engineering',
      excerpt: isFr
        ? 'Découvrez comment combiner architecture logicielle moderne, optimisation Core Web Vitals et silos sémantiques pour dominer les résultats de recherche Google.'
        : 'Discover how modern software architecture, Core Web Vitals optimization, and semantic silos combine to dominate organic search rankings.',
      categorySlug: 'seo-technique',
      searchIntent: 'INFORMATIONAL',
      status: 'DRAFT'
    },
    seo: {
      seoTitle: isFr
        ? 'Guide SEO Technique & Ingénierie Web | Yassine CHOURAICHI'
        : 'Technical SEO & Web Engineering Guide | Yassine CHOURAICHI',
      metaDescription: isFr
        ? 'Audit approfondi et méthode pas-à-pas pour accélérer votre site web et sécuriser des positions durables sur vos mots-clés stratégiques.'
        : 'Step-by-step methodology to accelerate your web platform and secure sustainable top rankings for strategic queries.',
      canonicalUrl: '',
      robotsDirective: 'index, follow'
    },
    keywords: {
      primary: {
        keywordText: isFr ? 'guide seo technique' : 'technical seo guide',
        country: isFr ? 'MA' : 'US',
        searchVolume: 1200,
        targetDensityPercent: 1.5
      },
      secondary: [
        {
          keywordText: isFr ? 'audit core web vitals' : 'core web vitals audit',
          country: isFr ? 'MA' : 'US',
          searchVolume: 480
        },
        {
          keywordText: isFr ? 'architecture web seo' : 'seo web architecture',
          country: isFr ? 'MA' : 'US',
          searchVolume: 320
        }
      ],
      semanticLsi: isFr
        ? ['crawl budget', 'balisage schema.org', 'temps de chargement lcp', 'maillage interne en silo']
        : ['crawl budget', 'schema.org markup', 'lcp load time', 'topic clusters internal linking']
    },
    content: {
      chapo: isFr
        ? 'Le SEO moderne ne se limite plus aux simples mots-clés. Il exige une synergie parfaite entre performance technique irréprochable et profondeur sémantique structurée.'
        : 'Modern organic search is no longer about isolated keywords. It demands seamless alignment between flawless technical speed and structured semantic depth.',
      sections: [
        {
          type: 'heading',
          level: 2,
          text: isFr ? '1. Les Fondations Techniques du Référencement' : '1. Core Technical SEO Foundations',
          id: 'section-fondations'
        },
        {
          type: 'paragraph',
          text: isFr
            ? 'Pour maximiser le crawl budget et l\'indexation, chaque page doit répondre sous la barre des 200ms avec un code HTML sémantique ultra-propre.'
            : 'To maximize crawl efficiency and indexation speed, each page must deliver responses under 200ms with clean semantic HTML.',
          marks: [
            { type: 'bold' }
          ]
        },
        {
          type: 'bulletList',
          items: isFr
            ? [
                'Élimination des chaînes de redirection 301/302',
                'Minification des assets JavaScript et CSS',
                'Optimisation des images aux formats modernes WebP et AVIF',
                'Mise en place d\'une hiérarchie HN stricte sans saut de niveau'
              ]
            : [
                'Elimination of multi-hop 301/302 redirect chains',
                'Aggressive minification of JavaScript and CSS assets',
                'Modern next-gen image compression with WebP & AVIF',
                'Strict HN hierarchy validation without skipped levels'
              ]
        },
        {
          type: 'heading',
          level: 2,
          text: isFr ? '2. Comparatif des Métriques de Performance' : '2. Key Performance Metrics Comparison',
          id: 'section-comparatif'
        },
        {
          type: 'table',
          headers: isFr ? ['Métrique', 'Seuil Recommandé', 'Impact SEO'] : ['Metric', 'Target Threshold', 'SEO Impact'],
          rows: [
            ['LCP (Largest Contentful Paint)', '< 2.5s', isFr ? 'Critique (Signal UX Google)' : 'Critical (Google Ranking Signal)'],
            ['INP (Interaction to Next Paint)', '< 200ms', isFr ? 'Élevé (Fluidité Mobile)' : 'High (Mobile Fluidity)'],
            ['CLS (Cumulative Layout Shift)', '< 0.1', isFr ? 'Moyen (Stabilité Visuelle)' : 'Moderate (Visual Stability)']
          ]
        },
        {
          type: 'blockquote',
          text: isFr
            ? 'Une seconde de délai dans le chargement d\'une page e-commerce peut réduire le taux de conversion jusqu\'à 20%.'
            : 'A one-second delay in mobile page load time can reduce overall conversion rates by up to 20%.'
        },
        {
          type: 'ctaBlock',
          ctaType: 'AUDIT',
          title: isFr ? 'Besoin d\'un Audit SEO Technique Complet ?' : 'Ready for a Full Technical SEO Audit?',
          description: isFr
            ? 'Identifiez les freins invisibles qui bloquent la croissance organique de votre entreprise.'
            : 'Uncover the hidden architectural bottlenecks stalling your organic growth.',
          buttonText: isFr ? 'Demander mon Audit Gratuit' : 'Request My Free Audit',
          destinationUrl: '/book-a-call/',
          visualStyle: 'MINT_HIGHLIGHT'
        },
        {
          type: 'heading',
          level: 2,
          text: isFr ? '3. Questions Fréquemment Posées' : '3. Frequently Asked Questions',
          id: 'section-faq'
        },
        {
          type: 'faqAccordionBlock',
          items: [
            {
              question: isFr
                ? 'Combien de temps faut-il pour voir les résultats d\'une refonte SEO ?'
                : 'How long does it take to measure results from a technical overhaul?',
              answer: isFr
                ? 'Les premiers gains d\'indexation et d\'exploration se constatent entre 2 et 4 semaines après déploiement des correctifs techniques.'
                : 'Initial crawl improvements and ranking momentum typically materialize within 2 to 4 weeks post-deployment.'
            },
            {
              question: isFr
                ? 'Comment éviter les conflits de cannibalisation de mots-clés ?'
                : 'How can keyword cannibalization conflicts be prevented?',
              answer: isFr
                ? 'Chaque mot-clé principal doit être assigné de manière unique à une seule URL canonique dans le CMS.'
                : 'Every primary target keyword must be mapped exclusively to one canonical URL within the CMS.'
            }
          ]
        }
      ]
    },
    schemaOrg: {
      type: 'BlogPosting',
      headline: isFr
        ? 'Guide Complet : Stratégie SEO & Ingénierie Web Haute Performance'
        : 'Complete Guide: High-Performance SEO & Web Engineering Strategy',
      description: isFr
        ? 'Audit approfondi et méthode pas-à-pas pour accélérer votre site web et sécuriser des positions durables.'
        : 'Step-by-step methodology to accelerate your web platform and secure sustainable top rankings.',
      faq: [
        {
          question: isFr
            ? 'Combien de temps faut-il pour voir les résultats d\'une refonte SEO ?'
            : 'How long does it take to measure results from a technical overhaul?',
          answer: isFr
            ? 'Les premiers gains d\'indexation et d\'exploration se constatent entre 2 et 4 semaines après déploiement.'
            : 'Initial crawl improvements and ranking momentum typically materialize within 2 to 4 weeks post-deployment.'
        }
      ]
    }
  };
}

/**
 * Converts a Tiptap document into simplified template blocks.
 */
export function convertTiptapDocToTemplateBlocks(doc: TiptapDoc): TemplateBlock[] {
  const content = Array.isArray(doc?.content) ? doc.content : [];
  const blocks: TemplateBlock[] = [];

  for (const node of content) {
    switch (node.type) {
      case 'heading': {
        const rawLevel = Number(node.attrs?.level || 2);
        const level = (rawLevel === 2 || rawLevel === 3 || rawLevel === 4) ? rawLevel : 2;
        const text = extractNodePlainText(node);
        const id = node.attrs?.id ? String(node.attrs.id) : slugifyArticleTitle(text);
        blocks.push({
          type: 'heading',
          level,
          text,
          id
        });
        break;
      }
      case 'paragraph': {
        const text = extractNodePlainText(node);
        blocks.push({
          type: 'paragraph',
          text
        });
        break;
      }
      case 'bulletList':
      case 'orderedList': {
        const isBullet = node.type === 'bulletList';
        const items = Array.isArray(node.content)
          ? node.content.map((li) => extractNodePlainText(li)).filter(Boolean)
          : [];
        blocks.push({
          type: isBullet ? 'bulletList' : 'orderedList',
          items
        });
        break;
      }
      case 'blockquote': {
        const text = extractNodePlainText(node);
        blocks.push({
          type: 'blockquote',
          text
        });
        break;
      }
      case 'table': {
        const headers = Array.isArray(node.attrs?.headers) ? (node.attrs!.headers as string[]) : [];
        const rows = Array.isArray(node.attrs?.rows) ? (node.attrs!.rows as string[][]) : [];
        blocks.push({
          type: 'table',
          headers,
          rows
        });
        break;
      }
      case 'imageFigure': {
        const attrs = node.attrs || {};
        blocks.push({
          type: 'imageFigure',
          src: String(attrs.src || ''),
          alt: String(attrs.alt || ''),
          caption: attrs.caption ? String(attrs.caption) : undefined,
          webpUrl: attrs.webpUrl ? String(attrs.webpUrl) : undefined,
          avifUrl: attrs.avifUrl ? String(attrs.avifUrl) : undefined,
          mediaId: attrs.mediaId ? String(attrs.mediaId) : undefined
        });
        break;
      }
      case 'ctaBlock': {
        const attrs = node.attrs || {};
        blocks.push({
          type: 'ctaBlock',
          ctaType: String(attrs.ctaType || 'AUDIT'),
          title: String(attrs.title || ''),
          description: String(attrs.description || ''),
          buttonText: String(attrs.buttonText || 'En savoir plus'),
          destinationUrl: String(attrs.destinationUrl || '/book-a-call/'),
          visualStyle: attrs.visualStyle ? String(attrs.visualStyle) : 'MINT_HIGHLIGHT'
        });
        break;
      }
      case 'faqAccordionBlock': {
        const items = Array.isArray(node.attrs?.items)
          ? (node.attrs!.items as Array<{ question: string; answer: string }>)
          : [];
        blocks.push({
          type: 'faqAccordionBlock',
          items
        });
        break;
      }
      case 'callout': {
        const tone = node.attrs?.tone === 'tip' || node.attrs?.tone === 'warning' ? node.attrs.tone : 'info';
        blocks.push({
          type: 'callout',
          tone: tone as 'info' | 'tip' | 'warning',
          title: node.attrs?.title ? String(node.attrs.title) : undefined,
          text: extractNodePlainText(node)
        });
        break;
      }
      case 'keyTakeaways': {
        blocks.push({
          type: 'keyTakeaways',
          title: node.attrs?.title ? String(node.attrs.title) : undefined,
          items: Array.isArray(node.content) ? node.content.map((li) => extractNodePlainText(li)).filter(Boolean) : []
        });
        break;
      }
      case 'codeBlock': {
        blocks.push({
          type: 'codeBlock',
          language: node.attrs?.language ? String(node.attrs.language) : undefined,
          code: extractNodePlainText(node)
        });
        break;
      }
      case 'horizontalRule': {
        blocks.push({ type: 'divider' });
        break;
      }
      default:
        break;
    }
  }

  return blocks;
}

/**
 * Converts template blocks into a valid, normalized Tiptap document.
 */
export function convertTemplateBlocksToTiptapDoc(blocks: TemplateBlock[]): TiptapDoc {
  const content: TiptapNode[] = [];

  for (const block of blocks) {
    switch (block.type) {
      case 'heading': {
        content.push({
          type: 'heading',
          attrs: {
            level: block.level,
            id: block.id || slugifyArticleTitle(block.text)
          },
          content: [{ type: 'text', text: block.text }]
        });
        break;
      }
      case 'paragraph': {
        content.push({
          type: 'paragraph',
          content: block.text ? [{ type: 'text', text: block.text }] : []
        });
        break;
      }
      case 'bulletList':
      case 'orderedList': {
        const isBullet = block.type === 'bulletList';
        const listItems: TiptapNode[] = block.items.map((itemText) => ({
          type: 'listItem',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: itemText }]
            }
          ]
        }));
        content.push({
          type: isBullet ? 'bulletList' : 'orderedList',
          content: listItems
        });
        break;
      }
      case 'blockquote': {
        content.push({
          type: 'blockquote',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: block.text }]
            }
          ]
        });
        break;
      }
      case 'table': {
        content.push({
          type: 'table',
          attrs: {
            headers: block.headers,
            rows: block.rows
          }
        });
        break;
      }
      case 'imageFigure': {
        content.push({
          type: 'imageFigure',
          attrs: {
            src: block.src,
            alt: block.alt,
            caption: block.caption,
            webpUrl: block.webpUrl,
            avifUrl: block.avifUrl,
            mediaId: block.mediaId
          }
        });
        break;
      }
      case 'ctaBlock': {
        content.push({
          type: 'ctaBlock',
          attrs: {
            ctaType: block.ctaType,
            title: block.title,
            description: block.description,
            buttonText: block.buttonText,
            destinationUrl: block.destinationUrl,
            visualStyle: block.visualStyle || 'MINT_HIGHLIGHT'
          }
        });
        break;
      }
      case 'faqAccordionBlock': {
        content.push({
          type: 'faqAccordionBlock',
          attrs: {
            items: block.items
          }
        });
        break;
      }
      case 'callout': {
        content.push({
          type: 'callout',
          attrs: { tone: block.tone || 'info', title: block.title || '' },
          content: [{ type: 'text', text: block.text }]
        });
        break;
      }
      case 'keyTakeaways': {
        content.push({
          type: 'keyTakeaways',
          attrs: { title: block.title || '' },
          content: block.items.map((itemText) => ({
            type: 'listItem',
            content: [{ type: 'paragraph', content: [{ type: 'text', text: itemText }] }]
          }))
        });
        break;
      }
      case 'codeBlock': {
        content.push({
          type: 'codeBlock',
          attrs: { language: block.language || '' },
          content: [{ type: 'text', text: block.code }]
        });
        break;
      }
      case 'divider': {
        content.push({ type: 'horizontalRule' });
        break;
      }
      default:
        break;
    }
  }

  if (content.length === 0) {
    content.push({
      type: 'paragraph',
      content: [{ type: 'text', text: '' }]
    });
  }

  return {
    type: 'doc',
    content
  };
}

/**
 * Exports an existing CmsArticle and its TiptapDoc into the Master Article JSON format.
 */
export function exportArticleToMasterTemplate(
  article: CmsArticle,
  doc: TiptapDoc
): MasterArticleTemplateJson {
  const sections = convertTiptapDocToTemplateBlocks(doc);

  // Extract keywords
  const primaryKw = article.keywords?.find((k) => k.targetType === 'PRIMARY')?.keyword;
  const secondaryKws = article.keywords
    ?.filter((k) => k.targetType === 'SECONDARY')
    .map((k) => ({
      keywordText: k.keyword.keywordText,
      country: k.keyword.country || 'MA',
      searchVolume: k.keyword.searchVolume || 0
    })) || [];

  // Extract FAQs from sections for schemaOrg
  const faqBlock = sections.find((s) => s.type === 'faqAccordionBlock') as
    | { type: 'faqAccordionBlock'; items: Array<{ question: string; answer: string }> }
    | undefined;

  return {
    $schema: 'https://www.yassinechouraichi.com/schemas/cms-article-template.v1.json',
    templateVersion: '1.0',
    exportedAt: new Date().toISOString(),
    instructions:
      article.language === 'fr'
        ? `Article exporté depuis le CMS Yassine CHOURAICHI (${article.title}). Utilisez ce template pour l'enrichissement sémantique ou la génération IA externe.`
        : `Exported article from Yassine CHOURAICHI CMS (${article.title}). Use this template for external AI enrichment or copywriting.`,
    meta: {
      language: article.language,
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt || '',
      categorySlug: article.category?.slug,
      searchIntent: article.searchIntent || 'INFORMATIONAL',
      status: article.status || 'DRAFT'
    },
    seo: {
      seoTitle: article.seoTitle || article.title,
      metaDescription: article.metaDescription || article.excerpt || '',
      canonicalUrl: article.canonicalUrl || undefined,
      robotsDirective: article.robotsDirective || 'index, follow'
    },
    keywords: {
      primary: {
        keywordText: primaryKw?.keywordText || '',
        country: primaryKw?.country || 'MA',
        searchVolume: primaryKw?.searchVolume || 0,
        targetDensityPercent: 1.5
      },
      secondary: secondaryKws,
      semanticLsi: []
    },
    content: {
      chapo: article.excerpt || '',
      sections
    },
    schemaOrg: {
      type: 'BlogPosting',
      headline: article.seoTitle || article.title,
      description: article.metaDescription || article.excerpt || '',
      faq: faqBlock?.items
    }
  };
}

/**
 * Validates any JSON input against the MasterArticleTemplateSchema.
 */
export function validateMasterTemplate(
  data: unknown
): { success: true; data: MasterArticleTemplateJson } | { success: false; errors: string[] } {
  const result = MasterArticleTemplateSchema.safeParse(data);
  if (result.success) {
    return {
      success: true,
      data: result.data as MasterArticleTemplateJson
    };
  }

  const issues = (result.error as any).issues || (result.error as any).errors || [];
  const errors = issues.map((err: any) => {
    const path = Array.isArray(err.path) ? err.path.join('.') : '';
    return `${path ? `[${path}] ` : ''}${err.message}`;
  });

  return {
    success: false,
    errors: errors.length > 0 ? errors : [result.error.message || 'Données JSON invalides']
  };
}

/**
 * Triggers a client-side file download of JSON content.
 */
export function downloadJsonFile(data: unknown, filename: string): void {
  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
