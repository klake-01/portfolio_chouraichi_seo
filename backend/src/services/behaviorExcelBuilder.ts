/**
 * Multi-sheet branded Excel workbook generator (ExcelJS) for Analytics & Behavior exports.
 * Mirrors DESIGN.md colors (#171916, #276A3C, #92CC64, #F4FAF0, #FAFAF8, #E8EAE5)
 * and neutralizes formula injection on every string cell via sanitizeExcelCell().
 */
import ExcelJS from 'exceljs';
import type { BehaviorExportSnapshot, ExportSection } from './behaviorExportData.js';
import {
  DEVICE_LABEL,
  EVENT_KIND_LABEL,
  EVENT_LABEL,
  fmtDateFr,
  fmtDurationFr,
  PAGE_TYPE_LABEL,
  sanitizeExcelCell,
  SOURCE_LABEL,
  VIEW_LABEL
} from '../utils/behaviorExportLabels.js';

const ARGB = {
  obsidian: 'FF171916',
  mint: 'FF92CC64',
  deep: 'FF276A3C',
  pale: 'FFF4FAF0',
  mintBorder: 'FFC8E5B4',
  zebra: 'FFFAFAF8',
  white: 'FFFFFFFF',
  border: 'FFE8EAE5',
  textPrimary: 'FF171916',
  textSecondary: 'FF525650',
  danger: 'FFB42318'
} as const;

interface ColSpec {
  header: string;
  width?: number;
  numFmt?: string;
  align?: 'left' | 'right' | 'center';
}

function buildFilterLabel(snapshot: BehaviorExportSnapshot): string {
  const parts: string[] = [];
  if (snapshot.meta.filters.source) {
    parts.push(`Source : ${SOURCE_LABEL[snapshot.meta.filters.source] || snapshot.meta.filters.source}`);
  }
  if (snapshot.meta.filters.device) {
    parts.push(`Appareil : ${DEVICE_LABEL[snapshot.meta.filters.device] || snapshot.meta.filters.device}`);
  }
  if (snapshot.meta.filters.pageType) {
    parts.push(`Type d’entrée : ${PAGE_TYPE_LABEL[snapshot.meta.filters.pageType] || snapshot.meta.filters.pageType}`);
  }
  return parts.length ? parts.join(' | ') : 'Aucun filtre actif (toutes données)';
}

function initBrandedSheet(
  wb: ExcelJS.Workbook,
  name: string,
  title: string,
  snapshot: BehaviorExportSnapshot,
  colCount: number
): ExcelJS.Worksheet {
  const ws = wb.addWorksheet(name, {
    properties: { tabColor: { argb: ARGB.deep } },
    pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 }
  });

  const lastCol = Math.max(colCount, 4);

  // Row 1: Obsidian masthead banner with mint accent bottom border
  ws.mergeCells(1, 1, 1, lastCol);
  const r1 = ws.getRow(1);
  r1.height = 30;
  const c1 = ws.getCell(1, 1);
  c1.value = sanitizeExcelCell(`Y.CHOURAICHI — Analytics & Behavior | ${title}`) as string;
  c1.font = { name: 'Calibri', size: 13, bold: true, color: { argb: ARGB.white } };
  c1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: ARGB.obsidian } };
  c1.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  for (let col = 1; col <= lastCol; col++) {
    ws.getCell(1, col).border = {
      bottom: { style: 'medium', color: { argb: ARGB.mint } }
    };
  }

  // Row 2: Soft mint metadata strip
  ws.mergeCells(2, 1, 2, lastCol);
  const r2 = ws.getRow(2);
  r2.height = 20;
  const c2 = ws.getCell(2, 1);
  const scopeLabel =
    snapshot.meta.scope === 'current_view'
      ? `Vue : ${VIEW_LABEL[snapshot.meta.currentView] || snapshot.meta.currentView}`
      : 'Rapport complet';
  c2.value = sanitizeExcelCell(
    `Période : ${snapshot.meta.from} au ${snapshot.meta.to} (${snapshot.meta.days} j) · ${scopeLabel} · Filtres : ${buildFilterLabel(snapshot)} · Généré le ${fmtDateFr(snapshot.meta.generatedAt)} UTC`
  ) as string;
  c2.font = { name: 'Calibri', size: 9.5, italic: true, color: { argb: ARGB.deep } };
  c2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: ARGB.pale } };
  c2.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  for (let col = 1; col <= lastCol; col++) {
    ws.getCell(2, col).border = {
      bottom: { style: 'thin', color: { argb: ARGB.mintBorder } }
    };
  }

  ws.getRow(3).height = 8;
  return ws;
}

