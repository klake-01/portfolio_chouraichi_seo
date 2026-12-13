import { z } from 'zod';

export const ALLOWED_CURRENCIES = ['MAD', 'EUR', 'USD', 'GBP'] as const;
export const ALLOWED_LANGS = ['fr', 'en'] as const;
export const ALLOWED_DOC_TYPES = ['INVOICE', 'QUOTE'] as const;
export const ALLOWED_DISCOUNT_TYPES = ['NONE', 'PERCENT', 'FIXED'] as const;
export const ALLOWED_INVOICE_STATUSES = ['DRAFT', 'SENT', 'SIGNED', 'PAID', 'OVERDUE', 'CANCELLED'] as const;
export const ALLOWED_SIGNATURE_MODES = ['DRAW', 'TYPE'] as const;

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_SIGNATURE_BYTES = 250 * 1024; // 250 KB

export const invoiceItemInputSchema = z.object({
  title: z.string().trim().min(1, 'Line title is required').max(200),
  description: z.string().trim().max(2000).optional().nullable(),
  quantity: z.coerce.number().finite().positive('Quantity must be > 0').max(100000),
  unit: z.string().trim().min(1).max(40).default('forfait'),
  unitPrice: z.coerce.number().finite().min(0, 'Unit price cannot be negative').max(100000000),
  discountPercent: z.coerce.number().finite().min(0).max(100).default(0),
});

export const createInvoiceSchema = z.object({
  docType: z.enum(ALLOWED_DOC_TYPES).default('INVOICE'),
  language: z.enum(ALLOWED_LANGS).default('fr'),
  currency: z.enum(ALLOWED_CURRENCIES).default('MAD'),
  title: z.string().trim().max(200).optional().nullable(),
  clientLeadId: z.string().uuid().optional().nullable(),
  clientName: z.string().trim().min(1, 'Client name is required').max(160),
  clientCompany: z.string().trim().max(160).optional().nullable(),
  clientEmail: z.string().trim().email('Valid client email is required').max(255),
  clientPhone: z.string().trim().max(60).optional().nullable(),
  clientAddress: z.string().trim().max(255).optional().nullable(),
  clientCity: z.string().trim().max(100).optional().nullable(),
  clientCountry: z.string().trim().max(100).optional().nullable(),
  clientTaxId: z.string().trim().max(80).optional().nullable(),
  issueDate: z.string().regex(ISO_DATE_RE, 'issueDate must be YYYY-MM-DD'),
  dueDate: z.string().regex(ISO_DATE_RE, 'dueDate must be YYYY-MM-DD'),
  discountType: z.enum(ALLOWED_DISCOUNT_TYPES).default('NONE'),
  discountValue: z.coerce.number().finite().min(0).max(100000000).default(0),
  taxRate: z.coerce.number().finite().min(0).max(100).default(0),
  depositPercent: z.coerce.number().finite().min(0).max(100).default(0),
  paymentTerms: z.string().trim().max(3000).optional().nullable(),
  notes: z.string().trim().max(3000).optional().nullable(),
  items: z.array(invoiceItemInputSchema).min(1, 'At least one line item is required').max(100),
});

export const updateInvoiceSchema = createInvoiceSchema;

export const invoiceProfileSchema = z.object({
  businessName: z.string().trim().min(1).max(160),
  tagline: z.string().trim().max(200).optional().nullable(),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(60).optional().nullable(),
  website: z.string().trim().max(255).optional().nullable(),
  addressLine1: z.string().trim().max(255).optional().nullable(),
  city: z.string().trim().max(100).optional().nullable(),
  country: z.string().trim().max(100).optional().nullable(),
  ice: z.string().trim().max(60).optional().nullable(),
  rc: z.string().trim().max(60).optional().nullable(),
  ifNumber: z.string().trim().max(60).optional().nullable(),
  patente: z.string().trim().max(60).optional().nullable(),
  bankName: z.string().trim().max(120).optional().nullable(),
  rib: z.string().trim().max(80).optional().nullable(),
  iban: z.string().trim().max(80).optional().nullable(),
  swift: z.string().trim().max(40).optional().nullable(),
  defaultCurrency: z.enum(ALLOWED_CURRENCIES).default('MAD'),
  defaultTaxRate: z.coerce.number().finite().min(0).max(100).default(0),
  defaultPaymentTermsFr: z.string().trim().max(3000).optional().nullable(),
  defaultPaymentTermsEn: z.string().trim().max(3000).optional().nullable(),
  defaultFooterFr: z.string().trim().max(1000).optional().nullable(),
  defaultFooterEn: z.string().trim().max(1000).optional().nullable(),
});

export const generateSignLinkSchema = z.object({
  expiresInDays: z.coerce.number().int().min(1).max(90).default(14),
});

export const updateInvoiceStatusSchema = z.object({
  status: z.enum(['DRAFT', 'SENT', 'PAID', 'OVERDUE', 'CANCELLED']),
});

export const submitSignatureSchema = z.object({
  signerName: z.string().trim().min(2, 'Signer full name is required').max(160),
  signerRole: z.string().trim().max(120).optional().nullable(),
  signerEmail: z.string().trim().email().max(255).optional().nullable().or(z.literal('')),
  signatureMode: z.enum(ALLOWED_SIGNATURE_MODES).default('DRAW'),
  signatureDataUrl: z.string().min(40, 'Signature image is required').max(400_000),
  consentAccepted: z.literal(true, {
    message: 'Legal approval consent must be accepted',
  }),
});

/** Validates a signature PNG data URL (prefix, PNG magic bytes, <= 250 KB) and returns decoded bytes. */
export function decodeValidatedSignaturePng(dataUrl: string): Buffer {
  const prefix = 'data:image/png;base64,';
  if (!dataUrl.startsWith(prefix)) {
    throw new Error('Signature must be a PNG data URL (data:image/png;base64,...)');
  }
  const b64 = dataUrl.slice(prefix.length).trim();
  if (!b64 || !/^[A-Za-z0-9+/=]+$/.test(b64)) {
    throw new Error('Invalid base64 signature payload');
  }
  const buf = Buffer.from(b64, 'base64');
  if (buf.length < 24 || buf.length > MAX_SIGNATURE_BYTES) {
    throw new Error(`Signature PNG size must be between 24 bytes and ${MAX_SIGNATURE_BYTES} bytes`);
  }
  if (!buf.subarray(0, 8).equals(PNG_MAGIC)) {
    throw new Error('Signature payload is not a valid PNG image');
  }
  return buf;
}
