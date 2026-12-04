/**
 * Branded Editorial PDF Report Generator (PDFKit) for Analytics & Behavior exports.
 * Strictly honors DESIGN.md tokens (#92CC64, #276A3C, #171B19, #FAFAF8, #E8EAE5),
 * embeds the official YC logo (logo-mark.png) and SIL OFL fonts (Plus Jakarta Sans,
 * Inter, JetBrains Mono), and enforces zero emojis across all pages.
 */
import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';
import type { BehaviorExportSnapshot, ExportSection } from './behaviorExportData.js';
import {
  DEVICE_LABEL,
  EVENT_KIND_LABEL,
  EVENT_LABEL,
  fmtDateFr,
  fmtDateShortFr,
  fmtDurationFr,
  fmtNumberFr,
  fmtPctFr,
  PAGE_TYPE_LABEL,
  SOURCE_LABEL,
  VIEW_LABEL
} from '../utils/behaviorExportLabels.js';

const BRAND_DIR = path.resolve(__dirname, '../assets/brand');

const COLORS = {
  mint: '#92CC64',
  mintHover: '#7DB950',
  mintSoft: '#EBF6E4',
  mintPale: '#F4FAF0',
  mintBorder: '#C8E5B4',
  deep: '#276A3C',
  obsidian: '#171B19',
  obsidianElevated: '#1E2320',
  ink: '#171916',
  textSecondary: '#525650',
  muted: '#72776E',
  canvas: '#FAFAF8',
  track: '#F1F2EE',
  white: '#FFFFFF',
  border: '#E8EAE5',
  grid: '#EEF0EB',
  danger: '#B42318',
  dangerBg: '#FEF3F2',
  amber: '#8A5A00',
  amberBg: '#FFF6E5'
} as const;

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN_X = 36;
const CONTENT_W = PAGE_W - MARGIN_X * 2; // 523.28 pt
const TOP_BODY_Y = 52; // leaves room for running header on pages 2..N
const CONTENT_BOTTOM = 784; // leaves room for running footer

const FONT = {
  displaySemi: 'JakartaSemiBold',
  displayBold: 'JakartaBold',
  sans: 'InterRegular',
  sansMed: 'InterMedium',
  sansSemi: 'InterSemiBold',
  mono: 'JetBrainsMono'
} as const;

interface TableCol {
  header: string;
  width: number;
  align?: 'left' | 'right' | 'center';
  mono?: boolean;
}

function resolveBrandAssets() {
  const logoPath = path.join(BRAND_DIR, 'logo-mark.png');
  const fonts = {
    [FONT.displaySemi]: path.join(BRAND_DIR, 'PlusJakartaSans-SemiBold.ttf'),
    [FONT.displayBold]: path.join(BRAND_DIR, 'PlusJakartaSans-Bold.ttf'),
    [FONT.sans]: path.join(BRAND_DIR, 'Inter-Regular.ttf'),
    [FONT.sansMed]: path.join(BRAND_DIR, 'Inter-Medium.ttf'),
    [FONT.sansSemi]: path.join(BRAND_DIR, 'Inter-SemiBold.ttf'),
    [FONT.mono]: path.join(BRAND_DIR, 'JetBrainsMono-Regular.ttf')
  };
  if (!fs.existsSync(logoPath)) {
    throw new Error(`Brand logo missing at ${logoPath}`);
  }
  for (const [name, fp] of Object.entries(fonts)) {
    if (!fs.existsSync(fp)) throw new Error(`Brand font ${name} missing at ${fp}`);
  }
  return { logoPath, fonts };
}

function fitText(doc: PDFKit.PDFDocument, text: string, maxWidth: number): string {
  const clean = String(text ?? '').replace(/[\r\n]+/g, ' ').trim();
  if (!clean) return '—';
  if (doc.widthOfString(clean) <= maxWidth) return clean;
  const ell = '…';
  let lo = 0;
  let hi = clean.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (doc.widthOfString(clean.slice(0, mid) + ell) <= maxWidth) lo = mid;
    else hi = mid - 1;
  }
  return clean.slice(0, Math.max(1, lo)) + ell;
}

function formatFilterChips(snapshot: BehaviorExportSnapshot): string {
  const parts: string[] = [];
  if (snapshot.meta.filters.source) {
    parts.push(`Source: ${SOURCE_LABEL[snapshot.meta.filters.source] || snapshot.meta.filters.source}`);
  }
  if (snapshot.meta.filters.device) {
    parts.push(`Appareil: ${DEVICE_LABEL[snapshot.meta.filters.device] || snapshot.meta.filters.device}`);
  }
  if (snapshot.meta.filters.pageType) {
    parts.push(`Entrée: ${PAGE_TYPE_LABEL[snapshot.meta.filters.pageType] || snapshot.meta.filters.pageType}`);
  }
  return parts.length ? parts.join(' · ') : 'Toutes sources · Tous appareils · Toutes pages';
}

function ensureSpace(doc: PDFKit.PDFDocument, neededHeight: number) {
  if (doc.y + neededHeight > CONTENT_BOTTOM) {
    doc.addPage();
    doc.y = TOP_BODY_Y;
  }
}

function drawSectionHeading(doc: PDFKit.PDFDocument, eyebrow: string, title: string, subtitle?: string) {
  ensureSpace(doc, subtitle ? 56 : 42);
  const y = doc.y;
  doc.font(FONT.sansSemi).fontSize(7.5).fillColor(COLORS.deep).text(eyebrow.toUpperCase(), MARGIN_X, y, {
    characterSpacing: 0.9,
    lineBreak: false
  });
  doc.font(FONT.displayBold).fontSize(13).fillColor(COLORS.ink).text(title, MARGIN_X, y + 11, {
    lineBreak: false
  });
  if (subtitle) {
    doc.font(FONT.sans).fontSize(8.5).fillColor(COLORS.textSecondary).text(subtitle, MARGIN_X, y + 27, {
      width: CONTENT_W,
      lineBreak: false
    });
    doc
      .moveTo(MARGIN_X, y + 40)
      .lineTo(MARGIN_X + CONTENT_W, y + 40)
      .lineWidth(0.75)
      .strokeColor(COLORS.border)
      .stroke();
    doc.y = y + 48;
  } else {
    doc
      .moveTo(MARGIN_X, y + 28)
      .lineTo(MARGIN_X + CONTENT_W, y + 28)
      .lineWidth(0.75)
      .strokeColor(COLORS.border)
      .stroke();
    doc.y = y + 36;
  }
}

