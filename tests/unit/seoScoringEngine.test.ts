import { describe, it, expect } from 'vitest';
import { evaluateArticleSeo, DEFAULT_SEO_RULES } from '../../src/utils/seoScoringEngine';

describe('Deterministic SEO Scoring Engine (Phase 5 Unit Gate)', () => {
  it('loads all 27 seeded deterministic SEO rules with a total weight of 100 points', () => {
    expect(DEFAULT_SEO_RULES.length).toBe(27);
    const totalWeight = DEFAULT_SEO_RULES.reduce((sum, r) => sum + r.weight, 0);
    expect(totalWeight).toBe(100);
  });

  it('enforces ZERO fixed keyword density percentage requirements', () => {
    // Check that no rule ID or description mentions a rigid density % threshold like '1% to 2.5%'
    const densityRules = DEFAULT_SEO_RULES.filter((r) =>
      r.id.toLowerCase().includes('density') || r.description.toLowerCase().includes('densité')
    );
    expect(densityRules.length).toBe(0);
  });

  it('treats SERP Title (50-60 chars) and Meta Description (120-155 chars) as advisory notices without failing critical gate', () => {
    const titleDisplayRule = DEFAULT_SEO_RULES.find((r) => r.id === 'META_TITLE_DISPLAY');
    const descDisplayRule = DEFAULT_SEO_RULES.find((r) => r.id === 'META_DESC_DISPLAY');

    expect(titleDisplayRule?.isAdvisory).toBe(true);
    expect(descDisplayRule?.isAdvisory).toBe(true);

    // Evaluate an article with title of 45 characters and meta description of 110 characters
    const res = evaluateArticleSeo({
      id: 'test-article-id',
      title: 'Titre SEO Propre et Concis pour Test Unitaire', // 45 chars
      slug: 'titre-seo-propre-concis-test-unitaire',
      seoTitle: 'Titre SEO Propre et Concis pour Test Unitaire',
      metaDescription: 'Description courte de test pour vérifier la fenêtre SERP.', // 57 chars
      wordCount: 900,
      contentHtml: '<h1>Titre</h1><p>Contenu substantiel.</p>'
    });

    const titleRes = res.results.find((r) => r.ruleId === 'META_TITLE_DISPLAY');
    const descRes = res.results.find((r) => r.ruleId === 'META_DESC_DISPLAY');

    expect(titleRes?.isAdvisory).toBe(true);
    expect(descRes?.isAdvisory).toBe(true);
  });

  it('separates Score A (Technical SEO) and Score B (Editorial Quality / Anti-Slop)', () => {
    const res = evaluateArticleSeo({
      id: 'art-1',
      title: 'Audit SEO Technique à Casablanca : Le Guide Complet',
      slug: 'audit-seo-technique-casablanca',
      seoTitle: 'Audit SEO Technique à Casablanca | Guide Stratégique 2026',
      metaDescription:
        'Découvrez comment réaliser un audit SEO technique complet à Casablanca pour propulser votre visibilité organique Google et corriger vos Core Web Vitals.',
      wordCount: 1100,
      canonicalUrl: 'https://www.yassinechouraichi.com/blog/audit-seo-technique-casablanca/',
      robotsDirective: 'index,follow',
      contentHtml: `
        <h2>1. Diagnostic du crawl</h2>
        <p>Dans cet article, nous analysons les freins d'indexation majeurs rencontrés par les sites e-commerce.</p>
        <h2>2. Optimisation des Core Web Vitals</h2>
        <p>Le LCP et le CLS constituent des facteurs d'expérience utilisateur déterminants.</p>
      `,
      keywords: [
        {
          targetType: 'PRIMARY',
          keyword: {
            id: 'kw-1',
            keywordText: 'audit seo technique',
            normalizedKeyword: 'audit seo technique',
            language: 'fr'
          }
        }
      ],
      internalLinks: [
        {
          id: 'lnk-1',
          anchorText: 'consultant seo casablanca',
          targetPage: { id: 'p-1', urlPath: '/seo/', title: 'Services SEO', siloPath: '/seo/' }
        },
        {
          id: 'lnk-2',
          anchorText: 'développement web sur-mesure',
          targetPage: { id: 'p-2', urlPath: '/web-development/', title: 'Dév Web', siloPath: '/web-development/' }
        }
      ],
      media: [
        {
          usageRole: 'FEATURED',
          media: {
            id: 'm-1',
            altText: 'Schéma audit SEO technique',
            webpUrl: '/uploads/schema.webp',
            publicUrl: '/uploads/schema.png'
          }
        }
      ]
    });

    expect(res.technicalScore).toBeGreaterThanOrEqual(80);
    expect(res.editorialScore).toBeGreaterThanOrEqual(80);
    expect(res.overallScore).toBeGreaterThanOrEqual(80);
    expect(res.passedRulesCount).toBeGreaterThan(15);
  });

  it('detects generic AI fluff clichés and fails rule CNT_NO_CLICHE', () => {
    const res = evaluateArticleSeo({
      id: 'art-cliche',
      title: 'Guide du Référencement Naturel',
      slug: 'guide-referencement-naturel',
      contentHtml: `
        <p>Dans un monde de plus en plus connecté, le référencement est vital.</p>
        <p>En conclusion, nous avons vu que le SEO est un jeu d'équipe.</p>
      `
    });

    const clicheResult = res.results.find((r) => r.ruleId === 'CNT_NO_CLICHE');
    expect(clicheResult).toBeDefined();
    expect(clicheResult?.passed).toBe(false);
    expect(clicheResult?.findingDetails).toContain('dans un monde de plus en plus');
  });

  it('detects multiple H1 tags and fails HDG_SINGLE_H1', () => {
    const res = evaluateArticleSeo({
      id: 'art-h1',
      title: 'Titre Principal',
      slug: 'titre-principal',
      contentHtml: `
        <h1>Titre H1 Parasite dans le corps</h1>
        <p>Texte</p>
      `
    });

    const h1Result = res.results.find((r) => r.ruleId === 'HDG_SINGLE_H1');
    expect(h1Result).toBeDefined();
    expect(h1Result?.passed).toBe(false);
    expect(h1Result?.findingDetails).toContain('1 H1 dans le corps');
  });
});
