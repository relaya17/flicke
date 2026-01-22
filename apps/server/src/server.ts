import Fastify, { type FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import rateLimit from '@fastify/rate-limit';
import sensible from '@fastify/sensible';
import { env } from './lib/env.js';
import { authRoutes } from './routes/auth.js';
import { flickRoutes } from './routes/flicks.js';
import { reportRoutes } from './routes/reports.js';
import { userRoutes } from './routes/users.js';
import { wellbeingRoutes } from './routes/wellbeing.js';
import { adminRoutes } from './routes/admin.js';
import { healthRoutes } from './routes/health.js';
import { errorHandler } from './middleware/errorHandler.js';

export async function createServer(): Promise<FastifyInstance> {
  const server = Fastify({
    logger: env.NODE_ENV === 'development',
  });

  // Register plugins
  await server.register(sensible);
  
  await server.register(cors, {
    origin: env.CORS_ORIGIN.split(','),
    credentials: true,
  });

  await server.register(rateLimit, {
    max: env.RATE_LIMIT_MAX,
    timeWindow: env.RATE_LIMIT_TIME_WINDOW,
  });

  await server.register(jwt, {
    secret: env.JWT_ACCESS_SECRET,
  });

  // Register error handler
  server.setErrorHandler(errorHandler);

  // Register routes
  await server.register(healthRoutes, { prefix: '/api/health' });
  await server.register(authRoutes, { prefix: '/api/auth' });
  await server.register(flickRoutes, { prefix: '/api/flicks' });
  await server.register(reportRoutes, { prefix: '/api/reports' });
  await server.register(userRoutes, { prefix: '/api/users' });
  await server.register(wellbeingRoutes, { prefix: '/api/wellbeing' });
  await server.register(adminRoutes, { prefix: '/api/admin' });

  return server;
}