function drawHorizontalBar(doc: PDFKit.PDFDocument, x: number, y: number, w: number, h: number, ratio: number, fill: string = COLORS.mint) {
  const clamped = Math.max(0, Math.min(1, ratio));
  doc.roundedRect(x, y, w, h, h / 2).fill(COLORS.track);
  if (clamped > 0) {
    const fw = Math.max(h, w * clamped);
    doc.roundedRect(x, y, fw, h, h / 2).fill(fill);
  }
}

function drawStyledTable(
  doc: PDFKit.PDFDocument,
  cols: TableCol[],
  rows: Array<Array<string | number>>,
  emptyMessage = 'Aucune donnée sur cette période.'
) {
  const headerH = 22;
  const rowH = 19;

  const drawHeader = (y: number) => {
    doc.roundedRect(MARGIN_X, y, CONTENT_W, headerH, 4).fill(COLORS.obsidian);
    doc.rect(MARGIN_X, y + headerH - 2, CONTENT_W, 2).fill(COLORS.mint);
    let x = MARGIN_X;
    for (const c of cols) {
      doc
        .font(FONT.sansSemi)
        .fontSize(7.5)
        .fillColor(COLORS.white)
        .text(fitText(doc, c.header.toUpperCase(), c.width - 10), x + 5, y + 6.5, {
          width: c.width - 10,
          align: c.align || 'left',
          lineBreak: false
        });
      x += c.width;
    }
    return y + headerH;
  };

  ensureSpace(doc, headerH + rowH + 8);
  let y = drawHeader(doc.y);

  if (rows.length === 0) {
    doc.roundedRect(MARGIN_X, y, CONTENT_W, 26, 4).fillAndStroke(COLORS.canvas, COLORS.border);
    doc
      .font(FONT.sans)
      .fontSize(8.5)
      .fillColor(COLORS.textSecondary)
      .text(emptyMessage, MARGIN_X + 10, y + 8, { width: CONTENT_W - 20, lineBreak: false });
    doc.y = y + 34;
    return;
  }

  for (let i = 0; i < rows.length; i++) {
    if (y + rowH > CONTENT_BOTTOM) {
      doc.addPage();
      y = drawHeader(TOP_BODY_Y);
    }
    const bg = i % 2 === 1 ? COLORS.canvas : COLORS.white;
    doc.rect(MARGIN_X, y, CONTENT_W, rowH).fill(bg);
    doc
      .moveTo(MARGIN_X, y + rowH)
      .lineTo(MARGIN_X + CONTENT_W, y + rowH)
      .lineWidth(0.5)
      .strokeColor(COLORS.grid)
      .stroke();

    let x = MARGIN_X;
    const row = rows[i];
    for (let j = 0; j < cols.length; j++) {
      const c = cols[j];
      const raw = String(row[j] ?? '—');
      doc
        .font(c.mono ? FONT.mono : FONT.sans)
        .fontSize(8)
        .fillColor(c.mono ? COLORS.ink : COLORS.textSecondary);
      doc.text(fitText(doc, raw, c.width - 10), x + 5, y + 5.5, {
        width: c.width - 10,
        align: c.align || 'left',
        lineBreak: false
      });
      x += c.width;
    }
    y += rowH;
  }

  doc.y = y + 10;
}

function drawMasthead(doc: PDFKit.PDFDocument, snapshot: BehaviorExportSnapshot, logoPath: string) {
  // 4 pt Mint brand stripe at top edge
  doc.rect(0, 0, PAGE_W, 4).fill(COLORS.mint);
  // Obsidian dark band
  doc.rect(0, 4, PAGE_W, 134).fill(COLORS.obsidian);
  // Subtle Deep Forest bottom rule
  doc.rect(0, 138, PAGE_W, 2).fill(COLORS.deep);

  // Logo badge
  doc.roundedRect(MARGIN_X, 22, 40, 40, 8).fill(COLORS.obsidianElevated);
  doc.image(logoPath, MARGIN_X + 5, 27, { fit: [30, 30] });

  // Brand wordmark
  doc.font(FONT.displayBold).fontSize(14).fillColor(COLORS.canvas).text('Y.CHOURAICHI', MARGIN_X + 50, 25, {
    lineBreak: false
  });
  doc.font(FONT.sansSemi).fontSize(7.5).fillColor(COLORS.mint).text('SEO & WEB ENGINEERING', MARGIN_X + 50, 44, {
    characterSpacing: 1.0,
    lineBreak: false
  });

  // Eyebrow pill + Report Title
  doc.roundedRect(MARGIN_X, 74, 212, 16, 8).fill(COLORS.obsidianElevated);
  doc.font(FONT.sansSemi).fontSize(7).fillColor(COLORS.mint).text('ANALYTICS & BEHAVIOR · RAPPORT D’ANALYSE', MARGIN_X + 10, 78.5, {
    characterSpacing: 0.7,
    lineBreak: false
  });
  doc.font(FONT.displayBold).fontSize(18.5).fillColor(COLORS.white).text('Rapport Analytics & Behavior', MARGIN_X, 96, {
    lineBreak: false
  });

  // Right-hand metadata card on masthead
  const metaX = 344;
  const metaW = PAGE_W - MARGIN_X - metaX;
  doc.roundedRect(metaX, 22, metaW, 98, 8).fill(COLORS.obsidianElevated);
  doc.font(FONT.sansSemi).fontSize(7).fillColor(COLORS.mint).text('PÉRIODE ANALYSÉE', metaX + 12, 31, {
    characterSpacing: 0.8,
    lineBreak: false
  });
  doc
    .font(FONT.mono)
    .fontSize(9)
    .fillColor(COLORS.white)
    .text(`${snapshot.meta.from}  →  ${snapshot.meta.to} (${snapshot.meta.days} j)`, metaX + 12, 43, {
      width: metaW - 24,
      lineBreak: false
    });

  const scopeText =
    snapshot.meta.scope === 'current_view'
      ? `Portée : Vue « ${VIEW_LABEL[snapshot.meta.currentView] || snapshot.meta.currentView} »`
      : 'Portée : Rapport complet';
  doc
    .font(FONT.sansMed)
    .fontSize(7.5)
    .fillColor('#D5D8D0')
    .text(fitText(doc, scopeText, metaW - 24), metaX + 12, 62, { width: metaW - 24, lineBreak: false });

  doc
    .font(FONT.sans)
    .fontSize(7.2)
    .fillColor('#A8ADA4')
    .text(fitText(doc, formatFilterChips(snapshot), metaW - 24), metaX + 12, 76, {
      width: metaW - 24,
      lineBreak: false
    });

  doc
    .font(FONT.sans)
    .fontSize(7)
    .fillColor('#8E948B')
    .text(`Généré le ${fmtDateFr(snapshot.meta.generatedAt)} UTC`, metaX + 12, 98, {
      width: metaW - 24,
      lineBreak: false
    });

  doc.y = 154;
}

