import { describe, it, expect } from 'vitest';
import { parseMarkdownToHtml } from '../../src/utils/markdownParser';

describe('markdownParser Unit Tests', () => {
  it('converts H1 to H4 headings into semantic HTML with slugified IDs', () => {
    const md = `## 1. Comprendre le SEO technique
### 1.1 Crawlabilité et Indexabilité`;
    const html = parseMarkdownToHtml(md);
    expect(html).toContain('<h2 id="1-comprendre-le-seo-technique">1. Comprendre le SEO technique</h2>');
    expect(html).toContain('<h3 id="1-1-crawlabilite-et-indexabilite">1.1 Crawlabilité et Indexabilité</h3>');
  });

  it('converts markdown tables into <table>, <thead> and <tbody>', () => {
    const md = `| Métrique | Seuil Recommandé | Impact SEO |
|---|---|---|
| LCP | <= 2.5s | Fort |
| INP | <= 200ms | Critique |`;
    const html = parseMarkdownToHtml(md);
    expect(html).toContain('<table><thead><tr><th>Métrique</th><th>Seuil Recommandé</th><th>Impact SEO</th></tr></thead>');
    expect(html).toContain('<tbody><tr><td>LCP</td><td><= 2.5s</td><td>Fort</td></tr>');
    expect(html).toContain('<tr><td>INP</td><td><= 200ms</td><td>Critique</td></tr></tbody></table>');
  });

  it('converts lists and blockquotes correctly', () => {
    const md = `> Le SEO technique est la fondation du ranking.

* Premier point
* Deuxième point`;
    const html = parseMarkdownToHtml(md);
    expect(html).toContain('<blockquote><p>Le SEO technique est la fondation du ranking.</p></blockquote>');
    expect(html).toContain('<ul>\n<li>Premier point</li>\n<li>Deuxième point</li>\n</ul>');
  });

  it('formats bold, italic, inline code, and links', () => {
    const md = 'Voici un texte avec du **gras**, de l\'*italique*, du `code inline` et un [lien](/pricing/).';
    const html = parseMarkdownToHtml(md);
    expect(html).toContain('<p>Voici un texte avec du <strong>gras</strong>, de l\'<em>italique</em>, du <code>code inline</code> et un <a href="/pricing/">lien</a>.</p>');
  });

  it('formats images into <figure> with <img> and <figcaption>', () => {
    const md = '![Architecture Crawler SEO](https://www.yassinechouraichi.com/images/crawler.webp)';
    const html = parseMarkdownToHtml(md);
    expect(html).toContain('<figure><img src="https://www.yassinechouraichi.com/images/crawler.webp" alt="Architecture Crawler SEO" loading="lazy" /><figcaption>Architecture Crawler SEO</figcaption></figure>');
  });
});
