import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import argon2 from 'argon2';
import { prisma } from '../plugins/db.js';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8)
});

export const authRoutes: FastifyPluginAsync = async (server: FastifyInstance) => {
  // Login Endpoint
  server.post(
    '/api/v1/auth/login',
    {
      config: {
        rateLimit: {
          max: 50,
          timeWindow: '15 minutes'
        }
      }
    },
    async (request, reply) => {
      const parsed = loginSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          error: { code: 'INVALID_INPUT', message: 'Email ou mot de passe invalide.' }
        });
      }

      const { email, password } = parsed.data;

      const user = await prisma.adminUser.findUnique({
        where: { email }
      });

      if (!user) {
        return reply.status(401).send({
          success: false,
          error: { code: 'INVALID_CREDENTIALS', message: 'Identifiants incorrects.' }
        });
      }

      const isPasswordValid = await argon2.verify(user.passwordHash, password);
      if (!isPasswordValid) {
        return reply.status(401).send({
          success: false,
          error: { code: 'INVALID_CREDENTIALS', message: 'Identifiants incorrects.' }
        });
      }

      const token = server.jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        { expiresIn: '7d' }
      );

      const isHttps = request.headers['x-forwarded-proto'] === 'https' || request.protocol === 'https';
      reply.setCookie('session_token', token, {
        path: '/',
        httpOnly: true,
        secure: isHttps,
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 // 7 days
      });

      return reply.send({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
            role: user.role
          }
        }
      });
    }
  );

  // Logout Endpoint
  server.post('/api/v1/auth/logout', async (_request, reply) => {
    reply.clearCookie('session_token', { path: '/' });
    return reply.send({ success: true });
  });

  // Current Profile (Me)
  server.get('/api/v1/auth/me', async (request, reply) => {
    const token = request.cookies.session_token;
    if (!token) {
      return reply.status(401).send({ success: false, error: { code: 'UNAUTHORIZED' } });
    }

    try {
      const decoded = server.jwt.verify<{ id: string; email: string; role: string }>(token);
      const user = await prisma.adminUser.findUnique({
        where: { id: decoded.id },
        select: { id: true, email: true, fullName: true, role: true }
      });

      if (!user) {
        return reply.status(401).send({ success: false, error: { code: 'USER_NOT_FOUND' } });
      }

      return reply.send({ success: true, data: { user } });
    } catch {
      return reply.status(401).send({ success: false, error: { code: 'INVALID_TOKEN' } });
    }
  });

  // Change Password
  server.put('/api/v1/auth/password', async (request, reply) => {
    const token = request.cookies.session_token;
    if (!token) {
      return reply.status(401).send({ success: false, error: { code: 'UNAUTHORIZED' } });
    }

    let decodedUserId = '';
    try {
      const decoded = server.jwt.verify<{ id: string }>(token);
      decodedUserId = decoded.id;
    } catch {
      return reply.status(401).send({ success: false, error: { code: 'INVALID_TOKEN' } });
    }

    const parsed = changePasswordSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: { code: 'INVALID_INPUT', message: 'Le nouveau mot de passe doit comporter au moins 8 caractères.' }
      });
    }

    const { currentPassword, newPassword } = parsed.data;

    const user = await prisma.adminUser.findUnique({
      where: { id: decodedUserId }
    });

    if (!user) {
      return reply.status(404).send({ success: false, error: { code: 'USER_NOT_FOUND' } });
    }

    const isCurrentValid = await argon2.verify(user.passwordHash, currentPassword);
    if (!isCurrentValid) {
      return reply.status(400).send({
        success: false,
        error: { code: 'INCORRECT_CURRENT_PASSWORD', message: 'Le mot de passe actuel est erroné.' }
      });
    }

    const newHash = await argon2.hash(newPassword, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3
    });

    await prisma.adminUser.update({
      where: { id: user.id },
      data: { passwordHash: newHash }
    });

    return reply.send({
      success: true,
      message: 'Mot de passe mis à jour avec succès.'
    });
  });
};