function drawOverviewSection(doc: PDFKit.PDFDocument, snapshot: BehaviorExportSnapshot) {
  drawSectionHeading(
    doc,
    'Vue d’ensemble',
    'Indicateurs clés & synthèse exécutive',
    snapshot.meta.comparisonRange
      ? `Comparaison active avec la période précédente (${snapshot.meta.comparisonRange.from} → ${snapshot.meta.comparisonRange.to})`
      : 'Données propriétaires collectées après consentement analytique'
  );

  const m = snapshot.overview.metrics;
  const d = snapshot.overview.deltas || {};
  const leadsTotal = snapshot.overview.leads.clientLeads + snapshot.overview.leads.auditRequests;

  const cards: Array<{ label: string; value: string; delta?: number | null; invert?: boolean; accent?: boolean }> = [
    { label: 'Visiteurs uniques', value: fmtNumberFr(m.visitors), delta: d.visitors },
    { label: 'Sessions', value: fmtNumberFr(m.sessions), delta: d.sessions },
    { label: 'Pages vues', value: fmtNumberFr(m.pageViews), delta: d.pageViews },
    { label: 'Durée moyenne', value: fmtDurationFr(m.avgDurationSec), delta: d.avgDurationSec },
    { label: 'Sessions engagées', value: fmtPctFr(m.engagementRate), delta: d.engagementRate },
    { label: 'Taux de rebond', value: fmtPctFr(m.bounceRate), delta: d.bounceRate, invert: true },
    { label: 'Taux conversion', value: fmtPctFr(m.conversionRate), delta: d.conversionRate, accent: true },
    { label: 'Leads (CRM)', value: fmtNumberFr(leadsTotal), accent: true },
    { label: 'Trafic organique', value: fmtNumberFr(m.organicSessions), delta: d.organicSessions },
    { label: 'Intentions contact', value: fmtNumberFr(m.intents), delta: d.intents }
  ];

  const cols = 5;
  const gap = 7;
  const cardW = (CONTENT_W - gap * (cols - 1)) / cols;
  const cardH = 62;

  ensureSpace(doc, cardH * 2 + gap + 10);
  const startY = doc.y;

  cards.forEach((c, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = MARGIN_X + col * (cardW + gap);
    const y = startY + row * (cardH + gap);

    doc.roundedRect(x, y, cardW, cardH, 7).fillAndStroke(COLORS.white, c.accent ? COLORS.mintBorder : COLORS.border);
    if (c.accent) {
      doc.rect(x + 8, y, cardW - 16, 2).fill(COLORS.mint);
    }

    doc
      .font(FONT.sansMed)
      .fontSize(7)
      .fillColor(COLORS.textSecondary)
      .text(fitText(doc, c.label, cardW - 14), x + 7, y + 9, { width: cardW - 14, lineBreak: false });

    doc
      .font(FONT.mono)
      .fontSize(13.5)
      .fillColor(COLORS.ink)
      .text(fitText(doc, c.value, cardW - 14), x + 7, y + 23, { width: cardW - 14, lineBreak: false });

    if (snapshot.meta.compare && c.delta !== undefined) {
      if (c.delta === null) {
        doc.font(FONT.sans).fontSize(6.5).fillColor(COLORS.muted).text('pas de comparaison', x + 7, y + 45, {
          width: cardW - 14,
          lineBreak: false
        });
      } else if (c.delta === 0) {
        doc.font(FONT.sans).fontSize(6.8).fillColor(COLORS.textSecondary).text('stable (0 %)', x + 7, y + 45, {
          width: cardW - 14,
          lineBreak: false
        });
      } else {
        const good = c.invert ? c.delta < 0 : c.delta > 0;
        const sign = c.delta > 0 ? '+' : '';
        doc
          .font(FONT.sansSemi)
          .fontSize(7)
          .fillColor(good ? COLORS.deep : COLORS.danger)
          .text(`${sign}${c.delta} %`, x + 7, y + 45, { width: cardW - 14, lineBreak: false });
      }
    }
  });

  doc.y = startY + cardH * 2 + gap + 12;

  // Executive insights callout (wrapped dynamically so zero text is clipped)
  const insights = snapshot.overview.insights;
  doc.font(FONT.sans).fontSize(8);
  const bulletHeights = insights.map((b) => Math.max(13, doc.heightOfString(b, { width: CONTENT_W - 36, lineGap: 1.5 }) + 4));
  const totalBulletsH = bulletHeights.reduce((a, b) => a + b, 0);
  const boxH = 26 + totalBulletsH + 8;
  ensureSpace(doc, boxH + 10);
  const bx = MARGIN_X;
  const by = doc.y;
  doc.roundedRect(bx, by, CONTENT_W, boxH, 7).fillAndStroke(COLORS.mintPale, COLORS.mintBorder);
  doc.rect(bx, by + 6, 3, boxH - 12).fill(COLORS.deep);
  doc.font(FONT.displaySemi).fontSize(9.5).fillColor(COLORS.deep).text('Lecture exécutive', bx + 12, by + 9, {
    lineBreak: false
  });
  let iy = by + 25;
  insights.forEach((bullet, idx) => {
    doc.circle(bx + 15, iy + 4.5, 1.8).fill(COLORS.deep);
    doc
      .font(FONT.sans)
      .fontSize(8)
      .fillColor(COLORS.ink)
      .text(bullet, bx + 22, iy, { width: CONTENT_W - 36, lineGap: 1.5 });
    iy += bulletHeights[idx];
  });
  doc.y = by + boxH + 12;

  // Trend chart or clean empty-state card
  if (m.sessions === 0) {
    ensureSpace(doc, 66);
    const ey = doc.y;
    doc.roundedRect(MARGIN_X, ey, CONTENT_W, 56, 8).fillAndStroke(COLORS.canvas, COLORS.border);
    doc.font(FONT.displaySemi).fontSize(10).fillColor(COLORS.ink).text('Aucune session suivie sur cette période', MARGIN_X + 14, ey + 12, {
      lineBreak: false
    });
    doc
      .font(FONT.sans)
      .fontSize(8.2)
      .fillColor(COLORS.textSecondary)
      .text(
        'Les visites sont enregistrées uniquement après acceptation des cookies analytiques par le visiteur.',
        MARGIN_X + 14,
        ey + 29,
        { width: CONTENT_W - 28 }
      );
    doc.y = ey + 66;
    return;
  }

  drawTrendChartCard(doc, snapshot);
  drawAcquisitionAndLanding(doc, snapshot);
}

