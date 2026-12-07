import { getTargetLangUrl, parseRoute } from '../src/router/routeParser';

/** Routes that are not public pages: never turned into redirects. */
const SKIP = new Set(['admin-dashboard', '404', 'blog-article']);

/**
 * Runs the real router on every path literal it compares against (`normalized === '…'`),
 * in French, with the /fr prefix and with the /en prefix, and keeps those whose canonical URL differs.
 * Keys and values are normalised with a trailing slash; values may carry a fragment (/pricing/#web):
 * Google ignores fragments, so no parameterised URL (?service=web) is ever created.
 */
export function buildRouteAliases(routerSource: string): Record<string, string> {
  const literals = [...new Set([...routerSource.matchAll(/normalized === '([^']+)'/g)].map((m) => m[1]))].filter((p) => p !== '/' && p.startsWith('/'));
  const g = globalThis as any;
  const previous = g.window;
  const aliases: Record<string, string> = {};
  try {
    for (const literal of literals) {
      for (const prefix of ['', '/fr', '/en']) {
        const pathname = `${prefix}${literal}`;
        g.window = { location: { pathname, search: '' }, history: { replaceState: () => undefined } };
        const info = parseRoute();
        if (SKIP.has(info.route)) continue;
        // The router itself rewrites web-development pricing URLs to the web tab of /pricing/ (replaceState).
        const target =
          info.route === 'pricing' && literal.startsWith('/web-development/')
            ? `${info.lang === 'en' ? '/en' : ''}/pricing/#web`
            : getTargetLangUrl(info.route, info.lang);
        if (!target) continue;
        const key = `${pathname.replace(/\/+$/, '')}/`;
        if (key !== target) aliases[key] = target;
      }
    }
    // Language roots with the /fr prefix.
    aliases['/fr/'] = '/';
  } finally {
    g.window = previous;
  }
  return Object.fromEntries(Object.entries(aliases).sort(([a], [b]) => a.localeCompare(b)));
}
