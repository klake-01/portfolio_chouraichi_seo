import crypto from 'node:crypto';
import type { FastifyPluginAsync } from 'fastify';
import { Prisma } from '@prisma/client';
import { prisma } from '../plugins/db.js';
import { requireAdminAuth } from '../middleware/authGuard.js';
import { encryptSecret, decryptSecret } from '../utils/cryptoVault.js';
import {
  computeInvoiceTotals,
  computeInvoiceDocumentHash,
  formatInvoiceNumber,
  sha256Hex,
} from '../utils/invoiceMath.js';
import {
  createInvoiceSchema,
  updateInvoiceSchema,
  invoiceProfileSchema,
  generateSignLinkSchema,
  updateInvoiceStatusSchema,
  submitSignatureSchema,
  decodeValidatedSignaturePng,
} from '../utils/invoiceValidation.js';
import {
  buildInvoicePdfBuffer,
  type InvoicePdfData,
  type InvoicePdfIssuer,
} from '../services/invoicePdfBuilder.js';

const DEFAULT_ISSUER: InvoicePdfIssuer = {
  businessName: 'Yassine Chouraichi — SEO & Web Engineering',
  tagline: 'Consultant SEO Senior & Ingénieur Full-Stack',
  email: 'contact@yassinechouraichi.com',
  phone: '+212 6 00 00 00 00',
  website: 'https://www.yassinechouraichi.com',
  addressLine1: '',
  city: 'Marrakech',
  country: 'Maroc',
  ice: '',
  rc: '',
  ifNumber: '',
  patente: '',
  bankName: '',
  rib: '',
  iban: '',
  swift: '',
  footerText: null,
};

function toNum(v: Prisma.Decimal | number | string | null | undefined): number {
  if (v === null || v === undefined) return 0;
  return Number(v);
}

async function getOrInitProfile() {
  const existing = await prisma.invoiceProfile.findUnique({ where: { profileKey: 'default' } });
  if (existing) return existing;
  return prisma.invoiceProfile.create({
    data: {
      profileKey: 'default',
      businessName: DEFAULT_ISSUER.businessName,
      tagline: DEFAULT_ISSUER.tagline,
      email: DEFAULT_ISSUER.email,
      website: DEFAULT_ISSUER.website,
      city: DEFAULT_ISSUER.city,
      country: DEFAULT_ISSUER.country,
      defaultCurrency: 'MAD',
      defaultTaxRate: 0,
      defaultPaymentTermsFr: 'Paiement par virement bancaire sous 14 jours à compter de la date d’émission.',
      defaultPaymentTermsEn: 'Payment due via bank transfer within 14 days of issue date.',
      defaultFooterFr: 'Yassine Chouraichi — Consultant SEO Senior & Ingénieur Web Full-Stack.',
      defaultFooterEn: 'Yassine Chouraichi — Senior SEO Consultant & Full-Stack Web Engineer.',
    },
  });
}

function profileToIssuer(profile: Awaited<ReturnType<typeof getOrInitProfile>>, lang: 'fr' | 'en'): InvoicePdfIssuer {
  return {
    businessName: profile.businessName,
    tagline: profile.tagline,
    email: profile.email,
    phone: profile.phone,
    website: profile.website,
    addressLine1: profile.addressLine1,
    city: profile.city,
    country: profile.country,
    ice: profile.ice,
    rc: profile.rc,
    ifNumber: profile.ifNumber,
    patente: profile.patente,
    bankName: profile.bankName,
    rib: profile.rib,
    iban: profile.iban,
    swift: profile.swift,
    footerText: lang === 'en' ? profile.defaultFooterEn : profile.defaultFooterFr,
  };
}

async function nextInvoiceNumber(docType: 'INVOICE' | 'QUOTE'): Promise<string> {
  const year = new Date().getUTCFullYear();
  const prefix = `${docType === 'QUOTE' ? 'DEV' : 'FAC'}-${year}-`;
  const latest = await prisma.invoice.findFirst({
    where: { invoiceNumber: { startsWith: prefix } },
    orderBy: { invoiceNumber: 'desc' },
    select: { invoiceNumber: true },
  });
  const lastSeq = latest ? parseInt(latest.invoiceNumber.slice(prefix.length), 10) || 0 : 0;
  return formatInvoiceNumber(docType, year, lastSeq + 1);
}

