import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { hashPassword, verifyPassword } from '../lib/password.js';
import { generateTokens, verifyRefreshToken } from '../lib/jwt.js';
import type { ApiResponse, AuthenticatedUser } from '@flicke/shared-types';

const registerSchema = z.object({
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/),
  email: z.string().email(),
  password: z.string().min(8).max(100),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

const refreshSchema = z.object({
  refreshToken: z.string(),
});

export async function authRoutes(server: FastifyInstance): Promise<void> {
  // Register new user
  server.post('/register', async (request, reply) => {
    const body = registerSchema.parse(request.body);

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: body.email },
          { username: body.username },
        ],
      },
    });

    if (existingUser) {
      return reply.status(409).send({
        success: false,
        error: {
          code: 'USER_EXISTS',
          message: existingUser.email === body.email 
            ? 'Email already in use' 
            : 'Username already taken',
        },
      });
    }

    const hashedPassword = await hashPassword(body.password);

    const user = await prisma.user.create({
      data: {
        username: body.username,
        email: body.email,
        password: hashedPassword,
      },
    });

    const tokens = generateTokens({ userId: user.id, username: user.username });

    // Store refresh token
    await prisma.refreshToken.create({
      data: {
        token: tokens.refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    const response: ApiResponse<AuthenticatedUser> = {
      success: true,
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          avatarUrl: user.avatarUrl,
          isBanned: user.isBanned,
          trustScore: user.trustScore,
          trustLevel: user.trustLevel as 'NEW',
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
        tokens,
      },
    };

    return reply.status(201).send(response);
  });

  // Login
  server.post('/login', async (request, reply) => {
    const body = loginSchema.parse(request.body);

    const user = await prisma.user.findUnique({
      where: { email: body.email },
    });

    if (!user) {
      return reply.status(401).send({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password',
        },
      });
    }

    if (user.isBanned) {
      return reply.status(403).send({
        success: false,
        error: {
          code: 'ACCOUNT_BANNED',
          message: 'Your account has been suspended',
        },
      });
    }

    const isValidPassword = await verifyPassword(body.password, user.password);

    if (!isValidPassword) {
      return reply.status(401).send({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password',
        },
      });
    }

    const tokens = generateTokens({ userId: user.id, username: user.username });

    // Store refresh token
    await prisma.refreshToken.create({
      data: {
        token: tokens.refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    const response: ApiResponse<AuthenticatedUser> = {
      success: true,
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          avatarUrl: user.avatarUrl,
          isBanned: user.isBanned,
          trustScore: user.trustScore,
          trustLevel: user.trustLevel as 'NEW' | 'TRUSTED' | 'VERIFIED' | 'CREATOR',
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
        tokens,
      },
    };

    return reply.send(response);
  });

  // Refresh token
  server.post('/refresh', async (request, reply) => {
    const body = refreshSchema.parse(request.body);

    const storedToken = await prisma.refreshToken.findUnique({
      where: { token: body.refreshToken },
    });

    if (!storedToken || storedToken.expiresAt < new Date()) {
      return reply.status(401).send({
        success: false,
        error: {
          code: 'INVALID_TOKEN',
          message: 'Invalid or expired refresh token',
        },
      });
    }

    try {
      const payload = verifyRefreshToken(body.refreshToken);
      
      const user = await prisma.user.findUnique({
        where: { id: payload.userId },
      });

      if (!user || user.isBanned) {
        return reply.status(401).send({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not found or banned',
          },
        });
      }

      // Delete old refresh token
      await prisma.refreshToken.delete({
        where: { token: body.refreshToken },
      });

      const tokens = generateTokens({ userId: user.id, username: user.username });

      // Store new refresh token
      await prisma.refreshToken.create({
        data: {
          token: tokens.refreshToken,
          userId: user.id,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });

      return reply.send({
        success: true,
        data: { tokens },
      });
    } catch {
      return reply.status(401).send({
        success: false,
        error: {
          code: 'INVALID_TOKEN',
          message: 'Invalid refresh token',
        },
      });
    }
  });

  // Logout
  server.post('/logout', async (request, reply) => {
    const body = refreshSchema.parse(request.body);

    await prisma.refreshToken.deleteMany({
      where: { token: body.refreshToken },
    });

    return reply.send({
      success: true,
      data: { message: 'Logged out successfully' },
    });
  });
}
