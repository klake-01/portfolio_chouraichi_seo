import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { prisma } from '../plugins/db.js';
import { AuditStatus } from '@prisma/client';
import { requireAdminAuth } from '../middleware/authGuard.js';

const submitAuditSchema = z.object({
  targetUrl: z.string().url().max(255),
  prospectEmail: z.string().email().max(255).optional(),
  notes: z.string().max(1000).optional(),
  sourcePage: z.string().max(255).optional(),
  referrer: z.string().max(255).optional(),
  analyticsSessionId: z.string().max(64).optional()
});

const updateAuditStatusSchema = z.object({
  status: z.nativeEnum(AuditStatus)
});

const idParamSchema = z.object({
  id: z.string().uuid()
});

const bulkIdsSchema = z.object({
  ids: z.array(z.string().uuid()).min(1).max(100)
});

export const auditRoutes: FastifyPluginAsync = async (server: FastifyInstance) => {
  // Public Diagnostic Ingestion (Quick Audit Modal)
  server.post(
    '/api/v1/quick-audits',
    {
      config: {
        rateLimit: {
          max: 10,
          timeWindow: '15 minutes'
        }
      }
    },
    async (request, reply) => {
      const parsed = submitAuditSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          error: { code: 'INVALID_INPUT', issues: parsed.error.issues }
        });
      }

      const { targetUrl, prospectEmail, notes, sourcePage, referrer, analyticsSessionId } = parsed.data;

      const audit = await prisma.auditInquiry.create({
        data: {
          targetUrl,
          prospectEmail: prospectEmail || null,
          notes: notes || null,
          sourcePage: sourcePage || null,
          referrer: referrer || null,
          analyticsSessionId: analyticsSessionId || null,
          status: AuditStatus.PENDING,
          auditScores: {
            mobileReady: true,
            structuredDataDetected: true,
            simulatedLcp: '1.4s',
            simulatedCls: '0.00'
          }
        }
      });

      return reply.status(201).send({
        success: true,
        data: {
          auditId: audit.id,
          status: audit.status
        }
      });
    }
  );

  // Admin: List all audits
  server.get('/api/v1/admin/audits', { preHandler: [requireAdminAuth] }, async (_request, reply) => {
    const audits = await prisma.auditInquiry.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        client: true
      }
    });

    return reply.send({
      success: true,
      data: audits
    });
  });

  // Admin: Update audit status
  server.patch('/api/v1/admin/audits/:id/status', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const paramParsed = idParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    }

    const parsed = updateAuditStatusSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: { code: 'INVALID_STATUS', issues: parsed.error.issues }
      });
    }

    const updated = await prisma.auditInquiry.update({
      where: { id: paramParsed.data.id },
      data: { status: parsed.data.status }
    });

    return reply.send({
      success: true,
      data: updated
    });
  });

  // Admin: Soft-delete single audit (Move to Trash)
  server.delete('/api/v1/admin/audits/:id', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const paramParsed = idParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    }

    const existing = await prisma.auditInquiry.findUnique({ where: { id: paramParsed.data.id } });
    if (!existing) {
      return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    }

    const updated = await prisma.auditInquiry.update({
      where: { id: paramParsed.data.id },
      data: { deletedAt: new Date() }
    });

    return reply.send({ success: true, data: updated });
  });

  // Admin: Bulk soft-delete audits
  server.post('/api/v1/admin/audits/bulk-trash', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const parsed = bulkIdsSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: { code: 'INVALID_INPUT', issues: parsed.error.issues }
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      return tx.auditInquiry.updateMany({
        where: { id: { in: parsed.data.ids } },
        data: { deletedAt: new Date() }
      });
    });

    return reply.send({ success: true, data: { updatedCount: result.count } });
  });

  // Admin: Restore soft-deleted audits
  server.post('/api/v1/admin/audits/restore', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const parsed = bulkIdsSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: { code: 'INVALID_INPUT', issues: parsed.error.issues }
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      return tx.auditInquiry.updateMany({
        where: { id: { in: parsed.data.ids } },
        data: { deletedAt: null }
      });
    });

    return reply.send({ success: true, data: { restoredCount: result.count } });
  });

  // Admin: Permanently purge single audit
  server.delete('/api/v1/admin/audits/:id/purge', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const paramParsed = idParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    }

    const existing = await prisma.auditInquiry.findUnique({ where: { id: paramParsed.data.id } });
    if (!existing) {
      return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    }

    await prisma.auditInquiry.delete({ where: { id: paramParsed.data.id } });

    return reply.send({ success: true, data: { purgedId: paramParsed.data.id } });
  });

  // Admin: Bulk permanent purge audits
  server.post('/api/v1/admin/audits/bulk-purge', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const parsed = bulkIdsSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: { code: 'INVALID_INPUT', issues: parsed.error.issues }
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      return tx.auditInquiry.deleteMany({
        where: { id: { in: parsed.data.ids } }
      });
    });

    return reply.send({ success: true, data: { purgedCount: result.count } });
  });
};
