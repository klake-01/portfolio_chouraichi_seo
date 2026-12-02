// Summarize reports/audit-raw/p5-p6-browser/<project>/*.json into plain issue lists (no scoring).
// Usage: node scripts/audit/summarize-browser.mjs [dir] > reports/audit-raw/p5-p6-summary.txt
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] || 'reports/audit-raw/p5-p6-browser';
const recs = [];
for (const proj of readdirSync(root)) {
  const d = join(root, proj);
  if (!statSync(d).isDirectory() || proj === 'test-output') continue;
  for (const f of readdirSync(d)) if (f.endsWith('.json')) recs.push(JSON.parse(readFileSync(join(d, f), 'utf8')));
}
const out = [];
const p = (s = '') => out.push(s);
p(`Records: ${recs.length} (routes x projects)`);

// 1. axe violations grouped by rule
const axe = new Map();
for (const r of recs) for (const s of r.axe || []) for (const v of s.violations) {
  const k = v.id;
  const g = axe.get(k) || { impact: v.impact, help: v.help, url: v.helpUrl, nodes: 0, routes: new Set(), states: new Set(), samples: [] };
  g.nodes += v.count; g.routes.add(`${r.route} [${r.project}]`); g.states.add(s.state);
  if (g.samples.length < 4) g.samples.push(...v.targets.slice(0, 2).map((t) => `${r.route} :: ${t.target}`));
  axe.set(k, g);
}
const order = { critical: 0, serious: 1, moderate: 2, minor: 3 };
p('\n=== AXE VIOLATIONS (by rule) ===');
for (const [k, g] of [...axe].sort((a, b) => (order[a[1].impact] ?? 9) - (order[b[1].impact] ?? 9) || b[1].nodes - a[1].nodes)) {
  p(`[${g.impact}] ${k} — ${g.help} | nodes=${g.nodes} routes=${g.routes.size} states=${[...g.states].join(' / ')}`);
  for (const s of g.samples) p(`    ${s}`);
}

// 2. JS page errors
const perr = new Map();
for (const r of recs) for (const e of r.pageErrors || []) {
  const k = e.split('\n')[0].slice(0, 200);
  const g = perr.get(k) || new Set(); g.add(`${r.route} [${r.project}]`); perr.set(k, g);
}
p('\n=== UNCAUGHT PAGE ERRORS ===');
for (const [k, g] of [...perr].sort((a, b) => b[1].size - a[1].size)) p(`${g.size}x  ${k}\n    e.g. ${[...g].slice(0, 4).join(', ')}`);

// 3. console errors/warnings
const cons = new Map();
for (const r of recs) for (const c of r.console || []) {
  const k = `${c.type}: ${c.text.replace(/https?:\/\/[^\s)]+/g, '<url>').slice(0, 180)}`;
  const g = cons.get(k) || new Set(); g.add(`${r.route} [${r.project}]`); cons.set(k, g);
}
p('\n=== CONSOLE ERRORS / WARNINGS ===');
for (const [k, g] of [...cons].sort((a, b) => b[1].size - a[1].size)) p(`${g.size}x  ${k}\n    e.g. ${[...g].slice(0, 3).join(', ')}`);

// 4. failed / >=400 requests
const req = new Map();
for (const r of recs) for (const b of r.badRequests || []) {
  const k = `${b.status ?? b.failure} ${b.type} ${b.url.replace(/\?.*$/, '')}`;
  const g = req.get(k) || new Set(); g.add(`${r.route} [${r.project}]`); req.set(k, g);
}
p('\n=== FAILED / 4xx-5xx SUB-REQUESTS ===');
for (const [k, g] of [...req].sort((a, b) => b[1].size - a[1].size)) p(`${g.size}x  ${k}\n    e.g. ${[...g].slice(0, 3).join(', ')}`);

// 5. horizontal overflow + non-200
p('\n=== HORIZONTAL OVERFLOW (scrollWidth > clientWidth) ===');
for (const r of recs.filter((r) => r.overflowX && r.overflowX.scrollWidth > r.overflowX.clientWidth + 1))
  p(`${r.route} [${r.project}] ${r.overflowX.scrollWidth}>${r.overflowX.clientWidth}  ${r.overflowX.offenders.slice(0, 3).join(' | ')}`);
p('\n=== NON-200 NAVIGATIONS ===');
for (const r of recs.filter((r) => r.status !== 200)) p(`${r.route} [${r.project}] status=${r.status}`);

console.log(out.join('\n'));