function serializeInvoice(inv: any, includeSignToken = false) {
  let signPath: string | null = null;
  if (includeSignToken && inv.encryptedSignToken) {
    try {
      const raw = decryptSecret(inv.encryptedSignToken);
      if (raw) signPath = `/sign-invoice/${raw}`;
    } catch {
      signPath = null;
    }
  }
  return {
    id: inv.id,
    invoiceNumber: inv.invoiceNumber,
    docType: inv.docType,
    status: inv.status,
    language: inv.language,
    currency: inv.currency,
    title: inv.title,
    clientLeadId: inv.clientLeadId,
    clientName: inv.clientName,
    clientCompany: inv.clientCompany,
    clientEmail: inv.clientEmail,
    clientPhone: inv.clientPhone,
    clientAddress: inv.clientAddress,
    clientCity: inv.clientCity,
    clientCountry: inv.clientCountry,
    clientTaxId: inv.clientTaxId,
    issueDate: inv.issueDate instanceof Date ? inv.issueDate.toISOString().slice(0, 10) : inv.issueDate,
    dueDate: inv.dueDate instanceof Date ? inv.dueDate.toISOString().slice(0, 10) : inv.dueDate,
    subtotalHt: toNum(inv.subtotalHt),
    discountType: inv.discountType,
    discountValue: toNum(inv.discountValue),
    discountAmount: toNum(inv.discountAmount),
    taxRate: toNum(inv.taxRate),
    taxAmount: toNum(inv.taxAmount),
    totalTtc: toNum(inv.totalTtc),
    depositPercent: toNum(inv.depositPercent),
    depositAmount: toNum(inv.depositAmount),
    balanceDue: Math.max(0, Number((toNum(inv.totalTtc) - toNum(inv.depositAmount)).toFixed(2))),
    paymentTerms: inv.paymentTerms,
    notes: inv.notes,
    issuerSnapshot: inv.issuerSnapshotJson || null,
    signPath,
    signTokenExpiresAt: inv.signTokenExpiresAt ? inv.signTokenExpiresAt.toISOString() : null,
    documentHash: inv.documentHash,
    sentAt: inv.sentAt ? inv.sentAt.toISOString() : null,
    signedAt: inv.signedAt ? inv.signedAt.toISOString() : null,
    paidAt: inv.paidAt ? inv.paidAt.toISOString() : null,
    deletedAt: inv.deletedAt ? inv.deletedAt.toISOString() : null,
    createdAt: inv.createdAt ? inv.createdAt.toISOString() : null,
    updatedAt: inv.updatedAt ? inv.updatedAt.toISOString() : null,
    items: (inv.items || []).map((it: any) => ({
      id: it.id,
      sortOrder: it.sortOrder,
      title: it.title,
      description: it.description,
      quantity: toNum(it.quantity),
      unit: it.unit,
      unitPrice: toNum(it.unitPrice),
      discountPercent: toNum(it.discountPercent),
      lineTotal: toNum(it.lineTotal),
    })),
    signature: inv.signature
      ? {
          id: inv.signature.id,
          signerName: inv.signature.signerName,
          signerRole: inv.signature.signerRole,
          signerEmail: inv.signature.signerEmail,
          signatureMode: inv.signature.signatureMode,
          signatureDataUrl: inv.signature.signatureDataUrl,
          documentHash: inv.signature.documentHash,
          signedAt: inv.signature.signedAt.toISOString(),
        }
      : null,
  };
}

