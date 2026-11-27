/**
 * Generates backend/src/data/routeAliases.json: every alias URL the SPA router accepts
 * (src/router/routeParser.ts) mapped to its canonical URL, so the server answers a real 301
 * instead of a 200 duplicate or a 404.
 *
 *   npx tsx scripts/generateRouteAliases.ts
 *
 * tests/unit/routeAliases.test.ts fails when the committed file no longer matches the router.
 */
import fs from 'node:fs';
import path from 'node:path';
import { buildRouteAliases } from './routeAliasBuilder';

const out = path.resolve('backend/src/data/routeAliases.json');
const aliases = buildRouteAliases(fs.readFileSync(path.resolve('src/router/routeParser.ts'), 'utf8'));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(aliases, null, 2) + '\n');
console.log(`${Object.keys(aliases).length} alias redirects written to ${out}`);
