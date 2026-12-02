// Summarize Nu HTML Checker JSON output: counts per type+message (normalized) and affected files.
// Usage: node scripts/audit/summarize-vnu.mjs reports/audit-raw/p2-vnu-dist.json > out.txt
import { readFileSync } from 'node:fs';

const raw = readFileSync(process.argv[2], 'utf8');
// PowerShell may prepend error-record text when stderr is redirected; start at the real JSON.
const start = raw.indexOf('{"version"') >= 0 ? raw.indexOf('{"version"') : raw.indexOf('{"messages"');
const end = raw.lastIndexOf(']}') + 2;
const { messages = [] } = JSON.parse(raw.slice(start, end));
const groups = new Map();
for (const m of messages) {
  // Errors keep their exact element/attribute names; only info/warnings get normalized.
  const text = m.message || '';
  const msg = (m.type === 'error' ? text.replace(/“[^”]{40,}”/g, '“…”') : text.replace(/“[^”]*”/g, '“…”')).slice(0, 220);
  const key = `${m.type}${m.subType ? '/' + m.subType : ''} | ${msg}`;
  const g = groups.get(key) || { count: 0, files: new Set(), sample: null };
  g.count++;
  g.files.add((m.url || '').replace(/^file:\/?\/?\/dist/, ''));
  if (!g.sample) g.sample = { file: m.url, line: m.lastLine, extract: (m.extract || '').trim().slice(0, 140) };
  groups.set(key, g);
}
const byType = messages.reduce((a, m) => ((a[m.type + (m.subType ? '/' + m.subType : '')] = (a[m.type + (m.subType ? '/' + m.subType : '')] || 0) + 1), a), {});
console.log(`TOTAL messages: ${messages.length}`, byType);
console.log(`Files with messages: ${new Set(messages.map((m) => m.url)).size}\n`);
for (const [key, g] of [...groups].sort((a, b) => b[1].count - a[1].count)) {
  console.log(`[${g.count}x in ${g.files.size} files] ${key}`);
  console.log(`    e.g. ${g.sample.file}:${g.sample.line}  ${g.sample.extract.replace(/\s+/g, ' ')}`);
}