function drawTrendChartCard(doc: PDFKit.PDFDocument, snapshot: BehaviorExportSnapshot) {
  const trend = snapshot.overview.trend;
  if (!trend.length) return;
  const cardH = 148;
  ensureSpace(doc, cardH + 10);
  const x = MARGIN_X;
  const y = doc.y;

  doc.roundedRect(x, y, CONTENT_W, cardH, 8).fillAndStroke(COLORS.white, COLORS.border);
  doc.font(FONT.displaySemi).fontSize(10).fillColor(COLORS.ink).text('Tendance journalière (UTC)', x + 12, y + 10, {
    lineBreak: false
  });
  doc.font(FONT.sans).fontSize(7.5).fillColor(COLORS.textSecondary).text('Pages vues et sessions par jour', x + 150, y + 12, {
    lineBreak: false
  });

  // Legend top right
  const legX = x + CONTENT_W - 150;
  doc.moveTo(legX, y + 15).lineTo(legX + 14, y + 15).lineWidth(1.8).strokeColor(COLORS.deep).stroke();
  doc.font(FONT.sans).fontSize(7.5).fillColor(COLORS.textSecondary).text('Pages vues', legX + 18, y + 11, { lineBreak: false });
  doc
    .save()
    .moveTo(legX + 76, y + 15)
    .lineTo(legX + 90, y + 15)
    .lineWidth(1.5)
    .dash(3, { space: 2 })
    .strokeColor(COLORS.mint)
    .stroke()
    .restore();
  doc.font(FONT.sans).fontSize(7.5).fillColor(COLORS.textSecondary).text('Sessions', legX + 94, y + 11, { lineBreak: false });

  const plotX = x + 36;
  const plotY = y + 32;
  const plotW = CONTENT_W - 50;
  const plotH = 88;
  const maxVal = Math.max(1, ...trend.map((t) => Math.max(t.pageViews, t.sessions)));

  // Horizontal gridlines + Y ticks
  for (const frac of [0, 0.5, 1]) {
    const gy = plotY + plotH - frac * plotH;
    doc.moveTo(plotX, gy).lineTo(plotX + plotW, gy).lineWidth(0.6).strokeColor(COLORS.grid).stroke();
    const tick = Math.round(maxVal * frac);
    doc
      .font(FONT.mono)
      .fontSize(6.8)
      .fillColor(COLORS.muted)
      .text(String(tick), x + 6, gy - 4, { width: 26, align: 'right', lineBreak: false });
  }

  const px = (i: number) => (trend.length > 1 ? plotX + (i / (trend.length - 1)) * plotW : plotX + plotW / 2);
  const py = (v: number) => plotY + plotH - (v / maxVal) * plotH;

  // Mint area polygon for pageViews
  doc.save();
  doc.moveTo(px(0), plotY + plotH);
  trend.forEach((t, i) => doc.lineTo(px(i), py(t.pageViews)));
  doc.lineTo(px(trend.length - 1), plotY + plotH);
  doc.closePath();
  doc.fillOpacity(0.18).fill(COLORS.mint);
  doc.restore();

  // Primary line: pageViews (#276A3C)
  doc.save();
  trend.forEach((t, i) => {
    if (i === 0) doc.moveTo(px(i), py(t.pageViews));
    else doc.lineTo(px(i), py(t.pageViews));
  });
  doc.lineWidth(1.8).strokeColor(COLORS.deep).stroke();
  doc.restore();

  // Secondary dashed line: sessions (#92CC64)
  doc.save();
  trend.forEach((t, i) => {
    if (i === 0) doc.moveTo(px(i), py(t.sessions));
    else doc.lineTo(px(i), py(t.sessions));
  });
  doc.lineWidth(1.4).dash(4, { space: 3 }).strokeColor(COLORS.mint).stroke();
  doc.restore();

  // X-axis date labels
  doc.font(FONT.mono).fontSize(7).fillColor(COLORS.muted);
  doc.text(trend[0].date, plotX, plotY + plotH + 6, { lineBreak: false });
  if (trend.length > 2) {
    const mid = trend[Math.floor(trend.length / 2)];
    doc.text(mid.date, plotX + plotW / 2 - 22, plotY + plotH + 6, { lineBreak: false });
  }
  doc.text(trend[trend.length - 1].date, plotX + plotW - 44, plotY + plotH + 6, {
    width: 44,
    align: 'right',
    lineBreak: false
  });

  doc.y = y + cardH + 12;
}

