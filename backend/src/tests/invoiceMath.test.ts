import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeInvoiceTotals,
  computeInvoiceDocumentHash,
  formatInvoiceMoney,
  formatInvoiceNumber,
  sha256Hex,
} from '../utils/invoiceMath.js';
import {
  createInvoiceSchema,
  submitSignatureSchema,
  decodeValidatedSignaturePng,
} from '../utils/invoiceValidation.js';

// Valid minimal 1x1 transparent PNG
const VALID_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

test('computeInvoiceTotals computes HT, line discount, global percent discount, TVA 20%, and 30% deposit with zero float drift', () => {
  const res = computeInvoiceTotals({
    items: [
      { title: 'Audit SEO Technique', quantity: 1, unit: 'forfait', unitPrice: 4500, discountPercent: 0 },
      { title: 'Développement Next.js', quantity: 3, unit: 'jour', unitPrice: 2500, discountPercent: 10 },
    ],
    discountType: 'PERCENT',
    discountValue: 5,
    taxRate: 20,
    depositPercent: 30,
  });

  // Line 1: 4500, Line 2: 3 * 2500 * 0.9 = 6750 => subtotal = 11250
  assert.equal(res.subtotalHt, 11250);
  // Global 5% discount: 562.50 => taxableBase = 10687.50
  assert.equal(res.discountAmount, 562.5);
  assert.equal(res.taxableBase, 10687.5);
  // TVA 20%: 2137.50 => totalTtc = 12825.00
  assert.equal(res.taxAmount, 2137.5);
  assert.equal(res.totalTtc, 12825);
  // Deposit 30%: 3847.50 => balanceDue = 8977.50
  assert.equal(res.depositAmount, 3847.5);
  assert.equal(res.balanceDue, 8977.5);
});

test('computeInvoiceTotals handles 0% TVA (auto-entrepreneur/export) and clamps fixed discount to subtotal', () => {
  const res = computeInvoiceTotals({
    items: [{ title: 'SEO Monthly Retainer', quantity: 1, unitPrice: 1500 }],
    discountType: 'FIXED',
    discountValue: 9999,
    taxRate: 0,
    depositPercent: 0,
  });

  assert.equal(res.subtotalHt, 1500);
  assert.equal(res.discountAmount, 1500);
  assert.equal(res.taxableBase, 0);
  assert.equal(res.taxAmount, 0);
  assert.equal(res.totalTtc, 0);
  assert.equal(res.balanceDue, 0);
});

test('formatInvoiceMoney and formatInvoiceNumber format MAD/EUR/USD/GBP cleanly in FR and EN', () => {
  assert.equal(formatInvoiceMoney(12500.5, 'MAD', 'fr'), '12 500,50 DH');
  assert.equal(formatInvoiceMoney(1250, 'EUR', 'fr'), '1 250,00 €');
  assert.equal(formatInvoiceMoney(1250, 'USD', 'en'), '$1,250.00');
  assert.equal(formatInvoiceMoney(999.9, 'GBP', 'en'), '£999.90');
  assert.equal(formatInvoiceNumber('INVOICE', 2026, 7), 'FAC-2026-0007');
  assert.equal(formatInvoiceNumber('QUOTE', 2026, 42), 'DEV-2026-0042');
});

test('computeInvoiceDocumentHash is deterministic and tamper-evident', () => {
  const base = {
    invoiceNumber: 'FAC-2026-0001',
    docType: 'INVOICE',
    currency: 'MAD',
    clientName: 'Atlas Digital SARL',
    clientEmail: 'finance@atlas.ma',
    totalTtc: '12825.00',
    items: [{ title: 'Audit SEO', quantity: '1', unitPrice: '4500', lineTotal: '4500' }],
    signerName: 'Karim Benali',
    signedAtIso: '2026-12-13T16:10:00.000Z',
    signaturePngHash: sha256Hex('sig-bytes'),
  };
  const h1 = computeInvoiceDocumentHash(base);
  const h2 = computeInvoiceDocumentHash({ ...base });
  const tampered = computeInvoiceDocumentHash({ ...base, totalTtc: '12825.01' });

  assert.equal(h1.length, 64);
  assert.equal(h1, h2);
  assert.notEqual(h1, tampered);
});

test('Zod validation and decodeValidatedSignaturePng enforce strict invoice and PNG signature rules', () => {
  const validInvoice = createInvoiceSchema.safeParse({
    docType: 'INVOICE',
    language: 'fr',
    currency: 'MAD',
    clientName: 'Karim Benali',
    clientEmail: 'karim@atlas.ma',
    issueDate: '2026-12-13',
    dueDate: '2026-12-27',
    items: [{ title: 'Audit SEO Maroc', quantity: 1, unitPrice: 4500 }],
  });
  assert.equal(validInvoice.success, true);

  const emptyItems = createInvoiceSchema.safeParse({
    clientName: 'Karim',
    clientEmail: 'karim@atlas.ma',
    issueDate: '2026-12-13',
    dueDate: '2026-12-27',
    items: [],
  });
  assert.equal(emptyItems.success, false);

  const validSig = submitSignatureSchema.safeParse({
    signerName: 'Karim Benali',
    signatureMode: 'DRAW',
    signatureDataUrl: VALID_PNG_DATA_URL,
    consentAccepted: true,
  });
  assert.equal(validSig.success, true);

  const noConsent = submitSignatureSchema.safeParse({
    signerName: 'Karim Benali',
    signatureMode: 'DRAW',
    signatureDataUrl: VALID_PNG_DATA_URL,
    consentAccepted: false,
  });
  assert.equal(noConsent.success, false);

  const pngBytes = decodeValidatedSignaturePng(VALID_PNG_DATA_URL);
  assert.ok(pngBytes.length >= 24);
  assert.throws(() => decodeValidatedSignaturePng('data:image/svg+xml;base64,PHN2Zz4='), /PNG data URL/);
  assert.throws(() => decodeValidatedSignaturePng('data:image/png;base64,bm90LWEtcG5nLWJ1dC1sb25nLWVub3VnaC1ieXRlcw=='), /valid PNG/);
});
