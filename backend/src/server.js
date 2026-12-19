import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { createApp } from './app.js';
import { seedDatabase } from './scripts/seedData.js';

const startServer = async () => {
  try {
    await connectDatabase();

    // Auto-seed fresh in-memory database so local demo works immediately
    if (env.useInMemoryDb && !env.isProduction) {
      await seedDatabase();
    }

    const app = createApp();
    const server = app.listen(env.port, () => {
      console.log(
        `[SERVER] Folio Books API listening on http://localhost:${env.port} (${env.nodeEnv})`
      );
    });

    const shutdown = async (signal) => {
      console.log(`\n[SERVER] ${signal} received. Shutting down gracefully...`);
      server.close(async () => {
        await disconnectDatabase();
        console.log('[SERVER] Shutdown complete.');
        process.exit(0);
      });

      setTimeout(() => {
        console.error('[SERVER] Forced shutdown after timeout.');
        process.exit(1);
      }, 10000).unref();
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('[SERVER] Failed to start:', error);
    process.exit(1);
  }
};

startServer();
