import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { buildRouteAliases } from '../../scripts/routeAliasBuilder';

const committed = JSON.parse(fs.readFileSync(path.resolve('backend/src/data/routeAliases.json'), 'utf8')) as Record<string, string>;

describe('Router alias 301s', () => {
  it('backend/src/data/routeAliases.json matches the SPA router (run: npx tsx scripts/generateRouteAliases.ts)', () => {
    const fresh = buildRouteAliases(fs.readFileSync(path.resolve('src/router/routeParser.ts'), 'utf8'));
    expect(fresh).toEqual(committed);
  });

  it('never chains, loops or points at a non-canonical URL', () => {
    for (const [from, to] of Object.entries(committed)) {
      const targetPath = to.split('?')[0];
      expect(committed[targetPath], `${from} -> ${to} chains`).toBeUndefined();
      expect(targetPath).not.toBe(from);
      expect(targetPath.endsWith('/'), `${to} has no trailing slash`).toBe(true);
    }
  });

  it('covers the aliases the router accepts, in both languages', () => {
    expect(committed['/seo/mots-cles/']).toBe('/seo/recherche-mots-cles-contenu/');
    expect(committed['/en/seo/audit-seo/']).toBe('/en/seo/seo-audit/');
    expect(committed['/reserver/']).toBe('/book-a-call/');
    expect(committed['/web-development/pricing/']).toBe('/pricing/?service=web');
    expect(committed['/seo/audit-seo/']).toBeUndefined();
  });
});
