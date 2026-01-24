import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authenticate, optionalAuth } from '../middleware/auth.js';
import type {
  ApiResponse,
  PaginatedResponse,
  Flick,
  FlickFeedItem,
  FlickCategory,
  isFlickCategory,
} from '@flicke/shared-types';

/** Shape of flick from feed findMany (include creator { username, avatarUrl }) */
interface FlickWithCreatorForFeed {
  id: string;
  title: string;
  videoUrl: string;
  thumbnailUrl: string | null;
  category: string;
  appreciationCount: number;
  creator: { username: string; avatarUrl: string | null };
}

const VALID_CATEGORIES: FlickCategory[] = ['FOOD', 'KIDS', 'FAMILY', 'LGBTQ', 'HELP', 'GENERAL'];

const createFlickSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  videoUrl: z.string().url(),
  thumbnailUrl: z.string().url().optional(),
  category: z.enum(['FOOD', 'KIDS', 'FAMILY', 'LGBTQ', 'HELP', 'GENERAL']).default('GENERAL'),
});

const querySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  pageSize: z.coerce.number().min(1).max(50).default(10),
  category: z.enum(['FOOD', 'KIDS', 'FAMILY', 'LGBTQ', 'HELP', 'GENERAL']).optional(),
});

export async function flickRoutes(server: FastifyInstance): Promise<void> {
  // Get feed (public, only safe flicks)
  server.get('/feed', { preHandler: optionalAuth }, async (request, reply) => {
    const query = querySchema.parse(request.query);
    const { page, pageSize, category } = query;

    const where = {
      isSafe: true,
      ...(category && { category }),
    };

    const [flicks, totalItems] = await Promise.all([
      prisma.flick.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          creator: {
            select: {
              username: true,
              avatarUrl: true,
            },
          },
        },
      }),
      prisma.flick.count({ where }),
    ]);

    const feedItems: FlickFeedItem[] = flicks.map((flick: FlickWithCreatorForFeed) => ({
      id: flick.id,
      title: flick.title,
      videoUrl: flick.videoUrl,
      thumbnailUrl: flick.thumbnailUrl,
      category: flick.category as FlickCategory,
      appreciationCount: flick.appreciationCount,
      creator: {
        username: flick.creator.username,
        avatarUrl: flick.creator.avatarUrl,
      },
    }));

    const response: ApiResponse<PaginatedResponse<FlickFeedItem>> = {
      success: true,
      data: {
        data: feedItems,
        pagination: {
          page,
          pageSize,
          totalItems,
          totalPages: Math.ceil(totalItems / pageSize),
          hasNext: page * pageSize < totalItems,
          hasPrevious: page > 1,
        },
      },
    };

    return reply.send(response);
  });

  // Get single flick
  server.get<{ Params: { id: string } }>('/:id', { preHandler: optionalAuth }, async (request, reply) => {
    const { id } = request.params;

    const flick = await prisma.flick.findUnique({
      where: { id },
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

    if (!flick || (!flick.isSafe && request.currentUser?.id !== flick.creatorId)) {
      return reply.status(404).send({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Flick not found',
        },
      });
    }

    // Increment view count
    await prisma.flick.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    const response: ApiResponse<Flick> = {
      success: true,
      data: {
        id: flick.id,
        title: flick.title,
        description: flick.description,
        videoUrl: flick.videoUrl,
        thumbnailUrl: flick.thumbnailUrl,
        category: flick.category as FlickCategory,
        isSafe: flick.isSafe,
        viewCount: flick.viewCount + 1,
        appreciationCount: flick.appreciationCount,
        creatorId: flick.creatorId,
        creator: {
          id: flick.creator.id,
          username: flick.creator.username,
          avatarUrl: flick.creator.avatarUrl,
          trustLevel: flick.creator.trustLevel as 'NEW' | 'TRUSTED' | 'VERIFIED' | 'CREATOR',
        },
        createdAt: flick.createdAt,
        updatedAt: flick.updatedAt,
      },
    };

    return reply.send(response);
  });

  // Create flick (authenticated)
  server.post('/', { preHandler: authenticate }, async (request, reply) => {
    const user = request.currentUser!;
    const body = createFlickSchema.parse(request.body);

    const flick = await prisma.flick.create({
      data: {
        ...body,
        creatorId: user.id,
        // Auto-approve for verified/creator users
        isSafe: user.trustLevel === 'VERIFIED' || user.trustLevel === 'CREATOR',
      },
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

    const response: ApiResponse<Flick> = {
      success: true,
      data: {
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
          trustLevel: flick.creator.trustLevel as 'NEW' | 'TRUSTED' | 'VERIFIED' | 'CREATOR',
        },
        createdAt: flick.createdAt,
        updatedAt: flick.updatedAt,
      },
    };

    return reply.status(201).send(response);
  });

  // Appreciate flick (פרגון)
  server.post<{ Params: { id: string } }>('/:id/appreciate', { preHandler: authenticate }, async (request, reply) => {
    const user = request.currentUser!;
    const { id } = request.params;

    const flick = await prisma.flick.findUnique({ where: { id } });

    if (!flick || !flick.isSafe) {
      return reply.status(404).send({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Flick not found',
        },
      });
    }

    // Check if already appreciated
    const existing = await prisma.appreciation.findUnique({
      where: {
        flickId_userId: {
          flickId: id,
          userId: user.id,
        },
      },
    });

    if (existing) {
      return reply.status(409).send({
        success: false,
        error: {
          code: 'ALREADY_APPRECIATED',
          message: 'You have already appreciated this flick',
        },
      });
    }

    await prisma.$transaction([
      prisma.appreciation.create({
        data: {
          flickId: id,
          userId: user.id,
        },
      }),
      prisma.flick.update({
        where: { id },
        data: { appreciationCount: { increment: 1 } },
      }),
    ]);

    return reply.send({
      success: true,
      data: { message: 'Appreciation added' },
    });
  });

  // Remove appreciation
  server.delete<{ Params: { id: string } }>('/:id/appreciate', { preHandler: authenticate }, async (request, reply) => {
    const user = request.currentUser!;
    const { id } = request.params;

    const appreciation = await prisma.appreciation.findUnique({
      where: {
        flickId_userId: {
          flickId: id,
          userId: user.id,
        },
      },
    });

    if (!appreciation) {
      return reply.status(404).send({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Appreciation not found',
        },
      });
    }

    await prisma.$transaction([
      prisma.appreciation.delete({
        where: {
          flickId_userId: {
            flickId: id,
            userId: user.id,
          },
        },
      }),
      prisma.flick.update({
        where: { id },
        data: { appreciationCount: { decrement: 1 } },
      }),
    ]);

    return reply.send({
      success: true,
      data: { message: 'Appreciation removed' },
    });
  });

  // Delete flick (owner only)
  server.delete<{ Params: { id: string } }>('/:id', { preHandler: authenticate }, async (request, reply) => {
    const user = request.currentUser!;
    const { id } = request.params;

    const flick = await prisma.flick.findUnique({ where: { id } });

    if (!flick) {
      return reply.status(404).send({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Flick not found',
        },
      });
    }

    if (flick.creatorId !== user.id) {
      return reply.status(403).send({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'You can only delete your own flicks',
        },
      });
    }

    await prisma.flick.delete({ where: { id } });

    return reply.send({
      success: true,
      data: { message: 'Flick deleted' },
    });
  });
}