function drawAcquisitionAndLanding(doc: PDFKit.PDFDocument, snapshot: BehaviorExportSnapshot) {
  const sources = snapshot.overview.sources.slice(0, 6);
  const devices = snapshot.overview.devices;
  const browsers = snapshot.overview.browsers.slice(0, 4);
  const rowsCount = Math.max(sources.length, devices.length + (browsers.length ? 2 : 0), 1);
  const boxH = 34 + rowsCount * 20 + 10;

  ensureSpace(doc, boxH + 12);
  const y = doc.y;
  const colW = (CONTENT_W - 10) / 2;

  // Left card: Sources de trafic
  doc.roundedRect(MARGIN_X, y, colW, boxH, 8).fillAndStroke(COLORS.white, COLORS.border);
  doc.font(FONT.displaySemi).fontSize(10).fillColor(COLORS.ink).text('Sources de trafic', MARGIN_X + 12, y + 10, {
    lineBreak: false
  });
  let sy = y + 32;
  const maxSrc = sources[0]?.sessions || 1;
  for (const s of sources) {
    const label = SOURCE_LABEL[s.source] || s.source;
    doc.font(FONT.sans).fontSize(8).fillColor(COLORS.ink).text(fitText(doc, label, 84), MARGIN_X + 12, sy, {
      width: 84,
      lineBreak: false
    });
    drawHorizontalBar(doc, MARGIN_X + 100, sy + 3, 76, 5, s.sessions / maxSrc, COLORS.mint);
    doc
      .font(FONT.mono)
      .fontSize(7.5)
      .fillColor(COLORS.textSecondary)
      .text(`${s.sessions} (${fmtPctFr(s.share)})`, MARGIN_X + 182, sy, {
        width: colW - 194,
        align: 'right',
        lineBreak: false
      });
    sy += 20;
  }

  // Right card: Appareils & Navigateurs
  const rx = MARGIN_X + colW + 10;
  doc.roundedRect(rx, y, colW, boxH, 8).fillAndStroke(COLORS.white, COLORS.border);
  doc.font(FONT.displaySemi).fontSize(10).fillColor(COLORS.ink).text('Appareils & Navigateurs', rx + 12, y + 10, {
    lineBreak: false
  });
  let dy = y + 32;
  const maxDev = devices[0]?.sessions || 1;
  for (const dv of devices) {
    const label = DEVICE_LABEL[dv.device] || dv.device;
    doc.font(FONT.sans).fontSize(8).fillColor(COLORS.ink).text(fitText(doc, label, 72), rx + 12, dy, {
      width: 72,
      lineBreak: false
    });
    drawHorizontalBar(doc, rx + 88, dy + 3, 84, 5, dv.sessions / maxDev, COLORS.deep);
    doc
      .font(FONT.mono)
      .fontSize(7.5)
      .fillColor(COLORS.textSecondary)
      .text(`${dv.sessions} (${fmtPctFr(dv.share)})`, rx + 176, dy, {
        width: colW - 188,
        align: 'right',
        lineBreak: false
      });
    dy += 20;
  }
  if (browsers.length) {
    const browserSummary = browsers.map((b) => `${b.browser} ${fmtPctFr(b.share)}`).join(' · ');
    doc
      .font(FONT.sans)
      .fontSize(7.2)
      .fillColor(COLORS.muted)
      .text(fitText(doc, `Navigateurs : ${browserSummary}`, colW - 24), rx + 12, dy + 4, {
        width: colW - 24,
        lineBreak: false
      });
  }

  doc.y = y + boxH + 14;

  // Top landing pages quick table
  if (snapshot.overview.topLandingPages.length > 0) {
    drawSectionHeading(doc, 'Acquisition', 'Principales pages d’entrée', 'Où commencent les sessions et lesquelles génèrent des demandes');
    drawStyledTable(
      doc,
      [
        { header: 'Page d’entrée', width: 220, mono: true },
        { header: 'Titre', width: 155 },
        { header: 'Sessions', width: 52, align: 'right', mono: true },
        { header: 'Conv.', width: 44, align: 'right', mono: true },
        { header: 'Taux', width: 52.28, align: 'right', mono: true }
      ],
      snapshot.overview.topLandingPages.map((p) => [
        p.path,
        p.title || '—',
        fmtNumberFr(p.sessions),
        fmtNumberFr(p.conversions),
        fmtPctFr(p.conversionRate)
      ])
    );
  }
}

function drawPagesSection(doc: PDFKit.PDFDocument, snapshot: BehaviorExportSnapshot) {
  const maxPagesInPdf = 50;
  const rows = snapshot.pages.slice(0, maxPagesInPdf);
  drawSectionHeading(
    doc,
    'Contenu & SEO',
    'Performance des pages',
    `Classement par pages vues (${snapshot.pages.length} page(s) au catalogue${snapshot.pages.length > maxPagesInPdf ? `, Top ${maxPagesInPdf} affichées ici` : ''})`
  );

  drawStyledTable(
    doc,
    [
      { header: 'URL', width: 158, mono: true },
      { header: 'Type', width: 56 },
      { header: 'Mot-clé', width: 98 },
      { header: 'Vues', width: 42, align: 'right', mono: true },
      { header: 'Sess.', width: 42, align: 'right', mono: true },
      { header: 'Engag.', width: 47, align: 'right', mono: true },
      { header: 'CTA', width: 36, align: 'right', mono: true },
      { header: 'Conv.', width: 44.28, align: 'right', mono: true }
    ],
    rows.map((p) => [
      p.path,
      PAGE_TYPE_LABEL[p.pageType] || p.pageType,
      p.keyword || '—',
      fmtNumberFr(p.pageViews),
      fmtNumberFr(p.sessions),
      p.sessions ? fmtPctFr(p.engagementRate) : '—',
      fmtNumberFr(p.ctaClicks),
      fmtNumberFr(p.conversions)
    ])
  );

  if (snapshot.pages.length > maxPagesInPdf) {
    ensureSpace(doc, 18);
    doc
      .font(FONT.sans)
      .fontSize(7.5)
      .fillColor(COLORS.deep)
      .text(
        `Catalogue complet (${snapshot.pages.length} pages) disponible dans l’onglet 03_Pages du fichier Excel joint.`,
        MARGIN_X,
        doc.y - 4
      );
    doc.y += 10;
  }
}