function addStyledTable(
  ws: ExcelJS.Worksheet,
  startRow: number,
  cols: ColSpec[],
  rows: Array<Array<unknown>>,
  options: { emptyMessage?: string; freezeHeader?: boolean; autoFilter?: boolean } = {}
): number {
  const headerRow = ws.getRow(startRow);
  headerRow.height = 24;
  cols.forEach((c, idx) => {
    const cell = headerRow.getCell(idx + 1);
    cell.value = sanitizeExcelCell(c.header) as ExcelJS.CellValue;
    cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: ARGB.white } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: ARGB.deep } };
    cell.alignment = { vertical: 'middle', horizontal: c.align || 'left', wrapText: false };
    cell.border = {
      top: { style: 'thin', color: { argb: ARGB.deep } },
      bottom: { style: 'medium', color: { argb: ARGB.mint } },
      left: { style: 'thin', color: { argb: ARGB.deep } },
      right: { style: 'thin', color: { argb: ARGB.deep } }
    };
  });

  if (options.freezeHeader !== false) {
    ws.views = [{ state: 'frozen', ySplit: startRow }];
  }
  if (options.autoFilter !== false) {
    ws.autoFilter = {
      from: { row: startRow, column: 1 },
      to: { row: startRow, column: cols.length }
    };
  }

  let currentRow = startRow + 1;
  if (rows.length === 0) {
    ws.mergeCells(currentRow, 1, currentRow, cols.length);
    const emptyRow = ws.getRow(currentRow);
    emptyRow.height = 22;
    const cell = emptyRow.getCell(1);
    cell.value = options.emptyMessage || 'Aucune donnée enregistrée sur cette période.';
    cell.font = { name: 'Calibri', size: 10, italic: true, color: { argb: ARGB.textSecondary } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: ARGB.zebra } };
    cell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    currentRow++;
  } else {
    rows.forEach((r, rIdx) => {
      const row = ws.getRow(currentRow);
      row.height = 20;
      const bg = rIdx % 2 === 1 ? ARGB.zebra : ARGB.white;
      cols.forEach((c, cIdx) => {
        const cell = row.getCell(cIdx + 1);
        const val = r[cIdx];
        cell.value = sanitizeExcelCell(val) as ExcelJS.CellValue;
        cell.font = { name: 'Calibri', size: 10, color: { argb: ARGB.textPrimary } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
        cell.alignment = {
          vertical: 'middle',
          horizontal: c.align || (typeof val === 'number' ? 'right' : 'left')
        };
        if (c.numFmt && typeof val === 'number') {
          cell.numFmt = c.numFmt;
        }
        cell.border = {
          bottom: { style: 'thin', color: { argb: ARGB.border } },
          left: { style: 'thin', color: { argb: ARGB.border } },
          right: { style: 'thin', color: { argb: ARGB.border } }
        };
      });
      currentRow++;
    });
  }

  // Auto-fit column widths clamped [10, 48]
  cols.forEach((c, idx) => {
    const col = ws.getColumn(idx + 1);
    let maxLen = c.header.length;
    for (const r of rows) {
      const len = String(r[idx] ?? '').length;
      if (len > maxLen) maxLen = len;
    }
    const target = Math.min(48, Math.max(c.width || 10, maxLen + 4));
    if (!col.width || target > col.width) col.width = target;
  });

  return currentRow;
}

function addBlockTitle(ws: ExcelJS.Worksheet, rowIdx: number, title: string, span: number): number {
  ws.mergeCells(rowIdx, 1, rowIdx, span);
  const r = ws.getRow(rowIdx);
  r.height = 22;
  const c = r.getCell(1);
  c.value = sanitizeExcelCell(title) as string;
  c.font = { name: 'Calibri', size: 11, bold: true, color: { argb: ARGB.deep } };
  c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: ARGB.pale } };
  c.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  return rowIdx + 1;
}

