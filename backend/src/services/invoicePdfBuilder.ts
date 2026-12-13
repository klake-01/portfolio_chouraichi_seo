/**
 * Executive Branded Invoice & Quote PDF Generator (PDFKit).
 * Uses DESIGN.md tokens (#92CC64, #276A3C, #171B19, #FAFAF8, #E8EAE5),
 * official YC logo (logo-mark.png), SIL OFL fonts (Plus Jakarta Sans, Inter, JetBrains Mono),
 * multi-page overflow handling, bilingual FR/EN labels, and embedded PNG E-Signature Certificate.
 */
import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';
import { formatInvoiceMoney } from '../utils/invoiceMath.js';
import { decodeValidatedSignaturePng } from '../utils/invoiceValidation.js';

const BRAND_DIR = path.resolve(__dirname, '../assets/brand');

const COLORS = {
  mint: '#92CC64',
  mintSoft: '#EBF6E4',
  mintPale: '#F4FAF0',
  mintBorder: '#C8E5B4',
  deep: '#276A3C',
  obsidian: '#171B19',
  ink: '#171916',
  textSecondary: '#525650',
  muted: '#72776E',
  canvas: '#FAFAF8',
  white: '#FFFFFF',
  border: '#E8EAE5',
  grid: '#EEF0EB',
  amber: '#8A5A00',
  amberBg: '#FFF6E5',
  danger: '#B42318',
  dangerBg: '#FEF3F2',
} as const;

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN_X = 38;
const CONTENT_W = PAGE_W - MARGIN_X * 2; // 519.28 pt
const CONTENT_BOTTOM = 772;

const FONT = {
  displaySemi: 'JakartaSemiBold',
  displayBold: 'JakartaBold',
  sans: 'InterRegular',
  sansMed: 'InterMedium',
  sansSemi: 'InterSemiBold',
  mono: 'JetBrainsMono',
} as const;

export interface InvoicePdfIssuer {
  businessName: string;
  tagline?: string | null;
  email: string;
  phone?: string | null;
  website?: string | null;
  addressLine1?: string | null;
  city?: string | null;
  country?: string | null;
  ice?: string | null;
  rc?: string | null;
  ifNumber?: string | null;
  patente?: string | null;
  bankName?: string | null;
  rib?: string | null;
  iban?: string | null;
  swift?: string | null;
  footerText?: string | null;
}

export interface InvoicePdfLine {
  title: string;
  description?: string | null;
  quantity: number;
  unit: string;
  unitPrice: number;
  discountPercent: number;
  lineTotal: number;
}

export interface InvoicePdfSignature {
  signerName: string;
  signerRole?: string | null;
  signerEmail?: string | null;
  signatureMode: 'DRAW' | 'TYPE';
  signatureDataUrl: string;
  documentHash: string;
  signedAt: string | Date;
}

export interface InvoicePdfData {
  invoiceNumber: string;
  docType: 'INVOICE' | 'QUOTE';
  status: 'DRAFT' | 'SENT' | 'SIGNED' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  language: 'fr' | 'en';
  currency: string;
  title?: string | null;
  clientName: string;
  clientCompany?: string | null;
  clientEmail: string;
  clientPhone?: string | null;
  clientAddress?: string | null;
  clientCity?: string | null;
  clientCountry?: string | null;
  clientTaxId?: string | null;
  issueDate: string | Date;
  dueDate: string | Date;
  subtotalHt: number;
  discountType: 'NONE' | 'PERCENT' | 'FIXED';
  discountValue: number;
  discountAmount: number;
  taxRate: number;
  taxAmount: number;
  totalTtc: number;
  depositPercent: number;
  depositAmount: number;
  paymentTerms?: string | null;
  notes?: string | null;
  issuer: InvoicePdfIssuer;
  items: InvoicePdfLine[];
  signature?: InvoicePdfSignature | null;
}