function drawFunnelsSection(doc: PDFKit.PDFDocument, snapshot: BehaviorExportSnapshot) {
  drawSectionHeading(
    doc,
    'Entonnoirs',
    'Funnels de conversion',
    'Étapes séquentielles évaluées au sein d’une même session'
  );

  if (snapshot.funnels.length === 0) {
    drawStyledTable(doc, [{ header: 'Funnels', width: CONTENT_W }], [], 'Aucun funnel configuré dans l’administration.');
    return;
  }

  for (const f of snapshot.funnels) {
    const cardH = 38 + f.steps.length * 26 + 8;
    ensureSpace(doc, cardH + 10);
    const y = doc.y;
    doc.roundedRect(MARGIN_X, y, CONTENT_W, cardH, 8).fillAndStroke(COLORS.white, COLORS.border);

    doc.font(FONT.displaySemi).fontSize(10).fillColor(COLORS.ink).text(fitText(doc, f.name, 340), MARGIN_X + 12, y + 10, {
      lineBreak: false
    });
    // Overall rate badge
    doc.roundedRect(MARGIN_X + CONTENT_W - 140, y + 8, 128, 18, 9).fill(COLORS.mintSoft);
    doc
      .font(FONT.sansSemi)
      .fontSize(7.5)
      .fillColor(COLORS.deep)
      .text(`Conversion globale : ${fmtPctFr(f.overallRate)}`, MARGIN_X + CONTENT_W - 134, y + 13, {
        width: 116,
        align: 'center',
        lineBreak: false
      });

    let sy = y + 36;
    const baseSessions = f.steps[0]?.sessions || 1;
    f.steps.forEach((s, idx) => {
      const label =
        s.label ||
        (s.type === 'event'
          ? EVENT_LABEL[s.value] || s.value
          : `Page ${s.match === 'prefix' ? 'commençant par ' : ''}${s.value}`);
      doc.font(FONT.mono).fontSize(7.5).fillColor(COLORS.muted).text(`${idx + 1}.`, MARGIN_X + 12, sy + 2, {
        lineBreak: false
      });
      doc.font(FONT.sansMed).fontSize(8.2).fillColor(COLORS.ink).text(fitText(doc, label, 180), MARGIN_X + 28, sy + 1, {
        width: 180,
        lineBreak: false
      });
      drawHorizontalBar(doc, MARGIN_X + 214, sy + 4, 150, 6, s.sessions / baseSessions, COLORS.mint);
      doc
        .font(FONT.mono)
        .fontSize(7.8)
        .fillColor(COLORS.ink)
        .text(`${fmtNumberFr(s.sessions)} (${fmtPctFr(s.fromStart)})`, MARGIN_X + 372, sy + 1, {
          width: 78,
          align: 'right',
          lineBreak: false
        });
      if (idx > 0 && s.dropOff > 0) {
        doc
          .font(FONT.sans)
          .fontSize(7.2)
          .fillColor(COLORS.danger)
          .text(`-${s.dropOff} aband.`, MARGIN_X + 454, sy + 1.5, {
            width: 58,
            align: 'right',
            lineBreak: false
          });
      }
      sy += 26;
    });

    doc.y = y + cardH + 10;
  }
}

function drawJourneysSection(doc: PDFKit.PDFDocument, snapshot: BehaviorExportSnapshot) {
  drawSectionHeading(
    doc,
    'Navigation',
    'Parcours utilisateurs & transitions',
    'Séquences de pages les plus fréquentes et principaux passages page à page'
  );

  drawStyledTable(
    doc,
    [
      { header: 'Parcours (4 premières pages)', width: 345, mono: true },
      { header: 'Sessions', width: 60, align: 'right', mono: true },
      { header: 'Converties', width: 58, align: 'right', mono: true },
      { header: 'Taux conv.', width: 60.28, align: 'right', mono: true }
    ],
    snapshot.journeys.paths.slice(0, 12).map((p) => [
      p.pages.join(' → '),
      fmtNumberFr(p.sessions),
      fmtNumberFr(p.converted),
      fmtPctFr(p.conversionRate)
    ]),
    'Aucun parcours multi-pages enregistré sur cette période.'
  );

  if (snapshot.journeys.transitions.length > 0) {
    drawStyledTable(
      doc,
      [
        { header: 'Page source', width: 225, mono: true },
        { header: 'Page suivante', width: 225, mono: true },
        { header: 'Passages', width: 73.28, align: 'right', mono: true }
      ],
      snapshot.journeys.transitions.slice(0, 12).map((t) => [t.from, t.to, fmtNumberFr(t.count)])
    );
  }
}

function drawHeatmapsSection(doc: PDFKit.PDFDocument, snapshot: BehaviorExportSnapshot) {
  drawSectionHeading(
    doc,
    'Attention & Clics',
    'Heatmaps, profondeur de défilement & sections vues',
    'Mesures d’engagement in-page sur les pages les plus consultées'
  );

  if (snapshot.heatmaps.length === 0) {
    drawStyledTable(doc, [{ header: 'Heatmaps', width: CONTENT_W }], [], 'Aucune page avec trafic suivi sur cette période.');
    return;
  }

  for (const h of snapshot.heatmaps) {
    const clicks = h.clickTargets.slice(0, 5);
    const secs = h.sectionsSeen.slice(0, 4);
    const boxH = 98 + Math.max(clicks.length, secs.length, 1) * 15;
    ensureSpace(doc, boxH + 10);
    const y = doc.y;

    doc.roundedRect(MARGIN_X, y, CONTENT_W, boxH, 8).fillAndStroke(COLORS.white, COLORS.border);
    doc
      .font(FONT.displaySemi)
      .fontSize(9.5)
      .fillColor(COLORS.ink)
      .text(fitText(doc, h.title ? `${h.title} (${h.path})` : h.path, 410), MARGIN_X + 12, y + 10, {
        lineBreak: false
      });
    doc
      .font(FONT.mono)
      .fontSize(8)
      .fillColor(COLORS.deep)
      .text(`${fmtNumberFr(h.views)} vues`, MARGIN_X + CONTENT_W - 92, y + 11, {
        width: 80,
        align: 'right',
        lineBreak: false
      });

    // Scroll depth 4 columns
    doc.font(FONT.sansSemi).fontSize(7.5).fillColor(COLORS.textSecondary).text('Profondeur de défilement', MARGIN_X + 12, y + 30, {
      lineBreak: false
    });
    const stepW = (CONTENT_W - 24 - 24) / 4;
    h.scroll.steps.forEach((s, idx) => {
      const sx = MARGIN_X + 12 + idx * (stepW + 8);
      const sy = y + 43;
      doc.font(FONT.mono).fontSize(7.5).fillColor(COLORS.ink).text(`${s.step} %`, sx, sy, { lineBreak: false });
      doc
        .font(FONT.mono)
        .fontSize(7.5)
        .fillColor(COLORS.deep)
        .text(fmtPctFr(s.rate), sx + stepW - 42, sy, { width: 42, align: 'right', lineBreak: false });
      drawHorizontalBar(doc, sx, sy + 11, stepW, 5, s.rate / 100, COLORS.mint);
    });

    // Clicks left + Sections right
    const detailY = y + 72;
    const halfW = (CONTENT_W - 36) / 2;
    doc.font(FONT.sansSemi).fontSize(7.5).fillColor(COLORS.textSecondary).text('Clics par élément', MARGIN_X + 12, detailY, {
      lineBreak: false
    });
    doc.font(FONT.sansSemi).fontSize(7.5).fillColor(COLORS.textSecondary).text('Sections vues (>= 50 %)', MARGIN_X + 24 + halfW, detailY, {
      lineBreak: false
    });

    let cy = detailY + 13;
    if (clicks.length === 0) {
      doc.font(FONT.sans).fontSize(7.5).fillColor(COLORS.muted).text('Aucun clic suivi', MARGIN_X + 12, cy, { lineBreak: false });
    } else {
      for (const c of clicks) {
        doc
          .font(FONT.sans)
          .fontSize(7.5)
          .fillColor(COLORS.ink)
          .text(fitText(doc, `${EVENT_LABEL[c.event] || c.event} · ${c.label}`, halfW - 58), MARGIN_X + 12, cy, {
            width: halfW - 58,
            lineBreak: false
          });
        doc
          .font(FONT.mono)
          .fontSize(7.5)
          .fillColor(COLORS.deep)
          .text(`${c.perHundredViews}/100`, MARGIN_X + 12 + halfW - 52, cy, { width: 52, align: 'right', lineBreak: false });
        cy += 14;
      }
    }

    let secY = detailY + 13;
    if (secs.length === 0) {
      doc.font(FONT.sans).fontSize(7.5).fillColor(COLORS.muted).text('Aucune section identifiée', MARGIN_X + 24 + halfW, secY, {
        lineBreak: false
      });
    } else {
      for (const sc of secs) {
        doc
          .font(FONT.mono)
          .fontSize(7.5)
          .fillColor(COLORS.ink)
          .text(fitText(doc, `#${sc.section}`, halfW - 50), MARGIN_X + 24 + halfW, secY, {
            width: halfW - 50,
            lineBreak: false
          });
        doc
          .font(FONT.mono)
          .fontSize(7.5)
          .fillColor(COLORS.deep)
          .text(fmtPctFr(sc.rate), MARGIN_X + 24 + halfW * 2 - 44, secY, { width: 44, align: 'right', lineBreak: false });
        secY += 14;
      }
    }

    doc.y = y + boxH + 10;
  }
}

