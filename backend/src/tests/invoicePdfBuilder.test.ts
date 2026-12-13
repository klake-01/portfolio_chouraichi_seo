import test from 'node:test';
import assert from 'node:assert/strict';
import { buildInvoicePdfBuffer, type InvoicePdfData } from '../services/invoicePdfBuilder.js';
import { computeInvoiceDocumentHash, sha256Hex } from '../utils/invoiceMath.js';

const VALID_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

function sampleInvoice(overrides: Partial<InvoicePdfData> = {}): InvoicePdfData {
  return {
    invoiceNumber: 'FAC-2026-0001',
    docType: 'INVOICE',
    status: 'SENT',
    language: 'fr',
    currency: 'MAD',
    title: 'Audit SEO Technique & Refonte Site Web Maroc',
    clientName: 'Karim Benali',
    clientCompany: 'Atlas Digital SARL',
    clientEmail: 'finance@atlasdigital.ma',
    clientPhone: '+212 6 00 00 00 00',
    clientAddress: '14 Boulevard d’Anfa',
    clientCity: 'Casablanca',
    clientCountry: 'Maroc',
    clientTaxId: '002345678000019',
    issueDate: '2026-12-13',
    dueDate: '2026-12-27',
    subtotalHt: 11250,
    discountType: 'PERCENT',
    discountValue: 5,
    discountAmount: 562.5,
    taxRate: 20,
    taxAmount: 2137.5,
    totalTtc: 12825,
    depositPercent: 30,
    depositAmount: 3847.5,
    paymentTerms: 'Virement bancaire sous 14 jours. Acompte de 30% à la signature.',
    notes: 'Inclut le suivi post-migration Search Console pendant 30 jours.',
    issuer: {
      businessName: 'Yassine Chouraichi — SEO & Web Engineering',
      tagline: 'Consultant SEO Senior & Ingénieur Full-Stack',
      email: 'contact@yassinechouraichi.com',
      phone: '+212 6 00 00 00 01',
      website: 'https://www.yassinechouraichi.com',
      addressLine1: 'Guéliz',
      city: 'Marrakech',
      country: 'Maroc',
      ice: '001234567000089',
      bankName: 'Attijariwafa Bank',
      rib: '007 450 0001234567890123 45',
      iban: 'MA64007450000123456789012345',
      swift: 'BCMAMAMC',
    },
    items: [
      {
        title: 'Audit SEO Technique & Sémantique Complet',
        description: 'Crawl complet, analyse logs, Core Web Vitals, plan d’action priorisé.',
        quantity: 1,
        unit: 'forfait',
        unitPrice: 4500,
        discountPercent: 0,
        lineTotal: 4500,
      },
      {
        title: 'Développement Front-End React / Next.js',
        description: 'Architecture SSG prerendered, Schema.org JSON-LD et redirections 301.',
        quantity: 3,
        unit: 'jour',
        unitPrice: 2500,
        discountPercent: 10,
        lineTotal: 6750,
      },
    ],
    signature: null,
    ...overrides,
  };
}

test('buildInvoicePdfBuffer generates a valid branded FR unsigned PDF', async () => {
  const buf = await buildInvoicePdfBuffer(sampleInvoice());
  assert.ok(Buffer.isBuffer(buf));
  assert.equal(buf.subarray(0, 5).toString('ascii'), '%PDF-');
  assert.ok(buf.length > 8000, `Expected branded PDF > 8KB, got ${buf.length}`);
});

test('buildInvoicePdfBuffer embeds PNG e-signature and SHA-256 certificate in EN signed PDF', async () => {
  const docHash = computeInvoiceDocumentHash({
    invoiceNumber: 'DEV-2026-0009',
    docType: 'QUOTE',
    currency: 'EUR',
    clientName: 'Sarah Miller',
    clientEmail: 'sarah@acme.co.uk',
    totalTtc: '3200.00',
    items: [{ title: 'SEO Retainer', quantity: '1', unitPrice: '3200', lineTotal: '3200' }],
    signerName: 'Sarah Miller',
    signedAtIso: '2026-12-13T16:15:00.000Z',
    signaturePngHash: sha256Hex('png'),
  });

  const unsignedBuf = await buildInvoicePdfBuffer(
    sampleInvoice({
      invoiceNumber: 'DEV-2026-0009',
      docType: 'QUOTE',
      status: 'SENT',
      language: 'en',
      currency: 'EUR',
      signature: null,
    })
  );

  const signedBuf = await buildInvoicePdfBuffer(
    sampleInvoice({
      invoiceNumber: 'DEV-2026-0009',
      docType: 'QUOTE',
      status: 'SIGNED',
      language: 'en',
      currency: 'EUR',
      signature: {
        signerName: 'Sarah Miller',
        signerRole: 'Head of Growth',
        signerEmail: 'sarah@acme.co.uk',
        signatureMode: 'DRAW',
        signatureDataUrl: VALID_PNG_DATA_URL,
        documentHash: docHash,
        signedAt: '2026-12-13T16:15:00.000Z',
      },
    })
  );

  assert.equal(signedBuf.subarray(0, 5).toString('ascii'), '%PDF-');
  assert.ok(signedBuf.length > unsignedBuf.length, 'Signed PDF with embedded PNG certificate should be larger');
});

test('buildInvoicePdfBuffer handles multi-page line-item overflow cleanly', async () => {
  const manyItems = Array.from({ length: 24 }, (_, idx) => ({
    title: `Livrable SEO & Ingénierie #${idx + 1}`,
    description: 'Optimisation technique, balises canoniques, maillage interne et suivi Search Console.',
    quantity: 1,
    unit: 'forfait',
    unitPrice: 1000,
    discountPercent: 0,
    lineTotal: 1000,
  }));

  const buf = await buildInvoicePdfBuffer(sampleInvoice({ items: manyItems, subtotalHt: 24000, totalTtc: 24000 }));
  assert.equal(buf.subarray(0, 5).toString('ascii'), '%PDF-');
  const pageMarkers = buf.toString('latin1').match(/\/Type\s*\/Page\b/g) || [];
  assert.ok(pageMarkers.length >= 2, `Expected multi-page PDF (>=2 pages), got ${pageMarkers.length}`);
});
