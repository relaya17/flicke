import 'dotenv/config';
import { createServer } from './server.js';
import { env } from './lib/env.js';
import { prisma } from './lib/prisma.js';

async function main(): Promise<void> {
  const server = await createServer();

  // Graceful shutdown
  const signals: NodeJS.Signals[] = ['SIGINT', 'SIGTERM'];
  
  for (const signal of signals) {
    process.on(signal, async () => {
      console.log(`\n${signal} received. Shutting down gracefully...`);
      await server.close();
      await prisma.$disconnect();
      process.exit(0);
    });
  }

  try {
    await server.listen({ port: env.PORT, host: env.HOST });
    console.log(`
🎬 Flicke Server is running!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🌐 URL: http://${env.HOST}:${env.PORT}
📦 Environment: ${env.NODE_ENV}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `);
  } catch (error) {
    console.error('Failed to start server:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

main();
