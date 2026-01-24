import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authenticate } from '../middleware/auth.js';
import type { ApiResponse, Report, ReportStatus } from '@flicke/shared-types';

/** Shape of report from prisma.report.findMany */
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

const createReportSchema = z.object({
  flickId: z.string().uuid(),
  reason: z.string().min(5).max(500),
  details: z.string().max(1000).optional(),
});

export async function reportRoutes(server: FastifyInstance): Promise<void> {
  // Create report
  server.post('/', { preHandler: authenticate }, async (request, reply) => {
    const user = request.currentUser!;
    const body = createReportSchema.parse(request.body);

    // Check if flick exists
    const flick = await prisma.flick.findUnique({
      where: { id: body.flickId },
    });

    if (!flick) {
      return reply.status(404).send({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Flick not found',
        },
      });
    }

    // Check if user already reported this flick
    const existingReport = await prisma.report.findFirst({
      where: {
        flickId: body.flickId,
        userId: user.id,
        status: 'PENDING',
      },
    });

    if (existingReport) {
      return reply.status(409).send({
        success: false,
        error: {
          code: 'ALREADY_REPORTED',
          message: 'You have already reported this flick',
        },
      });
    }

    const report = await prisma.report.create({
      data: {
        flickId: body.flickId,
        userId: user.id,
        reason: body.reason,
        details: body.details,
      },
    });

    const response: ApiResponse<Report> = {
      success: true,
      data: {
        id: report.id,
        flickId: report.flickId,
        userId: report.userId,
        reason: report.reason,
        details: report.details,
        status: report.status as ReportStatus,
        resolvedAt: report.resolvedAt,
        resolvedBy: report.resolvedById,
        createdAt: report.createdAt,
      },
    };

    return reply.status(201).send(response);
  });

  // Get user's reports
  server.get('/my', { preHandler: authenticate }, async (request, reply) => {
    const user = request.currentUser!;

    const reports = await prisma.report.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });

    const response: ApiResponse<Report[]> = {
      success: true,
      data: reports.map((report: ReportRow) => ({
        id: report.id,
        flickId: report.flickId,
        userId: report.userId,
        reason: report.reason,
        details: report.details,
        status: report.status as ReportStatus,
        resolvedAt: report.resolvedAt,
        resolvedBy: report.resolvedById,
        createdAt: report.createdAt,
      })),
    };

    return reply.send(response);
  });
}
