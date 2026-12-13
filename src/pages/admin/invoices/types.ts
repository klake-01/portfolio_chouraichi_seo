export type InvoiceDocType = 'INVOICE' | 'QUOTE';
export type InvoiceStatus = 'DRAFT' | 'SENT' | 'SIGNED' | 'PAID' | 'OVERDUE' | 'CANCELLED';
export type InvoiceCurrency = 'MAD' | 'EUR' | 'USD' | 'GBP';
export type InvoiceDiscountType = 'NONE' | 'PERCENT' | 'FIXED';

export interface InvoiceIssuerProfile {
  id?: string;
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
  defaultCurrency: InvoiceCurrency;
  defaultTaxRate: number;
  defaultPaymentTermsFr?: string | null;
  defaultPaymentTermsEn?: string | null;
  defaultFooterFr?: string | null;
  defaultFooterEn?: string | null;
}

export interface InvoiceLineItem {
  id?: string;
  sortOrder?: number;
  title: string;
  description?: string | null;
  quantity: number;
  unit: string;
  unitPrice: number;
  discountPercent: number;
  lineTotal?: number;
}

export interface InvoiceSignatureRecord {
  id: string;
  signerName: string;
  signerRole?: string | null;
  signerEmail?: string | null;
  signatureMode: 'DRAW' | 'TYPE';
  signatureDataUrl: string;
  documentHash: string;
  signedAt: string;
}

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  docType: InvoiceDocType;
  status: InvoiceStatus;
  language: 'fr' | 'en';
  currency: InvoiceCurrency;
  title?: string | null;
  clientLeadId?: string | null;
  clientName: string;
  clientCompany?: string | null;
  clientEmail: string;
  clientPhone?: string | null;
  clientAddress?: string | null;
  clientCity?: string | null;
  clientCountry?: string | null;
  clientTaxId?: string | null;
  issueDate: string;
  dueDate: string;
  subtotalHt: number;
  discountType: InvoiceDiscountType;
  discountValue: number;
  discountAmount: number;
  taxRate: number;
  taxAmount: number;
  totalTtc: number;
  depositPercent: number;
  depositAmount: number;
  balanceDue: number;
  paymentTerms?: string | null;
  notes?: string | null;
  issuerSnapshot?: InvoiceIssuerProfile | null;
  signPath?: string | null;
  signTokenExpiresAt?: string | null;
  documentHash?: string | null;
  sentAt?: string | null;
  signedAt?: string | null;
  paidAt?: string | null;
  deletedAt?: string | null;
  createdAt?: string | null;
  items: InvoiceLineItem[];
  signature?: InvoiceSignatureRecord | null;
}

export interface InvoiceFormState {
  docType: InvoiceDocType;
  language: 'fr' | 'en';
  currency: InvoiceCurrency;
  title: string;
  clientLeadId: string | null;
  clientName: string;
  clientCompany: string;
  clientEmail: string;
  clientPhone: string;
  clientAddress: string;
  clientCity: string;
  clientCountry: string;
  clientTaxId: string;
  issueDate: string;
  dueDate: string;
  discountType: InvoiceDiscountType;
  discountValue: number;
  taxRate: number;
  depositPercent: number;
  paymentTerms: string;
  notes: string;
  items: InvoiceLineItem[];
}

export interface CrmLeadLite {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  serviceInterest?: string;
}

export const SERVICE_PRESETS: Array<{ label: string; item: InvoiceLineItem }> = [
  {
    label: 'Audit SEO Complet',
    item: {
      title: 'Audit SEO Technique & Sémantique Complet',
      description: 'Crawl complet, Core Web Vitals, architecture, opportunités mots-clés et feuille de route priorisée.',
      quantity: 1,
      unit: 'forfait',
      unitPrice: 4500,
      discountPercent: 0,
    },
  },
  {
    label: 'Accompagnement SEO Mensuel',
    item: {
      title: 'Accompagnement SEO Senior Mensuel',
      description: 'Optimisations techniques, contenu SEO, maillage interne, reporting GSC et suivi positions.',
      quantity: 1,
      unit: 'mois',
      unitPrice: 3500,
      discountPercent: 0,
    },
  },
  {
    label: 'Site Vitrine SEO-First',
    item: {
      title: 'Création de Site Vitrine Sur-Mesure (SEO-First)',
      description: 'Design UX/UI responsive, intégration haute performance, Schema.org JSON-LD et mise en production.',
      quantity: 1,
      unit: 'forfait',
      unitPrice: 8500,
      discountPercent: 0,
    },
  },
  {
    label: 'Refonte & Migration 301',
    item: {
      title: 'Refonte Site Web & Plan de Migration SEO 301',
      description: 'Modernisation UX/UI, mapping complet des redirections 301, QA pré-lancement et suivi Search Console.',
      quantity: 1,
      unit: 'forfait',
      unitPrice: 12000,
      discountPercent: 0,
    },
  },
  {
    label: 'Journée Ingénierie Web',
    item: {
      title: 'Développement Full-Stack & Optimisation Performance',
      description: 'Développement React/TypeScript/Node.js, optimisation LCP/INP/CLS et intégrations API.',
      quantity: 1,
      unit: 'jour',
      unitPrice: 2500,
      discountPercent: 0,
    },
  },
];

