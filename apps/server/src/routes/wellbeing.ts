import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authenticate } from '../middleware/auth.js';
import type { ApiResponse, WellbeingSession, WellbeingSettings, SafeSpaceResource } from '@flicke/shared-types';

/** Shape of SafeSpaceResource from prisma.safeSpaceResource.findMany */
interface SafeSpaceResourceRow {
  id: string;
  title: string;
  description: string;
  category: string;
  url: string | null;
  phoneNumber: string | null;
  isEmergency: boolean;
  countryCode: string;
}

const updateSettingsSchema = z.object({
  reminderInterval: z.number().min(5).max(120).optional(),
  dailyLimit: z.number().min(15).max(480).nullable().optional(),
  isEnabled: z.boolean().optional(),
});

const updateSessionSchema = z.object({
  totalWatchTime: z.number().min(0).optional(),
  flicksWatched: z.number().min(0).optional(),
  breaksTaken: z.number().min(0).optional(),
});

export async function wellbeingRoutes(server: FastifyInstance): Promise<void> {
  // Get wellbeing settings
  server.get('/settings', { preHandler: authenticate }, async (request, reply) => {
    const user = request.currentUser!;

    let settings = await prisma.wellbeingSettings.findUnique({
      where: { userId: user.id },
    });

    // Create default settings if not exists
    if (!settings) {
      settings = await prisma.wellbeingSettings.create({
        data: {
          userId: user.id,
        },
      });
    }

    const response: ApiResponse<WellbeingSettings> = {
      success: true,
      data: {
        userId: settings.userId,
        reminderInterval: settings.reminderInterval,
        dailyLimit: settings.dailyLimit,
        isEnabled: settings.isEnabled,
      },
    };

    return reply.send(response);
  });

  // Update wellbeing settings
  server.patch('/settings', { preHandler: authenticate }, async (request, reply) => {
    const user = request.currentUser!;
    const body = updateSettingsSchema.parse(request.body);

    const settings = await prisma.wellbeingSettings.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        ...body,
      },
      update: body,
    });

    const response: ApiResponse<WellbeingSettings> = {
      success: true,
      data: {
        userId: settings.userId,
        reminderInterval: settings.reminderInterval,
        dailyLimit: settings.dailyLimit,
        isEnabled: settings.isEnabled,
      },
    };

    return reply.send(response);
  });

  // Start new session
  server.post('/sessions', { preHandler: authenticate }, async (request, reply) => {
    const user = request.currentUser!;

    // End any existing active session
    await prisma.wellbeingSession.updateMany({
      where: {
        userId: user.id,
        endTime: null,
      },
      data: {
        endTime: new Date(),
      },
    });

    const session = await prisma.wellbeingSession.create({
      data: {
        userId: user.id,
      },
    });

    const response: ApiResponse<WellbeingSession> = {
      success: true,
      data: {
        id: session.id,
        userId: session.userId,
        startTime: session.startTime,
        endTime: session.endTime,
        totalWatchTime: session.totalWatchTime,
        flicksWatched: session.flicksWatched,
        breaksTaken: session.breaksTaken,
      },
    };

    return reply.status(201).send(response);
  });

  // Update current session
  server.patch('/sessions/current', { preHandler: authenticate }, async (request, reply) => {
    const user = request.currentUser!;
    const body = updateSessionSchema.parse(request.body);

    const session = await prisma.wellbeingSession.findFirst({
      where: {
        userId: user.id,
        endTime: null,
      },
      orderBy: { startTime: 'desc' },
    });

    if (!session) {
      return reply.status(404).send({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'No active session found',
        },
      });
    }

    const updatedSession = await prisma.wellbeingSession.update({
      where: { id: session.id },
      data: body,
    });

    const response: ApiResponse<WellbeingSession> = {
      success: true,
      data: {
        id: updatedSession.id,
        userId: updatedSession.userId,
        startTime: updatedSession.startTime,
        endTime: updatedSession.endTime,
        totalWatchTime: updatedSession.totalWatchTime,
        flicksWatched: updatedSession.flicksWatched,
        breaksTaken: updatedSession.breaksTaken,
      },
    };

    return reply.send(response);
  });

  // End current session
  server.post('/sessions/end', { preHandler: authenticate }, async (request, reply) => {
    const user = request.currentUser!;

    const session = await prisma.wellbeingSession.findFirst({
      where: {
        userId: user.id,
        endTime: null,
      },
      orderBy: { startTime: 'desc' },
    });

    if (!session) {
      return reply.status(404).send({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'No active session found',
        },
      });
    }

    const updatedSession = await prisma.wellbeingSession.update({
      where: { id: session.id },
      data: { endTime: new Date() },
    });

    const response: ApiResponse<WellbeingSession> = {
      success: true,
      data: {
        id: updatedSession.id,
        userId: updatedSession.userId,
        startTime: updatedSession.startTime,
        endTime: updatedSession.endTime,
        totalWatchTime: updatedSession.totalWatchTime,
        flicksWatched: updatedSession.flicksWatched,
        breaksTaken: updatedSession.breaksTaken,
      },
    };

    return reply.send(response);
  });

  // Get SafeSpace resources
  server.get('/safespace', async (request, reply) => {
    const resources = await prisma.safeSpaceResource.findMany({
      where: { isActive: true },
      orderBy: [
        { isEmergency: 'desc' },
        { sortOrder: 'asc' },
      ],
    });

    const response: ApiResponse<SafeSpaceResource[]> = {
      success: true,
      data: resources.map((r: SafeSpaceResourceRow) => ({
        id: r.id,
        title: r.title,
        description: r.description,
        category: r.category as SafeSpaceResource['category'],
        url: r.url,
        phoneNumber: r.phoneNumber,
        isEmergency: r.isEmergency,
        countryCode: r.countryCode,
      })),
    };

    return reply.send(response);
  });
}
