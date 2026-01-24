import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authenticate } from '../middleware/auth.js';
import type {
  ApiResponse,
  AdminStats,
  ModerationQueueItem,
  Report,
  ReportStatus,
  FlickCategory,
} from '@flicke/shared-types';

/** Report fields we use when mapping from Prisma */
interface ReportRow {
  id: string;
  flickId: string;
  userId: string;
  reason: string;
  details: string | null;
  status: string;
  resolvedAt: Date | null;
  resolvedById: string | null;
  createdAt: Date;
}

/** Flick with creator and reports from moderation findMany */
interface FlickWithCreatorAndReports {
  id: string;
  title: string;
  description: string | null;
  videoUrl: string;
  thumbnailUrl: string | null;
  category: string;
  isSafe: boolean;
  viewCount: number;
  appreciationCount: number;
  creatorId: string;
  createdAt: Date;
  updatedAt: Date;
  creator: { id: string; username: string; avatarUrl: string | null; trustLevel: string };
  reports: ReportRow[];
}

const resolveReportSchema = z.object({
  status: z.enum(['RESOLVED', 'REJECTED']),
  adminNotes: z.string().max(1000).optional(),
});

const moderateFlickSchema = z.object({
  isSafe: z.boolean(),
});

const banUserSchema = z.object({
  isBanned: z.boolean(),
  reason: z.string().max(500).optional(),
});

// Admin check middleware
async function requireAdmin(request: Parameters<typeof authenticate>[0], reply: Parameters<typeof authenticate>[1]): Promise<void> {
  await authenticate(request, reply);
  
  const user = request.currentUser;
  if (!user || (user.trustLevel !== 'VERIFIED' && user.trustLevel !== 'CREATOR')) {
    void reply.status(403).send({
      success: false,
      error: {
        code: 'FORBIDDEN',
        message: 'Admin access required',
      },
    });
  }
}

export async function adminRoutes(server: FastifyInstance): Promise<void> {
  // Get admin statistics
  server.get('/stats', { preHandler: requireAdmin }, async (_request, reply) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalUsers,
      totalFlicks,
      pendingReports,
      flaggedFlicks,
      newUsersToday,
      newFlicksToday,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.flick.count(),
      prisma.report.count({ where: { status: 'PENDING' } }),
      prisma.flick.count({ where: { isSafe: false } }),
      prisma.user.count({ where: { createdAt: { gte: today } } }),
      prisma.flick.count({ where: { createdAt: { gte: today } } }),
    ]);

    const response: ApiResponse<AdminStats> = {
      success: true,
      data: {
        totalUsers,
        totalFlicks,
        pendingReports,
        flaggedFlicks,
        newUsersToday,
        newFlicksToday,
      },
    };

    return reply.send(response);
  });

  // Get moderation queue
  server.get('/moderation', { preHandler: requireAdmin }, async (_request, reply) => {
    const flicksWithReports = await prisma.flick.findMany({
      where: {
        OR: [
          { isSafe: false },
          {
            reports: {
              some: { status: 'PENDING' },
            },
          },
        ],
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
        reports: {
          where: { status: 'PENDING' },
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const queueItems: ModerationQueueItem[] = flicksWithReports.map((flick: FlickWithCreatorAndReports) => ({
      flick: {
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
      reports: flick.reports.map((r: ReportRow) => ({
        id: r.id,
        flickId: r.flickId,
        userId: r.userId,
        reason: r.reason,
        details: r.details,
        status: r.status as ReportStatus,
        resolvedAt: r.resolvedAt,
        resolvedBy: r.resolvedById,
        createdAt: r.createdAt,
      })),
      reportCount: flick.reports.length,
      firstReportedAt: flick.reports[0]?.createdAt ?? flick.createdAt,
    }));

    const response: ApiResponse<ModerationQueueItem[]> = {
      success: true,
      data: queueItems,
    };

    return reply.send(response);
  });

  // Resolve report
  server.patch<{ Params: { id: string } }>('/reports/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const user = request.currentUser!;
    const { id } = request.params;
    const body = resolveReportSchema.parse(request.body);

    const report = await prisma.report.findUnique({ where: { id } });

    if (!report) {
      return reply.status(404).send({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Report not found',
        },
      });
    }

    const updatedReport = await prisma.report.update({
      where: { id },
      data: {
        status: body.status,
        adminNotes: body.adminNotes,
        resolvedAt: new Date(),
        resolvedById: user.id,
      },
    });

    const response: ApiResponse<Report> = {
      success: true,
      data: {
        id: updatedReport.id,
        flickId: updatedReport.flickId,
        userId: updatedReport.userId,
        reason: updatedReport.reason,
        details: updatedReport.details,
        status: updatedReport.status as ReportStatus,
        resolvedAt: updatedReport.resolvedAt,
        resolvedBy: updatedReport.resolvedById,
        createdAt: updatedReport.createdAt,
      },
    };

    return reply.send(response);
  });

  // Moderate flick (set isSafe)
  server.patch<{ Params: { id: string } }>('/flicks/:id/moderate', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params;
    const body = moderateFlickSchema.parse(request.body);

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

    await prisma.flick.update({
      where: { id },
      data: { isSafe: body.isSafe },
    });

    // If marking as safe, resolve all pending reports
    if (body.isSafe) {
      await prisma.report.updateMany({
        where: {
          flickId: id,
          status: 'PENDING',
        },
        data: {
          status: 'REJECTED',
          resolvedAt: new Date(),
        },
      });
    }

    return reply.send({
      success: true,
      data: { message: `Flick ${body.isSafe ? 'approved' : 'flagged'}` },
    });
  });

  // Ban/unban user
  server.patch<{ Params: { id: string } }>('/users/:id/ban', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params;
    const body = banUserSchema.parse(request.body);

    const user = await prisma.user.findUnique({ where: { id } });

    if (!user) {
      return reply.status(404).send({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'User not found',
        },
      });
    }

    await prisma.user.update({
      where: { id },
      data: { isBanned: body.isBanned },
    });

    // If banning, mark all user's flicks as unsafe
    if (body.isBanned) {
      await prisma.flick.updateMany({
        where: { creatorId: id },
        data: { isSafe: false },
      });
    }

    return reply.send({
      success: true,
      data: { message: `User ${body.isBanned ? 'banned' : 'unbanned'}` },
    });
  });

  // Get all pending reports
  server.get('/reports', { preHandler: requireAdmin }, async (_request, reply) => {
    const reports = await prisma.report.findMany({
      where: { status: 'PENDING' },
      orderBy: { createdAt: 'asc' },
      include: {
        flick: {
          select: {
            id: true,
            title: true,
            videoUrl: true,
          },
        },
        user: {
          select: {
            username: true,
          },
        },
      },
    });

    const response: ApiResponse<Report[]> = {
      success: true,
      data: reports.map((r: ReportRow) => ({
        id: r.id,
        flickId: r.flickId,
        userId: r.userId,
        reason: r.reason,
        details: r.details,
        status: r.status as ReportStatus,
        resolvedAt: r.resolvedAt,
        resolvedBy: r.resolvedById,
        createdAt: r.createdAt,
      })),
    };

    return reply.send(response);
  });
}