function drawEventsAndConversionsSection(doc: PDFKit.PDFDocument, snapshot: BehaviorExportSnapshot, showEvents: boolean, showConversions: boolean) {
  if (showEvents) {
    drawSectionHeading(
      doc,
      'Interactions',
      'Événements suivis',
      'Volume d’interactions et contribution au taux de conversion'
    );
    drawStyledTable(
      doc,
      [
        { header: 'Événement', width: 132 },
        { header: 'Type', width: 66 },
        { header: 'Occurr.', width: 50, align: 'right', mono: true },
        { header: 'Visit.', width: 44, align: 'right', mono: true },
        { header: 'Page principale', width: 162, mono: true },
        { header: 'Contrib.', width: 69.28, align: 'right', mono: true }
      ],
      snapshot.events.slice(0, 20).map((e) => [
        EVENT_LABEL[e.name] || e.name,
        EVENT_KIND_LABEL[e.kind] || e.kind,
        fmtNumberFr(e.count),
        fmtNumberFr(e.visitors),
        e.topPages[0]?.path || '—',
        fmtPctFr(e.conversionContribution)
      ])
    );
  }

  if (showConversions) {
    drawSectionHeading(
      doc,
      'Résultats commerciaux',
      'Conversions, intentions & attribution CRM',
      'Demandes confirmées par le serveur et signaux d’intention (WhatsApp, e-mail, téléphone)'
    );

    const tileW = (CONTENT_W - 21) / 4;
    ensureSpace(doc, 58);
    const ty = doc.y;
    const convTiles = [
      { label: 'Formulaires commencés', val: fmtNumberFr(snapshot.conversions.starts) },
      { label: 'Envois tentés', val: fmtNumberFr(snapshot.conversions.attempts) },
      { label: 'Demandes confirmées', val: fmtNumberFr(snapshot.conversions.successes), accent: true },
      { label: 'Taux de conversion', val: fmtPctFr(snapshot.conversions.conversionRate), accent: true }
    ];
    convTiles.forEach((t, idx) => {
      const tx = MARGIN_X + idx * (tileW + 7);
      doc.roundedRect(tx, ty, tileW, 48, 7).fillAndStroke(COLORS.white, t.accent ? COLORS.mintBorder : COLORS.border);
      doc.font(FONT.sansMed).fontSize(7.2).fillColor(COLORS.textSecondary).text(fitText(doc, t.label, tileW - 14), tx + 8, ty + 9, {
        lineBreak: false
      });
      doc.font(FONT.mono).fontSize(13).fillColor(t.accent ? COLORS.deep : COLORS.ink).text(t.val, tx + 8, ty + 23, {
        lineBreak: false
      });
    });
    doc.y = ty + 58;

    drawStyledTable(
      doc,
      [
        { header: 'Date (UTC)', width: 92, mono: true },
        { header: 'Service', width: 120 },
        { header: 'Page d’entrée', width: 138, mono: true },
        { header: 'Source / UTM', width: 76 },
        { header: 'Statut', width: 52 },
        { header: 'Suivi', width: 45.28, align: 'center' }
      ],
      snapshot.conversions.leads.slice(0, 20).map((l) => [
        fmtDateShortFr(l.createdAt),
        l.serviceInterest,
        l.landingPage || '—',
        l.utmSource || l.referrer || '—',
        l.status,
        l.tracked ? 'Oui' : 'Non'
      ]),
      'Aucun lead CRM enregistré sur cette période.'
    );
  }
}

function drawSessionsSection(doc: PDFKit.PDFDocument, snapshot: BehaviorExportSnapshot) {
  drawSectionHeading(
    doc,
    'Sessions',
    'Échantillon des sessions récentes',
    snapshot.meta.totalSessions > 15
      ? `15 premières sessions affichées sur ${fmtNumberFr(snapshot.meta.totalSessions)} (liste complète dans l’onglet 04_Sessions de l’Excel)`
      : `${fmtNumberFr(snapshot.meta.totalSessions)} session(s) enregistrée(s)`
  );

  drawStyledTable(
    doc,
    [
      { header: 'Date (UTC)', width: 88, mono: true },
      { header: 'Page d’entrée', width: 155, mono: true },
      { header: 'Source', width: 84 },
      { header: 'Appareil', width: 64 },
      { header: 'Durée', width: 48, align: 'right', mono: true },
      { header: 'Pages', width: 34, align: 'right', mono: true },
      { header: 'Résultat', width: 50.28 }
    ],
    snapshot.sessions.slice(0, 15).map((s) => [
      fmtDateShortFr(s.start),
      s.entryPage,
      SOURCE_LABEL[s.source] || s.source,
      DEVICE_LABEL[s.device] || s.device,
      fmtDurationFr(s.durationSec),
      fmtNumberFr(s.pageViews),
      s.converted ? 'Conversion' : s.intents > 0 ? 'Intention' : s.engaged ? 'Engagée' : 'Rebond'
    ]),
    'Aucune session suivie sur cette période.'
  );
}