function resolveBrandAssets() {
  const logoPath = path.join(BRAND_DIR, 'logo-mark.png');
  const fonts: Record<string, string> = {
    [FONT.displaySemi]: path.join(BRAND_DIR, 'PlusJakartaSans-SemiBold.ttf'),
    [FONT.displayBold]: path.join(BRAND_DIR, 'PlusJakartaSans-Bold.ttf'),
    [FONT.sans]: path.join(BRAND_DIR, 'Inter-Regular.ttf'),
    [FONT.sansMed]: path.join(BRAND_DIR, 'Inter-Medium.ttf'),
    [FONT.sansSemi]: path.join(BRAND_DIR, 'Inter-SemiBold.ttf'),
    [FONT.mono]: path.join(BRAND_DIR, 'JetBrainsMono-Regular.ttf'),
  };
  return {
    logoPath: fs.existsSync(logoPath) ? logoPath : null,
    fonts,
  };
}

function fmtDate(value: string | Date, lang: 'fr' | 'en'): string {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    timeZone: 'UTC',
  }).format(d);
}

function fmtUtcTimestamp(value: string | Date, lang: 'fr' | 'en'): string {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  const iso = d.toISOString().replace('T', ' ').slice(0, 19);
  return lang === 'fr' ? `${iso} UTC` : `${iso} UTC`;
}

function statusMeta(status: InvoicePdfData['status'], lang: 'fr' | 'en') {
  const isFr = lang === 'fr';
  switch (status) {
    case 'SIGNED':
      return { label: isFr ? 'SIGNÉ' : 'SIGNED', bg: COLORS.mintSoft, fg: COLORS.deep };
    case 'PAID':
      return { label: isFr ? 'PAYÉE' : 'PAID', bg: COLORS.mintSoft, fg: COLORS.deep };
    case 'SENT':
      return { label: isFr ? 'ENVOYÉ' : 'SENT', bg: COLORS.amberBg, fg: COLORS.amber };
    case 'OVERDUE':
      return { label: isFr ? 'EN RETARD' : 'OVERDUE', bg: COLORS.dangerBg, fg: COLORS.danger };
    case 'CANCELLED':
      return { label: isFr ? 'ANNULÉ' : 'CANCELLED', bg: COLORS.dangerBg, fg: COLORS.danger };
    case 'DRAFT':
    default:
      return { label: isFr ? 'BROUILLON' : 'DRAFT', bg: '#2A302C', fg: '#D4DCD1' };
  }
}

