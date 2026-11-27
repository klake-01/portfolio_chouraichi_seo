import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { prisma } from '../plugins/db.js';
import { LeadStatus } from '@prisma/client';
import { requireAdminAuth } from '../middleware/authGuard.js';

const submitLeadSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().max(50).optional(),
  websiteUrl: z.string().max(255).optional(),
  company: z.string().max(150).optional(),
  serviceInterest: z.string().min(2).max(100),
  goals: z.string().max(150).optional(),
  message: z.string().min(5).max(3000),
  consentGranted: z.boolean().default(true),
  sourcePage: z.string().max(255).optional(),
  referrer: z.string().max(255).optional(),
  analyticsSessionId: z.string().max(64).optional(),
  landingPage: z.string().max(255).optional(),
  utmSource: z.string().max(100).optional(),
  utmMedium: z.string().max(100).optional(),
  utmCampaign: z.string().max(100).optional(),
  userJourney: z.any().optional()
});

const updateStatusSchema = z.object({
  status: z.nativeEnum(LeadStatus)
});

const idParamSchema = z.object({
  id: z.string().uuid()
});

const bulkIdsSchema = z.object({
  ids: z.array(z.string().uuid()).min(1).max(100)
});

export const leadRoutes: FastifyPluginAsync = async (server: FastifyInstance) => {
  // Public Form Submission (Contact Section & Booking Wizard)
  server.post(
    '/api/v1/client-leads',
    {
      config: {
        rateLimit: {
          max: 10,
          timeWindow: '15 minutes'
        }
      }
    },
    async (request, reply) => {
      const parsed = submitLeadSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          error: { code: 'INVALID_INPUT', issues: parsed.error.issues }
        });
      }

      const data = parsed.data;

      const lead = await prisma.clientLead.create({
        data: {
          fullName: data.fullName,
          email: data.email,
          phone: data.phone || null,
          websiteUrl: data.websiteUrl || null,
          company: data.company || null,
          serviceInterest: data.serviceInterest,
          goals: data.goals || null,
          message: data.message,
          sourcePage: data.sourcePage || null,
          referrer: data.referrer || null,
          analyticsSessionId: data.analyticsSessionId || null,
          landingPage: data.landingPage || null,
          utmSource: data.utmSource || null,
          utmMedium: data.utmMedium || null,
          utmCampaign: data.utmCampaign || null,
          userJourney: data.userJourney || null,
          consentGranted: data.consentGranted,
          status: LeadStatus.NEW
        }
      });

      return reply.status(201).send({
        success: true,
        data: {
          leadId: lead.id,
          status: lead.status
        }
      });
    }
  );

  // Admin: List all client leads (active + soft-deleted for client view filtering)
  server.get('/api/v1/admin/leads', { preHandler: [requireAdminAuth] }, async (_request, reply) => {
    const leads = await prisma.clientLead.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        auditInquiries: true
      }
    });

    return reply.send({
      success: true,
      data: leads
    });
  });

  // Admin: Update lead status
  server.patch('/api/v1/admin/leads/:id/status', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const paramParsed = idParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    }

    const parsed = updateStatusSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: { code: 'INVALID_STATUS', issues: parsed.error.issues }
      });
    }

    const updated = await prisma.clientLead.update({
      where: { id: paramParsed.data.id },
      data: { status: parsed.data.status }
    });

    return reply.send({
      success: true,
      data: updated
    });
  });

  // Admin: Soft-delete single lead (Move to Trash)
  server.delete('/api/v1/admin/leads/:id', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const paramParsed = idParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    }

    const existing = await prisma.clientLead.findUnique({ where: { id: paramParsed.data.id } });
    if (!existing) {
      return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    }

    const updated = await prisma.clientLead.update({
      where: { id: paramParsed.data.id },
      data: { deletedAt: new Date() }
    });

    return reply.send({ success: true, data: updated });
  });

  // Admin: Bulk soft-delete leads (Move multiple to Trash)
  server.post('/api/v1/admin/leads/bulk-trash', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const parsed = bulkIdsSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: { code: 'INVALID_INPUT', issues: parsed.error.issues }
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      return tx.clientLead.updateMany({
        where: { id: { in: parsed.data.ids } },
        data: { deletedAt: new Date() }
      });
    });

    return reply.send({ success: true, data: { updatedCount: result.count } });
  });

  // Admin: Restore soft-deleted leads from Trash
  server.post('/api/v1/admin/leads/restore', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const parsed = bulkIdsSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: { code: 'INVALID_INPUT', issues: parsed.error.issues }
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      return tx.clientLead.updateMany({
        where: { id: { in: parsed.data.ids } },
        data: { deletedAt: null }
      });
    });

    return reply.send({ success: true, data: { restoredCount: result.count } });
  });

  // Admin: Permanently purge single lead
  server.delete('/api/v1/admin/leads/:id/purge', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const paramParsed = idParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    }

    const existing = await prisma.clientLead.findUnique({ where: { id: paramParsed.data.id } });
    if (!existing) {
      return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    }

    await prisma.clientLead.delete({ where: { id: paramParsed.data.id } });

    return reply.send({ success: true, data: { purgedId: paramParsed.data.id } });
  });

  // Admin: Bulk permanent purge leads inside atomic transaction
  server.post('/api/v1/admin/leads/bulk-purge', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const parsed = bulkIdsSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: { code: 'INVALID_INPUT', issues: parsed.error.issues }
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      return tx.clientLead.deleteMany({
        where: { id: { in: parsed.data.ids } }
      });
    });

    return reply.send({ success: true, data: { purgedCount: result.count } });
  });
};