function drawMethodologyBox(doc: PDFKit.PDFDocument, snapshot: BehaviorExportSnapshot) {
  const boxH = 68;
  ensureSpace(doc, boxH + 10);
  const y = doc.y;
  doc.roundedRect(MARGIN_X, y, CONTENT_W, boxH, 7).fillAndStroke(COLORS.canvas, COLORS.border);
  doc.font(FONT.displaySemi).fontSize(9).fillColor(COLORS.ink).text('Méthodologie & Conformité RGPD / CNDP', MARGIN_X + 12, y + 9, {
    lineBreak: false
  });
  const text =
    `Suivi strictement déclenché après consentement analytique. Rétention des événements : ${snapshot.meta.settings.retentionDays} jours. ` +
    `Session engagée à partir de ${snapshot.meta.settings.engagedSeconds} s, >= 2 pages vues, conversion confirmée ou lecture d’article. ` +
    `Aucune adresse IP brute ni donnée personnelle de formulaire n’est stockée ou exportée dans ce rapport.` +
    (snapshot.meta.truncated ? ' Attention : volume supérieur à 250 000 événements (échantillon tronqué).' : '');
  doc.font(FONT.sans).fontSize(7.6).fillColor(COLORS.textSecondary).text(text, MARGIN_X + 12, y + 23, {
    width: CONTENT_W - 24,
    lineGap: 2
  });
  doc.y = y + boxH + 6;
}

function applyRunningHeaderAndFooter(doc: PDFKit.PDFDocument, snapshot: BehaviorExportSnapshot, logoPath: string) {
  const range = doc.bufferedPageRange();
  const totalPages = range.count;
  for (let i = 0; i < totalPages; i++) {
    doc.switchToPage(range.start + i);
    // Clear page margins temporarily so header/footer text never triggers auto-pagination
    doc.page.margins.top = 0;
    doc.page.margins.bottom = 0;
    const pageNum = i + 1;

    // Pages 2..N get a crisp running header
    if (pageNum > 1) {
      doc.image(logoPath, MARGIN_X, 16, { fit: [14, 14] });
      doc
        .font(FONT.displaySemi)
        .fontSize(8)
        .fillColor(COLORS.ink)
        .text('Y.CHOURAICHI', MARGIN_X + 20, 18.5, { lineBreak: false });
      doc
        .font(FONT.sans)
        .fontSize(7.5)
        .fillColor(COLORS.textSecondary)
        .text('Analytics & Behavior', MARGIN_X + 86, 19, { lineBreak: false });
      const dateStr = `${snapshot.meta.from} → ${snapshot.meta.to}`;
      doc.font(FONT.mono).fontSize(7.5).fillColor(COLORS.muted);
      const dw = doc.widthOfString(dateStr);
      doc.text(dateStr, MARGIN_X + CONTENT_W - dw, 19, { lineBreak: false });
      doc
        .moveTo(MARGIN_X, 36)
        .lineTo(MARGIN_X + CONTENT_W, 36)
        .lineWidth(0.6)
        .strokeColor(COLORS.border)
        .stroke();
    }

    // All pages get the running footer
    const footY = PAGE_H - 36;
    doc
      .moveTo(MARGIN_X, footY)
      .lineTo(MARGIN_X + CONTENT_W, footY)
      .lineWidth(0.6)
      .strokeColor(COLORS.border)
      .stroke();
    doc
      .font(FONT.sans)
      .fontSize(7.2)
      .fillColor(COLORS.muted)
      .text(
        'Confidentiel · Données propriétaires consenties (RGPD / CNDP) · www.yassinechouraichi.com',
        MARGIN_X,
        footY + 8,
        { lineBreak: false }
      );
    const pageLabel = `Page ${pageNum} / ${totalPages}`;
    doc.font(FONT.mono).fontSize(7.5).fillColor(COLORS.deep);
    const pw = doc.widthOfString(pageLabel);
    doc.text(pageLabel, MARGIN_X + CONTENT_W - pw, footY + 8, { lineBreak: false });
  }
}

export async function buildBehaviorPdfBuffer(snapshot: BehaviorExportSnapshot): Promise<Buffer> {
  const { logoPath, fonts } = resolveBrandAssets();

  const doc = new PDFDocument({
    size: 'A4',
    margin: MARGIN_X,
    bufferPages: true,
    autoFirstPage: true,
    info: {
      Title: `Y.CHOURAICHI — Rapport Analytics & Behavior (${snapshot.meta.from} au ${snapshot.meta.to})`,
      Author: 'Y.CHOURAICHI — SEO & Web Engineering',
      Subject: 'Rapport analytique et comportement utilisateurs',
      Creator: 'Y.CHOURAICHI Portfolio Analytics Engine'
    }
  });

  for (const [name, fp] of Object.entries(fonts)) {
    doc.registerFont(name, fp);
  }

  const chunks: Buffer[] = [];
  const done = new Promise<Buffer>((resolve, reject) => {
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });

  const sections = new Set<ExportSection>(snapshot.meta.sections);

  drawMasthead(doc, snapshot, logoPath);

  if (sections.has('overview')) {
    drawOverviewSection(doc, snapshot);
  }
  if (sections.has('pages')) {
    drawPagesSection(doc, snapshot);
  }
  if (sections.has('funnels')) {
    drawFunnelsSection(doc, snapshot);
  }
  if (sections.has('journeys')) {
    drawJourneysSection(doc, snapshot);
  }
  if (sections.has('heatmaps')) {
    drawHeatmapsSection(doc, snapshot);
  }
  if (sections.has('events') || sections.has('conversions')) {
    drawEventsAndConversionsSection(doc, snapshot, sections.has('events'), sections.has('conversions'));
  }
  if (sections.has('sessions')) {
    drawSessionsSection(doc, snapshot);
  }

  drawMethodologyBox(doc, snapshot);
  applyRunningHeaderAndFooter(doc, snapshot, logoPath);

  doc.end();
  return done;
}
