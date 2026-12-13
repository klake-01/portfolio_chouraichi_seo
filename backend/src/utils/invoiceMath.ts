import crypto from 'node:crypto';

export type SupportedInvoiceCurrency = 'MAD' | 'EUR' | 'USD' | 'GBP';
export type InvoiceDiscountKind = 'NONE' | 'PERCENT' | 'FIXED';

export interface InvoiceLineInput {
  title: string;
  description?: string | null;
  quantity: number;
  unit?: string;
  unitPrice: number;
  discountPercent?: number;
}

export interface ComputedInvoiceLine extends InvoiceLineInput {
  unit: string;
  discountPercent: number;
  lineTotal: number;
}

export interface InvoiceTotalsInput {
  items: InvoiceLineInput[];
  discountType?: InvoiceDiscountKind;
  discountValue?: number;
  taxRate?: number;
  depositPercent?: number;
}

export interface InvoiceTotalsResult {
  items: ComputedInvoiceLine[];
  subtotalHt: number;
  discountType: InvoiceDiscountKind;
  discountValue: number;
  discountAmount: number;
  taxableBase: number;
  taxRate: number;
  taxAmount: number;
  totalTtc: number;
  depositPercent: number;
  depositAmount: number;
  balanceDue: number;
}

/** Round to 2 decimal places using half-up integer minor units (no IEEE-754 drift). */
export function roundMoney(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function clampPercent(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, roundMoney(value)));
}

export function computeInvoiceTotals(input: InvoiceTotalsInput): InvoiceTotalsResult {
  const computedItems: ComputedInvoiceLine[] = input.items.map((item) => {
    const qty = Math.max(0, Number.isFinite(item.quantity) ? item.quantity : 0);
    const price = Math.max(0, Number.isFinite(item.unitPrice) ? item.unitPrice : 0);
    const discPct = clampPercent(item.discountPercent);
    const grossCents = Math.round(qty * price * 100);
    const netCents = Math.round(grossCents * (100 - discPct) / 100);
    return {
      title: item.title.trim(),
      description: item.description?.trim() || null,
      quantity: roundMoney(qty),
      unit: (item.unit || 'forfait').trim(),
      unitPrice: roundMoney(price),
      discountPercent: discPct,
      lineTotal: netCents / 100,
    };
  });

  const subtotalCents = computedItems.reduce((acc, item) => acc + Math.round(item.lineTotal * 100), 0);
  const discountType: InvoiceDiscountKind = input.discountType || 'NONE';
  const rawDiscVal = Math.max(0, Number.isFinite(input.discountValue ?? 0) ? (input.discountValue ?? 0) : 0);

  let discountCents = 0;
  let normalizedDiscountValue = 0;
  if (discountType === 'PERCENT') {
    normalizedDiscountValue = clampPercent(rawDiscVal);
    discountCents = Math.round((subtotalCents * normalizedDiscountValue) / 100);
  } else if (discountType === 'FIXED') {
    normalizedDiscountValue = roundMoney(rawDiscVal);
    discountCents = Math.min(subtotalCents, Math.round(normalizedDiscountValue * 100));
  }

  const taxableCents = Math.max(0, subtotalCents - discountCents);
  const taxRate = clampPercent(input.taxRate);
  const taxCents = Math.round((taxableCents * taxRate) / 100);
  const totalTtcCents = taxableCents + taxCents;

  const depositPercent = clampPercent(input.depositPercent);
  const depositCents = Math.round((totalTtcCents * depositPercent) / 100);
  const balanceCents = Math.max(0, totalTtcCents - depositCents);

  return {
    items: computedItems,
    subtotalHt: subtotalCents / 100,
    discountType,
    discountValue: normalizedDiscountValue,
    discountAmount: discountCents / 100,
    taxableBase: taxableCents / 100,
    taxRate,
    taxAmount: taxCents / 100,
    totalTtc: totalTtcCents / 100,
    depositPercent,
    depositAmount: depositCents / 100,
    balanceDue: balanceCents / 100,
  };
}

export function formatInvoiceMoney(
  amount: number,
  currency: SupportedInvoiceCurrency | string = 'MAD',
  lang: 'fr' | 'en' = 'fr'
): string {
  const rounded = roundMoney(amount);
  const isFr = lang === 'fr';
  const [intPart, decPart] = rounded.toFixed(2).split('.');
  const sep = isFr ? ' ' : ',';
  const decSep = isFr ? ',' : '.';
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  const num = `${grouped}${decSep}${decPart}`;

  switch (currency.toUpperCase()) {
    case 'EUR':
      return isFr ? `${num} €` : `€${num}`;
    case 'USD':
      return isFr ? `${num} $` : `$${num}`;
    case 'GBP':
      return isFr ? `${num} £` : `£${num}`;
    case 'MAD':
    default:
      return `${num} DH`;
  }
}

export function formatInvoiceNumber(docType: 'INVOICE' | 'QUOTE', year: number, seq: number): string {
  const prefix = docType === 'QUOTE' ? 'DEV' : 'FAC';
  return `${prefix}-${year}-${String(seq).padStart(4, '0')}`;
}

export interface DocumentHashPayload {
  invoiceNumber: string;
  docType: string;
  currency: string;
  clientName: string;
  clientEmail: string;
  totalTtc: string;
  items: Array<{ title: string; quantity: string; unitPrice: string; lineTotal: string }>;
  signerName: string;
  signedAtIso: string;
  signaturePngHash: string;
}

/** Deterministic SHA-256 tamper-evident seal over invoice contents + client signature. */
export function computeInvoiceDocumentHash(payload: DocumentHashPayload): string {
  const canonical = JSON.stringify(payload);
  return crypto.createHash('sha256').update(canonical).digest('hex');
}

export function sha256Hex(value: string | Buffer): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}
