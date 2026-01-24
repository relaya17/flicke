import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { authenticate } from '../middleware/auth.js';
import type { ApiResponse, User, PublicUser, Flick, FlickCategory } from '@flicke/shared-types';

/** Shape of flick from findMany with include creator { id, username, avatarUrl, trustLevel } */
type FlickWithCreator = Prisma.FlickGetPayload<{
  include: { creator: { select: { id: true; username: true; avatarUrl: true; trustLevel: true } } };
}>;

const updateProfileSchema = z.object({
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/).optional(),
  avatarUrl: z.string().url().nullable().optional(),
});

export async function userRoutes(server: FastifyInstance): Promise<void> {
  // Get current user profile
  server.get('/me', { preHandler: authenticate }, async (request, reply) => {
    const user = request.currentUser!;

    const response: ApiResponse<User> = {
      success: true,
      data: user,
    };

    return reply.send(response);
  });

  // Update current user profile
  server.patch('/me', { preHandler: authenticate }, async (request, reply) => {
    const user = request.currentUser!;
    const body = updateProfileSchema.parse(request.body);

    // Check if username is taken
    if (body.username) {
      const existing = await prisma.user.findFirst({
        where: {
          username: body.username,
          NOT: { id: user.id },
        },
      });

      if (existing) {
        return reply.status(409).send({
          success: false,
          error: {
            code: 'USERNAME_TAKEN',
            message: 'Username is already taken',
          },
        });
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: body,
    });

    const response: ApiResponse<User> = {
      success: true,
      data: {
        id: updatedUser.id,
        username: updatedUser.username,
        email: updatedUser.email,
        avatarUrl: updatedUser.avatarUrl,
        isBanned: updatedUser.isBanned,
        trustScore: updatedUser.trustScore,
        trustLevel: updatedUser.trustLevel as User['trustLevel'],
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt,
      },
    };

    return reply.send(response);
  });

  // Get user's flicks
  server.get('/me/flicks', { preHandler: authenticate }, async (request, reply) => {
    const user = request.currentUser!;

    const flicks = await prisma.flick.findMany({
      where: { creatorId: user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        creator: {
          select: {
            id: true,
            username: true,
            avatarUrl: true,
            trustLevel: true,
          },
        },
      },
    });

    const response: ApiResponse<Flick[]> = {
      success: true,
      data: flicks.map((flick: FlickWithCreator) => ({
        id: flick.id,
        title: flick.title,
        description: flick.description,
        videoUrl: flick.videoUrl,
        thumbnailUrl: flick.thumbnailUrl,
        category: flick.category as FlickCategory,
        isSafe: flick.isSafe,
        viewCount: flick.viewCount,
        appreciationCount: flick.appreciationCount,
        creatorId: flick.creatorId,
        creator: {
          id: flick.creator.id,
          username: flick.creator.username,
          avatarUrl: flick.creator.avatarUrl,
          trustLevel: flick.creator.trustLevel as User['trustLevel'],
        },
        createdAt: flick.createdAt,
        updatedAt: flick.updatedAt,
      })),
    };

    return reply.send(response);
  });

  // Get public user profile
  server.get<{ Params: { username: string } }>('/:username', async (request, reply) => {
    const { username } = request.params;

    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        avatarUrl: true,
        trustLevel: true,
      },
    });

    if (!user) {
      return reply.status(404).send({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'User not found',
        },
      });
    }

    const response: ApiResponse<PublicUser> = {
      success: true,
      data: {
        id: user.id,
        username: user.username,
        avatarUrl: user.avatarUrl,
        trustLevel: user.trustLevel as PublicUser['trustLevel'],
      },
    };

    return reply.send(response);
  });

  // Get user's public flicks
  server.get<{ Params: { username: string } }>('/:username/flicks', async (request, reply) => {
    const { username } = request.params;

    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      return reply.status(404).send({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'User not found',
        },
      });
    }

    const flicks = await prisma.flick.findMany({
      where: {
        creatorId: user.id,
        isSafe: true,
      },
      orderBy: { createdAt: 'desc' },
      include: {
        creator: {
          select: {
            id: true,
            username: true,
            avatarUrl: true,
            trustLevel: true,
          },
        },
      },
    });

    const response: ApiResponse<Flick[]> = {
      success: true,
      data: flicks.map((flick: FlickWithCreator) => ({
        id: flick.id,
        title: flick.title,
        description: flick.description,
        videoUrl: flick.videoUrl,
        thumbnailUrl: flick.thumbnailUrl,
        category: flick.category as FlickCategory,
        isSafe: flick.isSafe,
        viewCount: flick.viewCount,
        appreciationCount: flick.appreciationCount,
        creatorId: flick.creatorId,
        creator: {
          id: flick.creator.id,
          username: flick.creator.username,
          avatarUrl: flick.creator.avatarUrl,
          trustLevel: flick.creator.trustLevel as User['trustLevel'],
        },
        createdAt: flick.createdAt,
        updatedAt: flick.updatedAt,
      })),
    };

    return reply.send(response);
  });
}