export async function buildBehaviorExcelBuffer(snapshot: BehaviorExportSnapshot): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Y.CHOURAICHI — Analytics & Behavior';
  wb.created = snapshot.meta.generatedAt;
  wb.modified = snapshot.meta.generatedAt;

  const sections = new Set<ExportSection>(snapshot.meta.sections);
  const m = snapshot.overview.metrics;
  const prev = snapshot.overview.previous;
  const d = snapshot.overview.deltas;

  // ------------------------------------------------------------------ 01_Synthese (always included)
  {
    const ws = initBrandedSheet(wb, '01_Synthese', 'Synthèse exécutive', snapshot, 5);
    let row = 4;
    row = addBlockTitle(ws, row, 'Indicateurs clés de performance (KPI)', 5);
    const kpiCols: ColSpec[] = [
      { header: 'Indicateur', width: 26 },
      { header: 'Période actuelle', width: 18, numFmt: '#,##0', align: 'right' },
      { header: 'Période précédente', width: 18, numFmt: '#,##0', align: 'right' },
      { header: 'Variation (%)', width: 15, numFmt: '+0.0%;-0.0%;0.0%', align: 'right' },
      { header: 'Définition', width: 48 }
    ];
    const kpiRows: Array<Array<unknown>> = [
      ['Visiteurs uniques', m.visitors, prev ? prev.visitors : null, d?.visitors != null ? d.visitors / 100 : null, 'Navigateurs distincts ayant accepté les cookies analytiques sur la période.'],
      ['Sessions', m.sessions, prev ? prev.sessions : null, d?.sessions != null ? d.sessions / 100 : null, 'Visites ; une nouvelle session commence après 30 minutes d’inactivité.'],
      ['Pages vues', m.pageViews, prev ? prev.pageViews : null, d?.pageViews != null ? d.pageViews / 100 : null, 'Une par URL affichée.'],
      ['Durée moyenne (s)', m.avgDurationSec, prev ? prev.avgDurationSec : null, d?.avgDurationSec != null ? d.avgDurationSec / 100 : null, `Temps moyen entre le premier et le dernier événement (${fmtDurationFr(m.avgDurationSec)}).`],
      ['Sessions engagées', m.engagedSessions, prev ? prev.engagedSessions : null, d?.engagedSessions != null ? d.engagedSessions / 100 : null, `Au moins ${snapshot.meta.settings.engagedSeconds} s, 2 pages, une conversion ou un article lu.`],
      ['Taux d’engagement', m.engagementRate / 100, prev ? prev.engagementRate / 100 : null, d?.engagementRate != null ? d.engagementRate / 100 : null, 'Part des sessions engagées sur le total des sessions.'],
      ['Taux de rebond', m.bounceRate / 100, prev ? prev.bounceRate / 100 : null, d?.bounceRate != null ? d.bounceRate / 100 : null, 'Sessions d’une seule page non engagées (plus bas = mieux).'],
      ['Conversions confirmées', m.conversions, prev ? prev.conversions : null, d?.conversions != null ? d.conversions / 100 : null, 'Demandes confirmées par le serveur (formulaire / audit).'],
      ['Taux de conversion', m.conversionRate / 100, prev ? prev.conversionRate / 100 : null, d?.conversionRate != null ? d.conversionRate / 100 : null, 'Sessions avec demande confirmée divisées par le nombre de sessions.'],
      ['Leads CRM (formulaires)', snapshot.overview.leads.clientLeads + snapshot.overview.leads.auditRequests, null, null, `Total en base sur la période (${snapshot.overview.leads.clientLeads} RDV + ${snapshot.overview.leads.auditRequests} audits), avec ou sans consentement.`],
      ['Trafic organique (sessions)', m.organicSessions, prev ? prev.organicSessions : null, d?.organicSessions != null ? d.organicSessions / 100 : null, 'Sessions issues des moteurs de recherche (Google, Bing…) ou utm_medium=organic.'],
      ['Intentions de contact', m.intents, prev ? prev.intents : null, d?.intents != null ? d.intents / 100 : null, 'Clics WhatsApp, e-mail et téléphone (signal d’intention non confirmé).']
    ];
    const kpiHeaderRow = row;
    row = addStyledTable(ws, row, kpiCols, kpiRows, { freezeHeader: false, autoFilter: false });
    // Apply percent format to rate rows (0-indexed offsets 5, 6, 8 -> row + 1 + offset)
    for (const rateOffset of [5, 6, 8]) {
      const targetRow = ws.getRow(kpiHeaderRow + 1 + rateOffset);
      targetRow.getCell(2).numFmt = '0.0%';
      if (prev) targetRow.getCell(3).numFmt = '0.0%';
    }

    row += 1;
    row = addBlockTitle(ws, row, 'Lecture exécutive (Faits saillants)', 5);
    for (const bullet of snapshot.overview.insights) {
      ws.mergeCells(row, 1, row, 5);
      const br = ws.getRow(row);
      br.height = 20;
      const cell = br.getCell(1);
      cell.value = sanitizeExcelCell(`- ${bullet}`) as string;
      cell.font = { name: 'Calibri', size: 10, color: { argb: ARGB.textPrimary } };
      row++;
    }

    row += 1;
    row = addBlockTitle(ws, row, 'Sources de trafic', 5);
    row = addStyledTable(
      ws,
      row,
      [
        { header: 'Source', width: 24 },
        { header: 'Sessions', width: 14, numFmt: '#,##0', align: 'right' },
        { header: 'Part du trafic', width: 14, numFmt: '0.0%', align: 'right' },
        { header: 'Conversions', width: 14, numFmt: '#,##0', align: 'right' },
        { header: 'Taux conversion', width: 16, numFmt: '0.0%', align: 'right' }
      ],
      snapshot.overview.sources.map((s) => [
        SOURCE_LABEL[s.source] || s.source,
        s.sessions,
        s.share / 100,
        s.conversions,
        s.conversionRate / 100
      ]),
      { freezeHeader: false, autoFilter: false, emptyMessage: 'Aucune source enregistrée sur cette période.' }
    );

    row += 1;
    row = addBlockTitle(ws, row, 'Répartition par appareil', 5);
    row = addStyledTable(
      ws,
      row,
      [
        { header: 'Appareil', width: 24 },
        { header: 'Sessions', width: 14, numFmt: '#,##0', align: 'right' },
        { header: 'Part des sessions', width: 16, numFmt: '0.0%', align: 'right' },
        { header: 'Conversions', width: 14, numFmt: '#,##0', align: 'right' },
        { header: 'Taux conversion', width: 16, numFmt: '0.0%', align: 'right' }
      ],
      snapshot.overview.devices.map((dv) => [
        DEVICE_LABEL[dv.device] || dv.device,
        dv.sessions,
        dv.share / 100,
        dv.conversions,
        dv.conversionRate / 100
      ]),
      { freezeHeader: false, autoFilter: false, emptyMessage: 'Aucun appareil enregistré sur cette période.' }
    );

    row += 1;
    row = addBlockTitle(ws, row, 'Confidentialité, RGPD / CNDP & Méthodologie', 5);
    const notes = [
      `Suivi strictement soumis au consentement analytique (bannière de cookies) ; rétention configurée : ${snapshot.meta.settings.retentionDays} jours.`,
      `Session engagée à partir de ${snapshot.meta.settings.engagedSeconds} s, >= 2 pages vues, conversion confirmée ou lecture d’article.`,
      `Aucune adresse IP brute ni donnée de formulaire sensible n’est exportée (IP pseudonymisée par HMAC côté serveur).`,
      snapshot.meta.truncated
        ? 'Avertissement volume : la période dépasse 250 000 événements ; seuls les 250 000 premiers événements sont analysés.'
        : 'Intégrité : toutes les données de la période ont été traitées sans troncature.'
    ];
    for (const note of notes) {
      ws.mergeCells(row, 1, row, 5);
      const nr = ws.getRow(row);
      nr.height = 19;
      const cell = nr.getCell(1);
      cell.value = sanitizeExcelCell(note) as string;
      cell.font = { name: 'Calibri', size: 9.5, color: { argb: ARGB.textSecondary } };
      row++;
    }
  }

  // ------------------------------------------------------------------ 02_Tendance_Journaliere
  if (sections.has('overview')) {
    const ws = initBrandedSheet(wb, '02_Tendance_Journaliere', 'Tendance journalière (UTC)', snapshot, 4);
    addStyledTable(
      ws,
      4,
      [
        { header: 'Date (UTC)', width: 16 },
        { header: 'Pages vues', width: 16, numFmt: '#,##0', align: 'right' },
        { header: 'Sessions', width: 16, numFmt: '#,##0', align: 'right' },
        { header: 'Conversions', width: 16, numFmt: '#,##0', align: 'right' }
      ],
      snapshot.overview.trend.map((t) => [t.date, t.pageViews, t.sessions, t.conversions])
    );
  }

  // ------------------------------------------------------------------ 03_Pages
  if (sections.has('pages')) {
    const gsc = snapshot.meta.gscConnected;
    const cols: ColSpec[] = [
      { header: 'URL', width: 34 },
      { header: 'Titre', width: 36 },
      { header: 'Type', width: 14 },
      { header: 'Cluster', width: 20 },
      { header: 'Mot-clé principal', width: 26 },
      { header: 'Langue', width: 10, align: 'center' },
      { header: 'Indexable', width: 12, align: 'center' },
      { header: 'Visiteurs', width: 12, numFmt: '#,##0', align: 'right' },
      { header: 'Pages vues', width: 13, numFmt: '#,##0', align: 'right' },
      { header: 'Sessions', width: 12, numFmt: '#,##0', align: 'right' },
      { header: 'Entrées', width: 12, numFmt: '#,##0', align: 'right' },
      { header: 'Engagement', width: 13, numFmt: '0.0%', align: 'right' },
      { header: 'Clics CTA', width: 12, numFmt: '#,##0', align: 'right' },
      { header: 'Conversions', width: 13, numFmt: '#,##0', align: 'right' },
      { header: 'Taux conv.', width: 13, numFmt: '0.0%', align: 'right' },
      { header: 'Conv. entrée', width: 13, numFmt: '#,##0', align: 'right' },
      { header: 'Entrées org.', width: 13, numFmt: '#,##0', align: 'right' }
    ];
    if (gsc) {
      cols.push({ header: 'Clics GSC', width: 13, numFmt: '#,##0', align: 'right' });
      cols.push({ header: 'Impressions GSC', width: 16, numFmt: '#,##0', align: 'right' });
    }
    const ws = initBrandedSheet(wb, '03_Pages', 'Performance des pages et SEO', snapshot, cols.length);
    addStyledTable(
      ws,
      4,
      cols,
      snapshot.pages.map((p) => {
        const base: Array<unknown> = [
          p.path,
          p.title || '—',
          PAGE_TYPE_LABEL[p.pageType] || p.pageType,
          p.cluster || '—',
          p.keyword || '—',
          p.language.toUpperCase(),
          p.indexable ? 'Oui' : 'Non',
          p.visitors,
          p.pageViews,
          p.sessions,
          p.entries,
          p.engagementRate / 100,
          p.ctaClicks,
          p.conversions,
          p.conversionRate / 100,
          p.landingConversions,
          p.organicEntries
        ];
        if (gsc) base.push(p.gscClicks, p.gscImpressions);
        return base;
      })
    );
  }

  // ------------------------------------------------------------------ 04_Sessions
  if (sections.has('sessions')) {
    const cols: ColSpec[] = [
      { header: 'ID Session', width: 22 },
      { header: 'Début (UTC)', width: 22 },
      { header: 'Durée (s)', width: 12, numFmt: '#,##0', align: 'right' },
      { header: 'Durée lisible', width: 14 },
      { header: 'Page d’entrée', width: 28 },
      { header: 'Page de sortie', width: 28 },
      { header: 'Pages vues', width: 12, numFmt: '#,##0', align: 'right' },
      { header: 'Événements', width: 12, numFmt: '#,##0', align: 'right' },
      { header: 'Source', width: 20 },
      { header: 'Détail source', width: 18 },
      { header: 'Appareil', width: 14 },
      { header: 'Navigateur', width: 14 },
      { header: 'Engagée', width: 11, align: 'center' },
      { header: 'Convertie', width: 11, align: 'center' },
      { header: 'Intentions', width: 12, numFmt: '#,##0', align: 'right' },
      { header: 'Parcours complet', width: 44 },
      { header: 'Replay OpenReplay', width: 32 }
    ];
    const ws = initBrandedSheet(wb, '04_Sessions', 'Détail des sessions suivies', snapshot, cols.length);
    const endRow = addStyledTable(
      ws,
      4,
      cols,
      snapshot.sessions.map((s) => [
        s.id,
        fmtDateFr(s.start),
        s.durationSec,
        fmtDurationFr(s.durationSec),
        s.entryPage,
        s.exitPage,
        s.pageViews,
        s.events,
        SOURCE_LABEL[s.source] || s.source,
        s.sourceDetail || '—',
        DEVICE_LABEL[s.device] || s.device,
        s.browser,
        s.engaged ? 'Oui' : 'Non',
        s.converted ? 'Oui' : 'Non',
        s.intents,
        s.pages.join(' -> '),
        s.replayUrl || '—'
      ]),
      { emptyMessage: 'Aucune session suivie sur cette période.' }
    );
    if (snapshot.meta.sessionsCapped) {
      ws.mergeCells(endRow + 1, 1, endRow + 1, cols.length);
      const noteCell = ws.getCell(endRow + 1, 1);
      noteCell.value = `Note : export limité aux 5 000 sessions les plus récentes sur ${snapshot.meta.totalSessions} sessions au total.`;
      noteCell.font = { name: 'Calibri', size: 9.5, italic: true, color: { argb: ARGB.danger } };
    }
  }

  // ------------------------------------------------------------------ 05_Heatmaps_Scroll
  if (sections.has('heatmaps')) {
    const ws = initBrandedSheet(wb, '05_Heatmaps_Scroll', 'Heatmaps, défilement & interactions', snapshot, 6);
    let row = 4;
    row = addBlockTitle(ws, row, 'Profondeur de défilement par page', 6);
    row = addStyledTable(
      ws,
      row,
      [
        { header: 'URL de la page', width: 34 },
        { header: 'Vues', width: 12, numFmt: '#,##0', align: 'right' },
        { header: 'Palier 25 %', width: 14, numFmt: '0.0%', align: 'right' },
        { header: 'Palier 50 %', width: 14, numFmt: '0.0%', align: 'right' },
        { header: 'Palier 75 %', width: 14, numFmt: '0.0%', align: 'right' },
        { header: 'Palier 90 %', width: 14, numFmt: '0.0%', align: 'right' }
      ],
      snapshot.heatmaps.map((h) => {
        const rateOf = (step: number) => (h.scroll.steps.find((s) => s.step === step)?.rate || 0) / 100;
        return [h.path, h.views, rateOf(25), rateOf(50), rateOf(75), rateOf(90)];
      }),
      { freezeHeader: false, autoFilter: false, emptyMessage: 'Aucune donnée de défilement sur cette période.' }
    );

    row += 1;
    row = addBlockTitle(ws, row, 'Clics par élément (Top interactions par page)', 6);
    const clickRows: Array<Array<unknown>> = [];
    for (const h of snapshot.heatmaps) {
      for (const c of h.clickTargets) {
        clickRows.push([h.path, EVENT_LABEL[c.event] || c.event, c.label, c.clicks, c.perHundredViews, h.views]);
      }
    }
    row = addStyledTable(
      ws,
      row,
      [
        { header: 'URL de la page', width: 34 },
        { header: 'Type de clic', width: 18 },
        { header: 'Libellé / Cible', width: 36 },
        { header: 'Clics', width: 12, numFmt: '#,##0', align: 'right' },
        { header: 'Clics / 100 vues', width: 16, numFmt: '0.0', align: 'right' },
        { header: 'Vues de la page', width: 15, numFmt: '#,##0', align: 'right' }
      ],
      clickRows,
      { freezeHeader: false, autoFilter: false, emptyMessage: 'Aucun clic d’élément suivi sur cette période.' }
    );

    row += 1;
    row = addBlockTitle(ws, row, 'Sections vues (>= 50 % visibles)', 6);
    const secRows: Array<Array<unknown>> = [];
    for (const h of snapshot.heatmaps) {
      for (const s of h.sectionsSeen) {
        secRows.push([h.path, `#${s.section}`, s.views, s.rate / 100, h.views, '']);
      }
    }
    addStyledTable(
      ws,
      row,
      [
        { header: 'URL de la page', width: 34 },
        { header: 'Section', width: 26 },
        { header: 'Vues section', width: 14, numFmt: '#,##0', align: 'right' },
        { header: 'Taux visibilité', width: 16, numFmt: '0.0%', align: 'right' },
        { header: 'Vues de la page', width: 15, numFmt: '#,##0', align: 'right' },
        { header: 'Remarque', width: 14 }
      ],
      secRows,
      { freezeHeader: false, autoFilter: false, emptyMessage: 'Aucune section vue enregistrée sur cette période.' }
    );
  }

  // ------------------------------------------------------------------ 06_Funnels
  if (sections.has('funnels')) {
    const cols: ColSpec[] = [
      { header: 'Funnel', width: 28 },
      { header: 'Filtres du funnel', width: 22 },
      { header: 'Étape #', width: 10, numFmt: '#,##0', align: 'right' },
      { header: 'Libellé de l’étape', width: 28 },
      { header: 'Type', width: 12 },
      { header: 'Cible', width: 26 },
      { header: 'Correspondance', width: 16 },
      { header: 'Sessions', width: 12, numFmt: '#,##0', align: 'right' },
      { header: '% étape préc.', width: 15, numFmt: '0.0%', align: 'right' },
      { header: 'Abandons', width: 12, numFmt: '#,##0', align: 'right' },
      { header: '% depuis début', width: 15, numFmt: '0.0%', align: 'right' },
      { header: 'Taux global', width: 14, numFmt: '0.0%', align: 'right' }
    ];
    const ws = initBrandedSheet(wb, '06_Funnels', 'Évaluation des funnels de conversion', snapshot, cols.length);
    const rows: Array<Array<unknown>> = [];
    for (const f of snapshot.funnels) {
      const fFilterParts: string[] = [];
      if (f.filters?.source) fFilterParts.push(SOURCE_LABEL[f.filters.source] || f.filters.source);
      if (f.filters?.pageType) fFilterParts.push(PAGE_TYPE_LABEL[f.filters.pageType] || f.filters.pageType);
      const filterStr = fFilterParts.length ? fFilterParts.join(', ') : 'Tous';
      f.steps.forEach((s, idx) => {
        rows.push([
          f.name,
          filterStr,
          idx + 1,
          s.label || (s.type === 'event' ? EVENT_LABEL[s.value] || s.value : s.value),
          s.type === 'event' ? 'Événement' : 'Page vue',
          s.value,
          s.type === 'page' ? (s.match === 'prefix' ? 'Commence par' : 'Exacte') : '—',
          s.sessions,
          s.fromPrevious / 100,
          s.dropOff,
          s.fromStart / 100,
          f.overallRate / 100
        ]);
      });
    }
    addStyledTable(ws, 4, cols, rows, { emptyMessage: 'Aucun funnel défini dans l’administration.' });
  }

  // ------------------------------------------------------------------ 07_Parcours
  if (sections.has('journeys')) {
    const ws = initBrandedSheet(wb, '07_Parcours', 'Parcours utilisateurs & transitions', snapshot, 4);
    let row = 4;
    row = addBlockTitle(ws, row, 'Parcours les plus fréquents (4 premières pages)', 4);
    row = addStyledTable(
      ws,
      row,
      [
        { header: 'Parcours (pages successives)', width: 48 },
        { header: 'Sessions', width: 14, numFmt: '#,##0', align: 'right' },
        { header: 'Sessions converties', width: 18, numFmt: '#,##0', align: 'right' },
        { header: 'Taux conversion', width: 16, numFmt: '0.0%', align: 'right' }
      ],
      snapshot.journeys.paths.map((p) => [p.pages.join(' -> '), p.sessions, p.converted, p.conversionRate / 100]),
      { freezeHeader: false, autoFilter: false, emptyMessage: 'Aucun parcours sur cette période.' }
    );

    row += 1;
    row = addBlockTitle(ws, row, 'Transitions page à page', 4);
    row = addStyledTable(
      ws,
      row,
      [
        { header: 'Page source', width: 34 },
        { header: 'Page suivante', width: 34 },
        { header: 'Passages', width: 14, numFmt: '#,##0', align: 'right' },
        { header: 'Remarque', width: 14 }
      ],
      snapshot.journeys.transitions.map((t) => [t.from, t.to, t.count, '']),
      { freezeHeader: false, autoFilter: false, emptyMessage: 'Aucune transition multi-page sur cette période.' }
    );

    row += 1;
    row = addBlockTitle(ws, row, 'Pages de sortie principales', 4);
    addStyledTable(
      ws,
      row,
      [
        { header: 'Page de sortie', width: 40 },
        { header: 'Sorties', width: 14, numFmt: '#,##0', align: 'right' },
        { header: 'Part des sorties', width: 16, numFmt: '0.0%', align: 'right' },
        { header: 'Sessions totales', width: 16, numFmt: '#,##0', align: 'right' }
      ],
      snapshot.journeys.exits.map((e) => [
        e.key,
        e.count,
        snapshot.journeys.sessions ? e.count / snapshot.journeys.sessions : 0,
        snapshot.journeys.sessions
      ]),
      { freezeHeader: false, autoFilter: false, emptyMessage: 'Aucune sortie sur cette période.' }
    );
  }

  // ------------------------------------------------------------------ 08_Evenements
  if (sections.has('events')) {
    const cols: ColSpec[] = [
      { header: 'Code événement', width: 24 },
      { header: 'Libellé', width: 24 },
      { header: 'Catégorie', width: 14 },
      { header: 'Type', width: 14 },
      { header: 'Occurrences', width: 14, numFmt: '#,##0', align: 'right' },
      { header: 'Visiteurs', width: 12, numFmt: '#,##0', align: 'right' },
      { header: 'Sessions', width: 12, numFmt: '#,##0', align: 'right' },
      { header: 'Page principale', width: 28 },
      { header: 'Valeurs fréquentes', width: 36 },
      { header: 'Contribution conv.', width: 18, numFmt: '0.0%', align: 'right' }
    ];
    const ws = initBrandedSheet(wb, '08_Evenements', 'Événements et interactions suivies', snapshot, cols.length);
    addStyledTable(
      ws,
      4,
      cols,
      snapshot.events.map((e) => [
        e.name,
        EVENT_LABEL[e.name] || e.name,
        e.category,
        EVENT_KIND_LABEL[e.kind] || e.kind,
        e.count,
        e.visitors,
        e.sessions,
        e.topPages[0]?.path || '—',
        e.topValues.map((v) => `${v.value} (${v.count})`).join(' · ') || '—',
        e.conversionContribution / 100
      ]),
      { emptyMessage: 'Aucun événement enregistré sur cette période.' }
    );
  }

  // ------------------------------------------------------------------ 09_Conversions_Leads
  if (sections.has('conversions')) {
    const ws = initBrandedSheet(wb, '09_Conversions_Leads', 'Conversions, intentions & leads CRM', snapshot, 8);
    let row = 4;
    row = addBlockTitle(ws, row, 'Entonnoir de conversion & intentions de contact', 8);
    const convCols: ColSpec[] = [
      { header: 'Mesure', width: 34 },
      { header: 'Volume / Valeur', width: 18, numFmt: '#,##0', align: 'right' },
      { header: 'Type', width: 18 },
      { header: 'Note', width: 40 }
    ];
    row = addStyledTable(
      ws,
      row,
      convCols,
      [
        ['Formulaires commencés', snapshot.conversions.starts, 'Interaction', 'Premier champ rempli ou étape franchie'],
        ['Envois tentés', snapshot.conversions.attempts, 'Interaction', 'Clic sur Envoyer avant réponse serveur'],
        ['Demandes confirmées (serveur)', snapshot.conversions.successes, 'Conversion', 'Seule mesure comptée dans le taux de conversion'],
        ['Audits express enregistrés (CRM)', snapshot.conversions.auditRequests, 'CRM', 'Total base de données sur la période'],
        ...snapshot.conversions.byName
          .filter((x) => x.kind === 'intent')
          .map((x) => [EVENT_LABEL[x.name] || x.name, x.count, 'Intention', 'Clic contact direct (WhatsApp, e-mail, téléphone)'])
      ],
      { freezeHeader: false, autoFilter: false }
    );

    row += 1;
    row = addBlockTitle(ws, row, 'Leads CRM enregistrés sur la période (champs opérationnels non-PII)', 8);
    addStyledTable(
      ws,
      row,
      [
        { header: 'Date (UTC)', width: 22 },
        { header: 'Service demandé', width: 24 },
        { header: 'Page d’entrée', width: 28 },
        { header: 'Source UTM', width: 18 },
        { header: 'Référent', width: 24 },
        { header: 'Statut CRM', width: 14 },
        { header: 'Parcours suivi', width: 14, align: 'center' },
        { header: 'ID Session analytique', width: 26 }
      ],
      snapshot.conversions.leads.map((l) => [
        fmtDateFr(l.createdAt),
        l.serviceInterest,
        l.landingPage || '—',
        l.utmSource || '—',
        l.referrer || '—',
        l.status,
        l.tracked ? 'Oui' : 'Non',
        l.analyticsSessionId || '—'
      ]),
      { freezeHeader: false, autoFilter: false, emptyMessage: 'Aucun lead CRM enregistré sur cette période.' }
    );
  }

  const out = await wb.xlsx.writeBuffer();
  return Buffer.from(out);
}