function toPdfData(inv: any, fallbackIssuer: InvoicePdfIssuer): InvoicePdfData {
  const issuer: InvoicePdfIssuer = (inv.issuerSnapshotJson as InvoicePdfIssuer | null) || fallbackIssuer;
  return {
    invoiceNumber: inv.invoiceNumber,
    docType: inv.docType,
    status: inv.status,
    language: inv.language === 'en' ? 'en' : 'fr',
    currency: inv.currency,
    title: inv.title,
    clientName: inv.clientName,
    clientCompany: inv.clientCompany,
    clientEmail: inv.clientEmail,
    clientPhone: inv.clientPhone,
    clientAddress: inv.clientAddress,
    clientCity: inv.clientCity,
    clientCountry: inv.clientCountry,
    clientTaxId: inv.clientTaxId,
    issueDate: inv.issueDate,
    dueDate: inv.dueDate,
    subtotalHt: toNum(inv.subtotalHt),
    discountType: inv.discountType,
    discountValue: toNum(inv.discountValue),
    discountAmount: toNum(inv.discountAmount),
    taxRate: toNum(inv.taxRate),
    taxAmount: toNum(inv.taxAmount),
    totalTtc: toNum(inv.totalTtc),
    depositPercent: toNum(inv.depositPercent),
    depositAmount: toNum(inv.depositAmount),
    paymentTerms: inv.paymentTerms,
    notes: inv.notes,
    issuer,
    items: (inv.items || []).map((it: any) => ({
      title: it.title,
      description: it.description,
      quantity: toNum(it.quantity),
      unit: it.unit,
      unitPrice: toNum(it.unitPrice),
      discountPercent: toNum(it.discountPercent),
      lineTotal: toNum(it.lineTotal),
    })),
    signature: inv.signature
      ? {
          signerName: inv.signature.signerName,
          signerRole: inv.signature.signerRole,
          signerEmail: inv.signature.signerEmail,
          signatureMode: inv.signature.signatureMode,
          signatureDataUrl: inv.signature.signatureDataUrl,
          documentHash: inv.signature.documentHash,
          signedAt: inv.signature.signedAt,
        }
      : null,
  };
}