export async function buildInvoicePdfBuffer(data: InvoicePdfData): Promise<Buffer> {
  const isFr = data.language === 'fr';
  const assets = resolveBrandAssets();

  const doc = new PDFDocument({
    size: 'A4',
    margin: 0,
    bufferPages: true,
    info: {
      Title: `${data.invoiceNumber} — ${data.clientCompany || data.clientName}`,
      Author: data.issuer.businessName,
      Subject: data.docType === 'QUOTE' ? (isFr ? 'Devis Commercial' : 'Commercial Quote') : (isFr ? 'Facture' : 'Invoice'),
      Creator: 'Y.CHOURAICHI Invoice Engine',
    },
  });

  // Register embedded brand fonts if present
  for (const [name, fp] of Object.entries(assets.fonts)) {
    if (fs.existsSync(fp)) {
      doc.registerFont(name, fp);
    }
  }
  const hasBrandFonts = fs.existsSync(assets.fonts[FONT.sans]);
  const f = {
    displaySemi: hasBrandFonts ? FONT.displaySemi : 'Helvetica-Bold',
    displayBold: hasBrandFonts ? FONT.displayBold : 'Helvetica-Bold',
    sans: hasBrandFonts ? FONT.sans : 'Helvetica',
    sansMed: hasBrandFonts ? FONT.sansMed : 'Helvetica',
    sansSemi: hasBrandFonts ? FONT.sansSemi : 'Helvetica-Bold',
    mono: hasBrandFonts ? FONT.mono : 'Courier',
  };

  const chunks: Buffer[] = [];
  doc.on('data', (c: Buffer) => chunks.push(c));
  const endPromise = new Promise<Buffer>((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });

  const money = (v: number) => formatInvoiceMoney(v, data.currency, data.language);
  const docLabel = data.docType === 'QUOTE' ? (isFr ? 'DEVIS' : 'QUOTE') : (isFr ? 'FACTURE' : 'INVOICE');
  const st = statusMeta(data.status, data.language);

  // =========================================================================
  // 1. HEADER BANNER (Obsidian + Mint Accent)
  // =========================================================================
  const headerH = 112;
  doc.rect(0, 0, PAGE_W, headerH).fill(COLORS.obsidian);
  doc.rect(0, headerH - 4, PAGE_W, 4).fill(COLORS.mint);

  let leftX = MARGIN_X;
  if (assets.logoPath) {
    doc.image(assets.logoPath, MARGIN_X, 24, { fit: [36, 36] });
    leftX = MARGIN_X + 46;
  }

  doc
    .font(f.displayBold)
    .fontSize(15)
    .fillColor(COLORS.white)
    .text(data.issuer.businessName, leftX, 24, { width: 270 });

  if (data.issuer.tagline) {
    doc
      .font(f.sans)
      .fontSize(8.5)
      .fillColor('#B6C0B4')
      .text(data.issuer.tagline, leftX, 44, { width: 270 });
  }

  const issuerContact = [data.issuer.email, data.issuer.phone, data.issuer.website].filter(Boolean).join('  ·  ');
  doc
    .font(f.sans)
    .fontSize(8)
    .fillColor('#94A092')
    .text(issuerContact, MARGIN_X, 74, { width: 310 });

  // Right side of Header: Doc Type, Number, Status Pill, Dates
  const rightBoxX = PAGE_W - MARGIN_X - 185;
  doc
    .font(f.displayBold)
    .fontSize(18)
    .fillColor(COLORS.mint)
    .text(docLabel, rightBoxX, 20, { width: 185, align: 'right' });

  doc
    .font(f.mono)
    .fontSize(11)
    .fillColor(COLORS.white)
    .text(data.invoiceNumber, rightBoxX, 43, { width: 185, align: 'right' });

  // Status badge pill
  const pillW = Math.max(66, doc.font(f.sansSemi).fontSize(7.5).widthOfString(st.label) + 18);
  const pillX = PAGE_W - MARGIN_X - pillW;
  doc.roundedRect(pillX, 62, pillW, 17, 8).fill(st.bg);
  doc
    .font(f.sansSemi)
    .fontSize(7.5)
    .fillColor(st.fg)
    .text(st.label, pillX, 66.5, { width: pillW, align: 'center' });

  const dateLine = `${isFr ? 'Émis le' : 'Issued'}: ${fmtDate(data.issueDate, data.language)}   |   ${
    data.docType === 'QUOTE' ? (isFr ? 'Valable jusqu’au' : 'Valid until') : (isFr ? 'Échéance' : 'Due')
  }: ${fmtDate(data.dueDate, data.language)}`;
  doc
    .font(f.sans)
    .fontSize(7.5)
    .fillColor('#C5CDC2')
    .text(dateLine, rightBoxX - 40, 86, { width: 225, align: 'right' });

  // =========================================================================
  // 2. ISSUER & CLIENT CARDS
  // =========================================================================
  let y = headerH + 20;
  const colGap = 16;
  const cardW = (CONTENT_W - colGap) / 2;

  const issuerLines = [
    data.issuer.businessName,
    data.issuer.addressLine1,
    [data.issuer.city, data.issuer.country].filter(Boolean).join(', '),
    data.issuer.ice ? `ICE : ${data.issuer.ice}` : null,
    [data.issuer.rc ? `RC : ${data.issuer.rc}` : null, data.issuer.ifNumber ? `IF : ${data.issuer.ifNumber}` : null]
      .filter(Boolean)
      .join('  ·  ') || null,
    data.issuer.patente ? `Patente : ${data.issuer.patente}` : null,
  ].filter(Boolean) as string[];

  const clientLines = [
    data.clientCompany || data.clientName,
    data.clientCompany ? `${isFr ? 'À l’attention de' : 'Attn'}: ${data.clientName}` : null,
    data.clientEmail,
    data.clientPhone,
    data.clientAddress,
    [data.clientCity, data.clientCountry].filter(Boolean).join(', ') || null,
    data.clientTaxId ? `${isFr ? 'ICE / TVA' : 'Tax ID / VAT'} : ${data.clientTaxId}` : null,
  ].filter(Boolean) as string[];

  const maxLines = Math.max(issuerLines.length, clientLines.length);
  const cardH = Math.max(82, 28 + maxLines * 13 + 10);

  // Left card (Issuer)
  doc.roundedRect(MARGIN_X, y, cardW, cardH, 8).fillAndStroke(COLORS.canvas, COLORS.border);
  doc
    .font(f.sansSemi)
    .fontSize(7.5)
    .fillColor(COLORS.deep)
    .text(isFr ? 'ÉMETTEUR' : 'FROM', MARGIN_X + 12, y + 10);
  let ly = y + 24;
  issuerLines.forEach((line, idx) => {
    doc
      .font(idx === 0 ? f.sansSemi : f.sans)
      .fontSize(idx === 0 ? 9.5 : 8.2)
      .fillColor(idx === 0 ? COLORS.ink : COLORS.textSecondary)
      .text(line, MARGIN_X + 12, ly, { width: cardW - 24 });
    ly += 13;
  });

  // Right card (Client)
  const rightCardX = MARGIN_X + cardW + colGap;
  doc.roundedRect(rightCardX, y, cardW, cardH, 8).fillAndStroke(COLORS.white, COLORS.mintBorder);
  doc
    .font(f.sansSemi)
    .fontSize(7.5)
    .fillColor(COLORS.deep)
    .text(isFr ? 'FACTURÉ À' : 'BILL TO', rightCardX + 12, y + 10);
  let ry = y + 24;
  clientLines.forEach((line, idx) => {
    doc
      .font(idx === 0 ? f.sansSemi : f.sans)
      .fontSize(idx === 0 ? 9.5 : 8.2)
      .fillColor(idx === 0 ? COLORS.ink : COLORS.textSecondary)
      .text(line, rightCardX + 12, ry, { width: cardW - 24 });
    ry += 13;
  });

  y += cardH + 14;

  // Optional Project Title strip
  if (data.title && data.title.trim()) {
    doc.roundedRect(MARGIN_X, y, CONTENT_W, 26, 6).fill(COLORS.mintPale);
    doc
      .font(f.sansSemi)
      .fontSize(9)
      .fillColor(COLORS.deep)
      .text(`${isFr ? 'Objet :' : 'Subject:'} ${data.title.trim()}`, MARGIN_X + 12, y + 8, {
        width: CONTENT_W - 24,
      });
    y += 36;
  }

  // =========================================================================
  // 3. LINE ITEMS TABLE (Multi-page safe)
  // =========================================================================
  const hasLineDiscounts = data.items.some((i) => i.discountPercent > 0);
  const cols = hasLineDiscounts
    ? [
        { label: '#', w: 24, align: 'center' as const },
        { label: isFr ? 'Prestation & Périmètre' : 'Service & Scope', w: 235, align: 'left' as const },
        { label: isFr ? 'Qté' : 'Qty', w: 62, align: 'right' as const },
        { label: isFr ? 'P.U. HT' : 'Unit Price', w: 76, align: 'right' as const },
        { label: isFr ? 'Rem.' : 'Disc.', w: 38, align: 'right' as const },
        { label: isFr ? 'Total HT' : 'Amount', w: 84.28, align: 'right' as const },
      ]
    : [
        { label: '#', w: 24, align: 'center' as const },
        { label: isFr ? 'Prestation & Périmètre' : 'Service & Scope', w: 273, align: 'left' as const },
        { label: isFr ? 'Qté' : 'Qty', w: 62, align: 'right' as const },
        { label: isFr ? 'P.U. HT' : 'Unit Price', w: 76, align: 'right' as const },
        { label: isFr ? 'Total HT' : 'Amount', w: 84.28, align: 'right' as const },
      ];

  const drawContinuationHeader = () => {
    doc.rect(0, 0, PAGE_W, 38).fill(COLORS.obsidian);
    doc.rect(0, 36, PAGE_W, 2).fill(COLORS.mint);
    doc
      .font(f.sansSemi)
      .fontSize(8.5)
      .fillColor(COLORS.white)
      .text(`${data.issuer.businessName}  ·  ${docLabel} ${data.invoiceNumber}`, MARGIN_X, 13);
    doc
      .font(f.sans)
      .fontSize(8)
      .fillColor('#B6C0B4')
      .text(isFr ? 'Suite du document' : 'Continued', PAGE_W - MARGIN_X - 120, 13, { width: 120, align: 'right' });
    return 52;
  };

  const drawTableHeader = (topY: number) => {
    doc.roundedRect(MARGIN_X, topY, CONTENT_W, 24, 5).fill(COLORS.obsidian);
    let cx = MARGIN_X;
    for (const col of cols) {
      doc
        .font(f.sansSemi)
        .fontSize(8)
        .fillColor(COLORS.white)
        .text(col.label, cx + 6, topY + 7.5, { width: col.w - 12, align: col.align });
      cx += col.w;
    }
    return topY + 26;
  };

  y = drawTableHeader(y);

  data.items.forEach((item, idx) => {
    const descColW = cols[1].w - 12;
    const titleH = doc.font(f.sansSemi).fontSize(9).heightOfString(item.title, { width: descColW });
    const descH = item.description
      ? doc.font(f.sans).fontSize(7.8).heightOfString(item.description, { width: descColW }) + 3
      : 0;
    const rowH = Math.max(28, titleH + descH + 14);

    if (y + rowH > CONTENT_BOTTOM) {
      doc.addPage();
      y = drawContinuationHeader();
      y = drawTableHeader(y);
    }

    if (idx % 2 === 1) {
      doc.rect(MARGIN_X, y, CONTENT_W, rowH).fill(COLORS.canvas);
    }
    doc
      .moveTo(MARGIN_X, y + rowH)
      .lineTo(MARGIN_X + CONTENT_W, y + rowH)
      .lineWidth(0.5)
      .strokeColor(COLORS.border)
      .stroke();

    let cx = MARGIN_X;
    // #
    doc
      .font(f.mono)
      .fontSize(8)
      .fillColor(COLORS.muted)
      .text(String(idx + 1).padStart(2, '0'), cx + 4, y + 8, { width: cols[0].w - 8, align: 'center' });
    cx += cols[0].w;

    // Title + Description
    doc
      .font(f.sansSemi)
      .fontSize(9)
      .fillColor(COLORS.ink)
      .text(item.title, cx + 6, y + 7, { width: descColW });
    if (item.description) {
      doc
        .font(f.sans)
        .fontSize(7.8)
        .fillColor(COLORS.textSecondary)
        .text(item.description, cx + 6, y + 7 + titleH + 2, { width: descColW });
    }
    cx += cols[1].w;

    // Qty + unit
    doc
      .font(f.sans)
      .fontSize(8.2)
      .fillColor(COLORS.textSecondary)
      .text(`${item.quantity} ${item.unit}`, cx + 4, y + 8, { width: cols[2].w - 8, align: 'right' });
    cx += cols[2].w;

    // Unit Price
    doc
      .font(f.mono)
      .fontSize(8.2)
      .fillColor(COLORS.ink)
      .text(money(item.unitPrice), cx + 4, y + 8, { width: cols[3].w - 8, align: 'right' });
    cx += cols[3].w;

    // Optional Discount
    if (hasLineDiscounts) {
      doc
        .font(f.mono)
        .fontSize(8)
        .fillColor(item.discountPercent > 0 ? COLORS.deep : COLORS.muted)
        .text(item.discountPercent > 0 ? `-${item.discountPercent}%` : '—', cx + 4, y + 8, {
          width: cols[4].w - 8,
          align: 'right',
        });
      cx += cols[4].w;
    }

    // Line Total
    const totalColW = cols[cols.length - 1].w;
    doc
      .font(f.mono)
      .fontSize(8.5)
      .fillColor(COLORS.ink)
      .text(money(item.lineTotal), cx + 4, y + 8, { width: totalColW - 10, align: 'right' });

    y += rowH;
  });

  y += 16;

  // =========================================================================
  // 4. PAYMENT INFO (LEFT) & FINANCIAL TOTALS (RIGHT)
  // =========================================================================
  const summaryRowsCount =
    3 + (data.discountAmount > 0 ? 1 : 0) + (data.depositAmount > 0 ? 2 : 0);
  const summaryBlockH = Math.max(115, 22 + summaryRowsCount * 20 + 18);

  if (y + summaryBlockH > CONTENT_BOTTOM) {
    doc.addPage();
    y = drawContinuationHeader();
  }

  const leftPanelW = CONTENT_W * 0.52;
  const rightPanelW = CONTENT_W - leftPanelW - 16;
  const rightPanelX = MARGIN_X + leftPanelW + 16;

  // Payment & Notes card
  doc.roundedRect(MARGIN_X, y, leftPanelW, summaryBlockH, 8).fillAndStroke(COLORS.canvas, COLORS.border);
  let py = y + 10;
  doc
    .font(f.sansSemi)
    .fontSize(7.8)
    .fillColor(COLORS.deep)
    .text(isFr ? 'MODALITÉS DE RÈGLEMENT & COORDONNÉES BANCAIRES' : 'PAYMENT DETAILS & BANKING', MARGIN_X + 12, py, {
      width: leftPanelW - 24,
    });
  py += 15;

  const bankLines = [
    data.issuer.bankName ? `${isFr ? 'Banque' : 'Bank'} : ${data.issuer.bankName}` : null,
    data.issuer.rib ? `RIB : ${data.issuer.rib}` : null,
    data.issuer.iban ? `IBAN : ${data.issuer.iban}` : null,
    data.issuer.swift ? `SWIFT / BIC : ${data.issuer.swift}` : null,
  ].filter(Boolean) as string[];

  for (const bl of bankLines) {
    doc
      .font(f.mono)
      .fontSize(7.6)
      .fillColor(COLORS.ink)
      .text(bl, MARGIN_X + 12, py, { width: leftPanelW - 24 });
    py += 12;
  }

  if (data.paymentTerms) {
    py += 3;
    doc
      .font(f.sans)
      .fontSize(7.8)
      .fillColor(COLORS.textSecondary)
      .text(data.paymentTerms, MARGIN_X + 12, py, { width: leftPanelW - 24, height: Math.max(24, y + summaryBlockH - py - 8) });
  }

  // Right Totals Card
  doc.roundedRect(rightPanelX, y, rightPanelW, summaryBlockH, 8).fillAndStroke(COLORS.white, COLORS.border);
  let ty = y + 12;
  const drawTotalRow = (label: string, val: string, bold = false, highlight = false) => {
    if (highlight) {
      doc.roundedRect(rightPanelX + 8, ty - 4, rightPanelW - 16, 24, 6).fill(COLORS.obsidian);
      doc
        .font(f.sansSemi)
        .fontSize(9)
        .fillColor(COLORS.mint)
        .text(label, rightPanelX + 16, ty + 2, { width: rightPanelW * 0.48 });
      doc
        .font(f.mono)
        .fontSize(10)
        .fillColor(COLORS.white)
        .text(val, rightPanelX + 10, ty + 1.5, { width: rightPanelW - 26, align: 'right' });
      ty += 28;
      return;
    }
    doc
      .font(bold ? f.sansSemi : f.sans)
      .fontSize(8.5)
      .fillColor(bold ? COLORS.ink : COLORS.textSecondary)
      .text(label, rightPanelX + 12, ty, { width: rightPanelW * 0.54 });
    doc
      .font(f.mono)
      .fontSize(8.5)
      .fillColor(bold ? COLORS.deep : COLORS.ink)
      .text(val, rightPanelX + 12, ty, { width: rightPanelW - 24, align: 'right' });
    ty += 18;
  };

  drawTotalRow(isFr ? 'Sous-total HT' : 'Subtotal (excl. tax)', money(data.subtotalHt));
  if (data.discountAmount > 0) {
    const discLabel =
      data.discountType === 'PERCENT'
        ? `${isFr ? 'Remise' : 'Discount'} (${data.discountValue}%)`
        : isFr
        ? 'Remise'
        : 'Discount';
    drawTotalRow(discLabel, `- ${money(data.discountAmount)}`);
  }
  drawTotalRow(
    data.taxRate > 0 ? `${isFr ? 'TVA' : 'VAT'} (${data.taxRate}%)` : isFr ? 'TVA (0% — Exonéré)' : 'VAT (0%)',
    money(data.taxAmount)
  );
  drawTotalRow(isFr ? 'TOTAL TTC' : 'TOTAL DUE', money(data.totalTtc), true, true);

  if (data.depositAmount > 0) {
    drawTotalRow(
      `${isFr ? 'Acompte demandé' : 'Deposit due'} (${data.depositPercent}%)`,
      money(data.depositAmount),
      true
    );
    drawTotalRow(
      isFr ? 'Solde restant' : 'Remaining balance',
      money(Math.max(0, data.totalTtc - data.depositAmount))
    );
  }

  y += summaryBlockH + 14;

  // Optional Notes strip
  if (data.notes && data.notes.trim()) {
    const noteH = Math.max(36, doc.font(f.sans).fontSize(8).heightOfString(data.notes.trim(), { width: CONTENT_W - 24 }) + 22);
    if (y + noteH > CONTENT_BOTTOM) {
      doc.addPage();
      y = drawContinuationHeader();
    }
    doc.roundedRect(MARGIN_X, y, CONTENT_W, noteH, 6).fillAndStroke(COLORS.canvas, COLORS.border);
    doc
      .font(f.sansSemi)
      .fontSize(7.5)
      .fillColor(COLORS.muted)
      .text(isFr ? 'NOTES & CONDITIONS PARTICULIÈRES' : 'NOTES & SPECIAL CONDITIONS', MARGIN_X + 12, y + 7);
    doc
      .font(f.sans)
      .fontSize(8)
      .fillColor(COLORS.textSecondary)
      .text(data.notes.trim(), MARGIN_X + 12, y + 19, { width: CONTENT_W - 24 });
    y += noteH + 14;
  }

  // =========================================================================
  // 5. ELECTRONIC SIGNATURE & CRYPTOGRAPHIC CERTIFICATE BLOCK
  // =========================================================================
  const sigBlockH = data.signature ? 112 : 76;
  if (y + sigBlockH > CONTENT_BOTTOM) {
    doc.addPage();
    y = drawContinuationHeader();
  }

  if (data.signature) {
    doc.roundedRect(MARGIN_X, y, CONTENT_W, sigBlockH, 8).fillAndStroke(COLORS.mintPale, COLORS.mintBorder);
    doc
      .font(f.sansSemi)
      .fontSize(8.2)
      .fillColor(COLORS.deep)
      .text(
        isFr
          ? 'CERTIFICAT DE SIGNATURE ÉLECTRONIQUE — BON POUR ACCORD APPROUVÉ'
          : 'ELECTRONIC SIGNATURE CERTIFICATE — APPROVED & SEALED',
        MARGIN_X + 14,
        y + 10
      );

    // Signature PNG box on left
    const padX = MARGIN_X + 14;
    const padY = y + 26;
    const padW = 200;
    const padH = 72;
    doc.roundedRect(padX, padY, padW, padH, 6).fillAndStroke(COLORS.white, COLORS.border);

    try {
      const pngBuf = decodeValidatedSignaturePng(data.signature.signatureDataUrl);
      doc.image(pngBuf, padX + 8, padY + 6, { fit: [padW - 16, padH - 12], align: 'center', valign: 'center' });
    } catch {
      doc
        .font(f.sans)
        .fontSize(8)
        .fillColor(COLORS.muted)
        .text('[Signature enregistrée]', padX + 12, padY + 30);
    }

    // Metadata & SHA-256 hash on right
    const metaX = padX + padW + 18;
    const metaW = CONTENT_W - padW - 46;
    let my = padY + 2;
    const certRows = [
      `${isFr ? 'Signataire' : 'Signed by'} : ${data.signature.signerName}${
        data.signature.signerRole ? ` (${data.signature.signerRole})` : ''
      }`,
      `${isFr ? 'Date & Heure' : 'Timestamp'} : ${fmtUtcTimestamp(data.signature.signedAt, data.language)}`,
      `${isFr ? 'Méthode' : 'Method'} : ${
        data.signature.signatureMode === 'DRAW'
          ? isFr
            ? 'Signature manuscrite en ligne (Canvas)'
            : 'Hand-drawn online signature'
          : isFr
          ? 'Signature typographique validée'
          : 'Verified typed signature'
      }`,
      `SHA-256 : ${data.signature.documentHash}`,
    ];
    certRows.forEach((line, i) => {
      doc
        .font(i === 3 ? f.mono : i === 0 ? f.sansSemi : f.sans)
        .fontSize(i === 3 ? 6.8 : 8)
        .fillColor(i === 0 ? COLORS.ink : COLORS.textSecondary)
        .text(line, metaX, my, { width: metaW });
      my += i === 3 ? 18 : 15;
    });
  } else {
    doc.roundedRect(MARGIN_X, y, CONTENT_W, sigBlockH, 8).dash(4, { space: 3 }).strokeColor(COLORS.border).stroke().undash();
    doc
      .font(f.sansSemi)
      .fontSize(8)
      .fillColor(COLORS.muted)
      .text(
        isFr
          ? 'BON POUR ACCORD — SIGNATURE CLIENT (EN ATTENTE DE SIGNATURE ÉLECTRONIQUE)'
          : 'CLIENT APPROVAL & SIGNATURE (AWAITING ONLINE E-SIGNATURE)',
        MARGIN_X + 14,
        y + 12
      );
    doc
      .font(f.sans)
      .fontSize(7.8)
      .fillColor(COLORS.muted)
      .text(
        isFr
          ? 'Ce document peut être signé en ligne de manière sécurisée via le lien de signature dédié.'
          : 'This document can be securely signed online via the dedicated client signing link.',
        MARGIN_X + 14,
        y + 30
      );
  }

  // =========================================================================
  // 6. RUNNING FOOTER ON EVERY PAGE
  // =========================================================================
  const pageRange = doc.bufferedPageRange();
  const totalPages = pageRange.count;
  const footerLegal =
    data.issuer.footerText ||
    (isFr
      ? `${data.issuer.businessName} — Document généré électroniquement.`
      : `${data.issuer.businessName} — Electronically generated document.`);

  for (let i = 0; i < totalPages; i++) {
    doc.switchToPage(i);
    doc
      .moveTo(MARGIN_X, PAGE_H - 42)
      .lineTo(PAGE_W - MARGIN_X, PAGE_H - 42)
      .lineWidth(0.5)
      .strokeColor(COLORS.border)
      .stroke();
    doc
      .font(f.sans)
      .fontSize(7.5)
      .fillColor(COLORS.muted)
      .text(footerLegal, MARGIN_X, PAGE_H - 32, { width: CONTENT_W - 80 });
    doc
      .font(f.mono)
      .fontSize(7.5)
      .fillColor(COLORS.muted)
      .text(`Page ${i + 1} / ${totalPages}`, PAGE_W - MARGIN_X - 70, PAGE_H - 32, {
        width: 70,
        align: 'right',
      });
  }

  doc.end();
  return endPromise;
}
