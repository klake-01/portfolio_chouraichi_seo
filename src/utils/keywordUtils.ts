/**
 * Deterministic keyword normalization & CSV parsing helpers.
 * Mirrors backend keywordCannibalization.ts normalization rules.
 */

export function normalizeKeyword(rawText: string): string {
  return rawText
    .replace(/[’‘`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function normalizeKeywordAscii(rawText: string): string {
  return normalizeKeyword(rawText)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function normalizeCountryCode(country?: string | null): string {
  if (!country || typeof country !== 'string') return 'GLOBAL';
  const cleaned = country.trim().toUpperCase();
  if (!cleaned) return 'GLOBAL';
  return cleaned.substring(0, 10);
}

export interface ParsedCsvKeywordRow {
  keywordText: string;
  language: 'fr' | 'en';
  country: string;
  searchVolume: number;
  keywordDifficulty: number;
  cpcUsd?: number;
  searchIntent: 'INFORMATIONAL' | 'COMMERCIAL' | 'TRANSACTIONAL' | 'NAVIGATIONAL';
}

export function parseKeywordCsvLines(rawInput: string): ParsedCsvKeywordRow[] {
  const lines = rawInput
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const parsed: ParsedCsvKeywordRow[] = [];
  const validIntents = new Set(['INFORMATIONAL', 'COMMERCIAL', 'TRANSACTIONAL', 'NAVIGATIONAL']);

  for (const line of lines) {
    // Support comma or semicolon delimited exports (Semrush / Ahrefs / Google Keyword Planner)
    const delimiter = line.includes(';') ? ';' : ',';
    const cols = line.split(delimiter).map((c) => c.trim().replace(/^["']|["']$/g, ''));
    const kw = cols[0];
    if (!kw || /^mot[-_\s]?cl[eé]|^keyword$/i.test(kw)) {
      continue;
    }

    const langRaw = (cols[1] || 'fr').toLowerCase();
    const language: 'fr' | 'en' = langRaw === 'en' ? 'en' : 'fr';
    const country = normalizeCountryCode(cols[2]);
    const vol = Math.max(0, parseInt(cols[3] || '0', 10) || 0);
    const kd = Math.min(100, Math.max(0, parseInt(cols[4] || '0', 10) || 0));
    const cpcParsed = cols[5] ? parseFloat(cols[5]) : undefined;
    const cpcUsd = typeof cpcParsed === 'number' && Number.isFinite(cpcParsed) ? cpcParsed : undefined;
    const intentRaw = (cols[6] || 'INFORMATIONAL').toUpperCase();
    const searchIntent = (
      validIntents.has(intentRaw) ? intentRaw : 'INFORMATIONAL'
    ) as ParsedCsvKeywordRow['searchIntent'];

    parsed.push({
      keywordText: kw,
      language,
      country,
      searchVolume: vol,
      keywordDifficulty: kd,
      cpcUsd,
      searchIntent
    });
  }

  return parsed;
}
