import { FastifyRequest, FastifyReply } from 'fastify';

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  role: string;
}

export interface AuthenticatedRequest extends FastifyRequest {
  adminUser?: AuthenticatedAdmin;
}

/**
 * Reusable Fastify preHandler guard ensuring an active, valid signed JWT
 * cookie (`session_token`) is present before executing admin route handlers.
 */
export async function requireAdminAuth(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const token = request.cookies.session_token;
  if (!token) {
    reply.status(401).send({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Authentification requise.' }
    });
    return;
  }

  try {
    const decoded = request.server.jwt.verify<AuthenticatedAdmin>(token);
    (request as AuthenticatedRequest).adminUser = decoded;
  } catch {
    reply.status(401).send({
      success: false,
      error: { code: 'INVALID_TOKEN', message: 'Session expirée ou jeton invalide.' }
    });
    return;
  }
}
