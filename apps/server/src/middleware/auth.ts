import type { FastifyReply, FastifyRequest } from 'fastify';
import { verifyAccessToken } from '../lib/jwt.js';
import { prisma } from '../lib/prisma.js';
import type { User } from '@flicke/shared-types';

// Extend FastifyRequest to include user
declare module 'fastify' {
  interface FastifyRequest {
    currentUser?: User;
  }
}

export async function authenticate(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const authHeader = request.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    void reply.status(401).send({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Missing or invalid authorization header',
      },
    });
    return;
  }

  const token = authHeader.slice(7);

  try {
    const payload = verifyAccessToken(token);
    
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user) {
      void reply.status(401).send({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'User not found',
        },
      });
      return;
    }

    if (user.isBanned) {
      void reply.status(403).send({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Your account has been suspended',
        },
      });
      return;
    }

    // Map Prisma user to shared type
    request.currentUser = {
      id: user.id,
      username: user.username,
      email: user.email,
      avatarUrl: user.avatarUrl,
      isBanned: user.isBanned,
      trustScore: user.trustScore,
      trustLevel: user.trustLevel as User['trustLevel'],
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  } catch {
    void reply.status(401).send({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Invalid or expired token',
      },
    });
  }
}

export async function optionalAuth(
  request: FastifyRequest,
  _reply: FastifyReply
): Promise<void> {
  const authHeader = request.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    return;
  }

  const token = authHeader.slice(7);

  try {
    const payload = verifyAccessToken(token);
    
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (user && !user.isBanned) {
      request.currentUser = {
        id: user.id,
        username: user.username,
        email: user.email,
        avatarUrl: user.avatarUrl,
        isBanned: user.isBanned,
        trustScore: user.trustScore,
        trustLevel: user.trustLevel as User['trustLevel'],
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      };
    }
  } catch {
    // Token invalid, but that's okay for optional auth
  }
}
