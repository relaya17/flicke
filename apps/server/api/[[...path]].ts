/**
 * Vercel serverless entry for Fastify.
 * Forwards (req, res) to the app instead of using server.listen().
 */
import 'dotenv/config';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createServer } from '../src/server.js';

let app: Awaited<ReturnType<typeof createServer>> | null = null;

async function getApp() {
  if (!app) {
    app = await createServer();
    await app.ready();
  }
  return app;
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  const server = await getApp();
  server.server.emit('request', req, res);
}