export const invoiceRoutes: FastifyPluginAsync = async (fastify) => {
  // =========================================================================
  // ADMIN: ISSUER PROFILE
  // =========================================================================
  fastify.get('/api/v1/admin/invoices/profile', { preHandler: [requireAdminAuth] }, async () => {
    const profile = await getOrInitProfile();
    return {
      success: true,
      data: {
        ...profile,
        defaultTaxRate: toNum(profile.defaultTaxRate),
      },
    };
  });

  fastify.put('/api/v1/admin/invoices/profile', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const parsed = invoiceProfileSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Invalid issuer profile payload', details: parsed.error.flatten() });
    }
    const existing = await getOrInitProfile();
    const updated = await prisma.invoiceProfile.update({
      where: { id: existing.id },
      data: parsed.data,
    });
    return { success: true, data: { ...updated, defaultTaxRate: toNum(updated.defaultTaxRate) } };
  });

  // =========================================================================
  // ADMIN: INVOICE CRUD & WORKFLOW
  // =========================================================================
  fastify.get('/api/v1/admin/invoices', { preHandler: [requireAdminAuth] }, async (request) => {
    const q = request.query as { status?: string; docType?: string; search?: string; includeDeleted?: string };
    const where: Prisma.InvoiceWhereInput = {
      deletedAt: q.includeDeleted === 'true' ? undefined : null,
    };
    if (q.status && q.status !== 'ALL') {
      where.status = q.status as any;
    }
    if (q.docType && q.docType !== 'ALL') {
      where.docType = q.docType as any;
    }
    if (q.search && q.search.trim()) {
      const term = q.search.trim();
      where.OR = [
        { invoiceNumber: { contains: term, mode: 'insensitive' } },
        { clientName: { contains: term, mode: 'insensitive' } },
        { clientCompany: { contains: term, mode: 'insensitive' } },
        { clientEmail: { contains: term, mode: 'insensitive' } },
        { title: { contains: term, mode: 'insensitive' } },
      ];
    }

    const invoices = await prisma.invoice.findMany({
      where,
      include: {
        items: { orderBy: { sortOrder: 'asc' } },
        signature: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const active = invoices.filter((i) => !i.deletedAt);
    const kpis = {
      totalCount: active.length,
      draftCount: active.filter((i) => i.status === 'DRAFT').length,
      sentCount: active.filter((i) => i.status === 'SENT').length,
      signedCount: active.filter((i) => i.status === 'SIGNED').length,
      paidCount: active.filter((i) => i.status === 'PAID').length,
      totalAmountMad: active
        .filter((i) => i.currency === 'MAD' && i.status !== 'CANCELLED')
        .reduce((acc, i) => acc + toNum(i.totalTtc), 0),
      paidAmountMad: active
        .filter((i) => i.currency === 'MAD' && i.status === 'PAID')
        .reduce((acc, i) => acc + toNum(i.totalTtc), 0),
    };

    return {
      success: true,
      data: {
        kpis,
        invoices: invoices.map((i) => serializeInvoice(i, true)),
      },
    };
  });

  fastify.post('/api/v1/admin/invoices', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const parsed = createInvoiceSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Invalid invoice payload', details: parsed.error.flatten() });
    }
    const d = parsed.data;
    const totals = computeInvoiceTotals({
      items: d.items,
      discountType: d.discountType,
      discountValue: d.discountValue,
      taxRate: d.taxRate,
      depositPercent: d.depositPercent,
    });
    const profile = await getOrInitProfile();
    const issuerSnapshot = profileToIssuer(profile, d.language);
    const invoiceNumber = await nextInvoiceNumber(d.docType);
    const adminUser = (request as any).user as { id?: string } | undefined;

    const created = await prisma.invoice.create({
      data: {
        invoiceNumber,
        docType: d.docType,
        status: 'DRAFT',
        language: d.language,
        currency: d.currency,
        title: d.title || null,
        clientLeadId: d.clientLeadId || null,
        clientName: d.clientName,
        clientCompany: d.clientCompany || null,
        clientEmail: d.clientEmail,
        clientPhone: d.clientPhone || null,
        clientAddress: d.clientAddress || null,
        clientCity: d.clientCity || null,
        clientCountry: d.clientCountry || null,
        clientTaxId: d.clientTaxId || null,
        issueDate: new Date(`${d.issueDate}T00:00:00.000Z`),
        dueDate: new Date(`${d.dueDate}T00:00:00.000Z`),
        subtotalHt: totals.subtotalHt,
        discountType: totals.discountType,
        discountValue: totals.discountValue,
        discountAmount: totals.discountAmount,
        taxRate: totals.taxRate,
        taxAmount: totals.taxAmount,
        totalTtc: totals.totalTtc,
        depositPercent: totals.depositPercent,
        depositAmount: totals.depositAmount,
        paymentTerms:
          d.paymentTerms ||
          (d.language === 'en' ? profile.defaultPaymentTermsEn : profile.defaultPaymentTermsFr) ||
          null,
        notes: d.notes || null,
        issuerSnapshotJson: issuerSnapshot as unknown as Prisma.InputJsonValue,
        createdById: adminUser?.id || null,
        items: {
          create: totals.items.map((it, idx) => ({
            sortOrder: idx,
            title: it.title,
            description: it.description,
            quantity: it.quantity,
            unit: it.unit,
            unitPrice: it.unitPrice,
            discountPercent: it.discountPercent,
            lineTotal: it.lineTotal,
          })),
        },
      },
      include: {
        items: { orderBy: { sortOrder: 'asc' } },
        signature: true,
      },
    });

    return reply.status(201).send({ success: true, data: serializeInvoice(created, true) });
  });

  fastify.get('/api/v1/admin/invoices/:id', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const inv = await prisma.invoice.findUnique({
      where: { id },
      include: { items: { orderBy: { sortOrder: 'asc' } }, signature: true },
    });
    if (!inv) return reply.status(404).send({ error: 'Invoice not found' });
    return { success: true, data: serializeInvoice(inv, true) };
  });

  fastify.put('/api/v1/admin/invoices/:id', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const existing = await prisma.invoice.findUnique({ where: { id }, include: { signature: true } });
    if (!existing) return reply.status(404).send({ error: 'Invoice not found' });
    if (existing.status === 'SIGNED' || existing.status === 'PAID' || existing.signature) {
      return reply.status(409).send({
        error: 'Signed or paid invoices are cryptographically locked and cannot be edited. Duplicate it to issue a new document.',
      });
    }

    const parsed = updateInvoiceSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Invalid invoice payload', details: parsed.error.flatten() });
    }
    const d = parsed.data;
    const totals = computeInvoiceTotals({
      items: d.items,
      discountType: d.discountType,
      discountValue: d.discountValue,
      taxRate: d.taxRate,
      depositPercent: d.depositPercent,
    });
    const profile = await getOrInitProfile();
    const issuerSnapshot = profileToIssuer(profile, d.language);

    const updated = await prisma.$transaction(async (tx) => {
      await tx.invoiceItem.deleteMany({ where: { invoiceId: id } });
      return tx.invoice.update({
        where: { id },
        data: {
          docType: d.docType,
          language: d.language,
          currency: d.currency,
          title: d.title || null,
          clientLeadId: d.clientLeadId || null,
          clientName: d.clientName,
          clientCompany: d.clientCompany || null,
          clientEmail: d.clientEmail,
          clientPhone: d.clientPhone || null,
          clientAddress: d.clientAddress || null,
          clientCity: d.clientCity || null,
          clientCountry: d.clientCountry || null,
          clientTaxId: d.clientTaxId || null,
          issueDate: new Date(`${d.issueDate}T00:00:00.000Z`),
          dueDate: new Date(`${d.dueDate}T00:00:00.000Z`),
          subtotalHt: totals.subtotalHt,
          discountType: totals.discountType,
          discountValue: totals.discountValue,
          discountAmount: totals.discountAmount,
          taxRate: totals.taxRate,
          taxAmount: totals.taxAmount,
          totalTtc: totals.totalTtc,
          depositPercent: totals.depositPercent,
          depositAmount: totals.depositAmount,
          paymentTerms: d.paymentTerms || null,
          notes: d.notes || null,
          issuerSnapshotJson: issuerSnapshot as unknown as Prisma.InputJsonValue,
          items: {
            create: totals.items.map((it, idx) => ({
              sortOrder: idx,
              title: it.title,
              description: it.description,
              quantity: it.quantity,
              unit: it.unit,
              unitPrice: it.unitPrice,
              discountPercent: it.discountPercent,
              lineTotal: it.lineTotal,
            })),
          },
        },
        include: { items: { orderBy: { sortOrder: 'asc' } }, signature: true },
      });
    });

    return { success: true, data: serializeInvoice(updated, true) };
  });

  fastify.post('/api/v1/admin/invoices/:id/duplicate', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = (request.body || {}) as { targetDocType?: 'INVOICE' | 'QUOTE' };
    const source = await prisma.invoice.findUnique({
      where: { id },
      include: { items: { orderBy: { sortOrder: 'asc' } } },
    });
    if (!source) return reply.status(404).send({ error: 'Invoice not found' });

    const targetDocType = body.targetDocType === 'INVOICE' || body.targetDocType === 'QUOTE' ? body.targetDocType : source.docType;
    const invoiceNumber = await nextInvoiceNumber(targetDocType);
    const today = new Date();
    const due = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000);

    const copy = await prisma.invoice.create({
      data: {
        invoiceNumber,
        docType: targetDocType,
        status: 'DRAFT',
        language: source.language,
        currency: source.currency,
        title: source.title,
        clientLeadId: source.clientLeadId,
        clientName: source.clientName,
        clientCompany: source.clientCompany,
        clientEmail: source.clientEmail,
        clientPhone: source.clientPhone,
        clientAddress: source.clientAddress,
        clientCity: source.clientCity,
        clientCountry: source.clientCountry,
        clientTaxId: source.clientTaxId,
        issueDate: today,
        dueDate: due,
        subtotalHt: source.subtotalHt,
        discountType: source.discountType,
        discountValue: source.discountValue,
        discountAmount: source.discountAmount,
        taxRate: source.taxRate,
        taxAmount: source.taxAmount,
        totalTtc: source.totalTtc,
        depositPercent: source.depositPercent,
        depositAmount: source.depositAmount,
        paymentTerms: source.paymentTerms,
        notes: source.notes,
        issuerSnapshotJson: source.issuerSnapshotJson ?? Prisma.JsonNull,
        items: {
          create: source.items.map((it, idx) => ({
            sortOrder: idx,
            title: it.title,
            description: it.description,
            quantity: it.quantity,
            unit: it.unit,
            unitPrice: it.unitPrice,
            discountPercent: it.discountPercent,
            lineTotal: it.lineTotal,
          })),
        },
      },
      include: { items: { orderBy: { sortOrder: 'asc' } }, signature: true },
    });

    return reply.status(201).send({ success: true, data: serializeInvoice(copy, true) });
  });

  fastify.post('/api/v1/admin/invoices/:id/sign-link', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const parsed = generateSignLinkSchema.safeParse(request.body || {});
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Invalid sign-link options', details: parsed.error.flatten() });
    }
    const existing = await prisma.invoice.findUnique({ where: { id }, include: { signature: true } });
    if (!existing) return reply.status(404).send({ error: 'Invoice not found' });
    if (existing.status === 'CANCELLED') {
      return reply.status(409).send({ error: 'Cannot generate signing link for a cancelled invoice' });
    }

    const rawToken = crypto.randomBytes(32).toString('base64url');
    const tokenHash = sha256Hex(rawToken);
    const encryptedToken = encryptSecret(rawToken);
    const expiresAt = new Date(Date.now() + parsed.data.expiresInDays * 24 * 60 * 60 * 1000);

    const updated = await prisma.invoice.update({
      where: { id },
      data: {
        signTokenHash: tokenHash,
        encryptedSignToken: encryptedToken,
        signTokenExpiresAt: expiresAt,
        status: existing.status === 'DRAFT' ? 'SENT' : existing.status,
        sentAt: existing.sentAt || new Date(),
      },
      include: { items: { orderBy: { sortOrder: 'asc' } }, signature: true },
    });

    return {
      success: true,
      data: {
        token: rawToken,
        signPath: `/sign-invoice/${rawToken}`,
        expiresAt: expiresAt.toISOString(),
        invoice: serializeInvoice(updated, true),
      },
    };
  });

  fastify.patch('/api/v1/admin/invoices/:id/status', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const parsed = updateInvoiceStatusSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Invalid status', details: parsed.error.flatten() });
    }
    const existing = await prisma.invoice.findUnique({ where: { id } });
    if (!existing) return reply.status(404).send({ error: 'Invoice not found' });

    const nextStatus = parsed.data.status;
    const updated = await prisma.invoice.update({
      where: { id },
      data: {
        status: nextStatus,
        paidAt: nextStatus === 'PAID' ? existing.paidAt || new Date() : existing.paidAt,
        sentAt: nextStatus === 'SENT' ? existing.sentAt || new Date() : existing.sentAt,
      },
      include: { items: { orderBy: { sortOrder: 'asc' } }, signature: true },
    });
    return { success: true, data: serializeInvoice(updated, true) };
  });

  fastify.delete('/api/v1/admin/invoices/:id', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const q = request.query as { permanent?: string };
    const existing = await prisma.invoice.findUnique({ where: { id } });
    if (!existing) return reply.status(404).send({ error: 'Invoice not found' });

    if (q.permanent === 'true') {
      await prisma.invoice.delete({ where: { id } });
      return { success: true, purged: true };
    }
    await prisma.invoice.update({ where: { id }, data: { deletedAt: new Date() } });
    return { success: true, softDeleted: true };
  });

  fastify.post('/api/v1/admin/invoices/:id/restore', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const existing = await prisma.invoice.findUnique({ where: { id } });
    if (!existing) return reply.status(404).send({ error: 'Invoice not found' });
    const restored = await prisma.invoice.update({
      where: { id },
      data: { deletedAt: null },
      include: { items: { orderBy: { sortOrder: 'asc' } }, signature: true },
    });
    return { success: true, data: serializeInvoice(restored, true) };
  });

  fastify.get('/api/v1/admin/invoices/:id/pdf', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const inv = await prisma.invoice.findUnique({
      where: { id },
      include: { items: { orderBy: { sortOrder: 'asc' } }, signature: true },
    });
    if (!inv) return reply.status(404).send({ error: 'Invoice not found' });

    const profile = await getOrInitProfile();
    const pdfBuf = await buildInvoicePdfBuffer(toPdfData(inv, profileToIssuer(profile, inv.language === 'en' ? 'en' : 'fr')));
    const suffix = inv.signature ? '-SIGNED' : '';
    reply
      .header('Content-Type', 'application/pdf')
      .header('Content-Disposition', `attachment; filename="${inv.invoiceNumber}${suffix}.pdf"`)
      .header('Cache-Control', 'no-store');
    return reply.send(pdfBuf);
  });

  // =========================================================================
  // PUBLIC CLIENT E-SIGNATURE PORTAL ROUTES (Token-Gated + Rate-Limited)
  // =========================================================================
  async function findBySignToken(rawToken: string) {
    if (!rawToken || rawToken.length < 20 || rawToken.length > 128) return null;
    const hash = sha256Hex(rawToken);
    return prisma.invoice.findFirst({
      where: { signTokenHash: hash, deletedAt: null },
      include: { items: { orderBy: { sortOrder: 'asc' } }, signature: true },
    });
  }

  fastify.get(
    '/api/v1/public/invoices/sign/:token',
    { config: { rateLimit: { max: 30, timeWindow: '15 minutes' } } },
    async (request, reply) => {
      const { token } = request.params as { token: string };
      const inv = await findBySignToken(token);
      if (!inv) return reply.status(404).send({ error: 'Signing link is invalid or no longer available.' });
      if (inv.status === 'CANCELLED') {
        return reply.status(410).send({ error: 'This document has been cancelled by the issuer.' });
      }
      if (!inv.signature && inv.signTokenExpiresAt && inv.signTokenExpiresAt.getTime() < Date.now()) {
        return reply.status(410).send({ error: 'This signing link has expired. Please request a new link.' });
      }
      return { success: true, data: serializeInvoice(inv, false) };
    }
  );

  fastify.get(
    '/api/v1/public/invoices/sign/:token/pdf',
    { config: { rateLimit: { max: 30, timeWindow: '15 minutes' } } },
    async (request, reply) => {
      const { token } = request.params as { token: string };
      const inv = await findBySignToken(token);
      if (!inv) return reply.status(404).send({ error: 'Signing link is invalid.' });
      if (inv.status === 'CANCELLED') return reply.status(410).send({ error: 'Document cancelled.' });
      if (!inv.signature && inv.signTokenExpiresAt && inv.signTokenExpiresAt.getTime() < Date.now()) {
        return reply.status(410).send({ error: 'Signing link expired.' });
      }
      const profile = await getOrInitProfile();
      const pdfBuf = await buildInvoicePdfBuffer(toPdfData(inv, profileToIssuer(profile, inv.language === 'en' ? 'en' : 'fr')));
      const suffix = inv.signature ? '-SIGNED' : '';
      reply
        .header('Content-Type', 'application/pdf')
        .header('Content-Disposition', `attachment; filename="${inv.invoiceNumber}${suffix}.pdf"`)
        .header('Cache-Control', 'no-store');
      return reply.send(pdfBuf);
    }
  );

  fastify.post(
    '/api/v1/public/invoices/sign/:token',
    { config: { rateLimit: { max: 15, timeWindow: '15 minutes' } } },
    async (request, reply) => {
      const { token } = request.params as { token: string };
      const inv = await findBySignToken(token);
      if (!inv) return reply.status(404).send({ error: 'Signing link is invalid.' });
      if (inv.status === 'CANCELLED') return reply.status(410).send({ error: 'This document has been cancelled.' });
      if (inv.signature || inv.status === 'SIGNED' || inv.status === 'PAID') {
        return reply.status(409).send({ error: 'This document has already been signed and sealed.' });
      }
      if (inv.signTokenExpiresAt && inv.signTokenExpiresAt.getTime() < Date.now()) {
        return reply.status(410).send({ error: 'This signing link has expired.' });
      }

      const parsed = submitSignatureSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({ error: 'Invalid signature submission', details: parsed.error.flatten() });
      }

      let pngBuf: Buffer;
      try {
        pngBuf = decodeValidatedSignaturePng(parsed.data.signatureDataUrl);
      } catch (err) {
        return reply.status(400).send({ error: (err as Error).message });
      }

      const signedAt = new Date();
      const docHash = computeInvoiceDocumentHash({
        invoiceNumber: inv.invoiceNumber,
        docType: inv.docType,
        currency: inv.currency,
        clientName: inv.clientName,
        clientEmail: inv.clientEmail,
        totalTtc: toNum(inv.totalTtc).toFixed(2),
        items: inv.items.map((it) => ({
          title: it.title,
          quantity: toNum(it.quantity).toFixed(2),
          unitPrice: toNum(it.unitPrice).toFixed(2),
          lineTotal: toNum(it.lineTotal).toFixed(2),
        })),
        signerName: parsed.data.signerName,
        signedAtIso: signedAt.toISOString(),
        signaturePngHash: sha256Hex(pngBuf),
      });

      const ipHash = request.ip ? sha256Hex(request.ip) : null;
      const ua = typeof request.headers['user-agent'] === 'string' ? request.headers['user-agent'].slice(0, 500) : null;

      const updated = await prisma.$transaction(async (tx) => {
        await tx.invoiceSignature.create({
          data: {
            invoiceId: inv.id,
            signerName: parsed.data.signerName,
            signerRole: parsed.data.signerRole || null,
            signerEmail: parsed.data.signerEmail || inv.clientEmail,
            signatureMode: parsed.data.signatureMode,
            signatureDataUrl: parsed.data.signatureDataUrl,
            consentAccepted: true,
            documentHash: docHash,
            ipHash,
            userAgent: ua,
            signedAt,
          },
        });
        return tx.invoice.update({
          where: { id: inv.id },
          data: {
            status: 'SIGNED',
            signedAt,
            documentHash: docHash,
          },
          include: { items: { orderBy: { sortOrder: 'asc' } }, signature: true },
        });
      });

      return {
        success: true,
        data: serializeInvoice(updated, false),
      };
    }
  );
};
