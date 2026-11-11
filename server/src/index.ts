import type { Server } from 'node:http';
import { app } from './app.js';
import { env } from './config/env.js';

let server: Server | null = null;

function startServer(): void {
  server = app.listen(env.PORT, () => {
    console.log(`[CipherX Server] Running in ${env.NODE_ENV} mode on http://localhost:${env.PORT}`);
    console.log(`[CipherX Server] Health check available at http://localhost:${env.PORT}/api/v1/health`);
  });
}

function handleShutdown(signal: string): void {
  console.log(`\n[CipherX Server] Received ${signal}. Initiating graceful shutdown...`);

  if (!server) {
    process.exit(0);
  }

  server.close((err) => {
    if (err) {
      console.error('[CipherX Server] Error during shutdown:', err);
      process.exit(1);
    }
    console.log('[CipherX Server] Closed all HTTP connections. Exiting cleanly.');
    process.exit(0);
  });

  // Force close if graceful shutdown exceeds 10 seconds
  setTimeout(() => {
    console.error('[CipherX Server] Graceful shutdown timeout exceeded. Forcing exit.');
    process.exit(1);
  }, 10000).unref();
}

process.on('SIGTERM', () => handleShutdown('SIGTERM'));
process.on('SIGINT', () => handleShutdown('SIGINT'));

process.on('uncaughtException', (error) => {
  console.error('[CipherX Server] Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  console.error('[CipherX Server] Unhandled Promise Rejection:', reason);
  process.exit(1);
});

startServer();