export function computeClientTotals(form: InvoiceFormState) {
  const computedItems = form.items.map((item) => {
    const qty = Math.max(0, Number(item.quantity) || 0);
    const price = Math.max(0, Number(item.unitPrice) || 0);
    const disc = Math.min(100, Math.max(0, Number(item.discountPercent) || 0));
    const grossCents = Math.round(qty * price * 100);
    const netCents = Math.round((grossCents * (100 - disc)) / 100);
    return { ...item, lineTotal: netCents / 100 };
  });

  const subtotalCents = computedItems.reduce((acc, it) => acc + Math.round((it.lineTotal || 0) * 100), 0);
  let discountCents = 0;
  if (form.discountType === 'PERCENT') {
    const pct = Math.min(100, Math.max(0, Number(form.discountValue) || 0));
    discountCents = Math.round((subtotalCents * pct) / 100);
  } else if (form.discountType === 'FIXED') {
    discountCents = Math.min(subtotalCents, Math.round(Math.max(0, Number(form.discountValue) || 0) * 100));
  }

  const taxableCents = Math.max(0, subtotalCents - discountCents);
  const taxRate = Math.min(100, Math.max(0, Number(form.taxRate) || 0));
  const taxCents = Math.round((taxableCents * taxRate) / 100);
  const totalTtcCents = taxableCents + taxCents;

  const depositPct = Math.min(100, Math.max(0, Number(form.depositPercent) || 0));
  const depositCents = Math.round((totalTtcCents * depositPct) / 100);
  const balanceCents = Math.max(0, totalTtcCents - depositCents);

  return {
    items: computedItems,
    subtotalHt: subtotalCents / 100,
    discountAmount: discountCents / 100,
    taxableBase: taxableCents / 100,
    taxAmount: taxCents / 100,
    totalTtc: totalTtcCents / 100,
    depositAmount: depositCents / 100,
    balanceDue: balanceCents / 100,
  };
}

export function formatMoney(amount: number, currency: InvoiceCurrency | string = 'MAD', lang: 'fr' | 'en' = 'fr'): string {
  const isFr = lang === 'fr';
  const rounded = Math.round(((Number(amount) || 0) + Number.EPSILON) * 100) / 100;
  const [intPart, decPart] = rounded.toFixed(2).split('.');
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, isFr ? ' ' : ',');
  const num = `${grouped}${isFr ? ',' : '.'}${decPart}`;
  switch (String(currency).toUpperCase()) {
    case 'EUR':
      return isFr ? `${num} €` : `€${num}`;
    case 'USD':
      return isFr ? `${num} $` : `$${num}`;
    case 'GBP':
      return isFr ? `${num} £` : `£${num}`;
    default:
      return `${num} DH`;
  }
}

export function statusBadgeMeta(status: InvoiceStatus) {
  switch (status) {
    case 'SIGNED':
      return { label: 'Signée', cls: 'bg-[#EBF6E4] text-[#276A3C] border-[#C8E5B4]' };
    case 'PAID':
      return { label: 'Payée', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
    case 'SENT':
      return { label: 'Envoyée', cls: 'bg-amber-50 text-amber-800 border-amber-200' };
    case 'OVERDUE':
      return { label: 'En retard', cls: 'bg-red-50 text-red-700 border-red-200' };
    case 'CANCELLED':
      return { label: 'Annulée', cls: 'bg-stone-100 text-stone-500 border-stone-200' };
    case 'DRAFT':
    default:
      return { label: 'Brouillon', cls: 'bg-[#F1F2EE] text-[#525650] border-[#E8EAE5]' };
  }
}
