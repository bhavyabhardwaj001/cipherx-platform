// CipherX Flight VX1998 Production Entrypoint
import type { Server } from 'node:http';
import { app } from './app.js';
import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './database/index.js';

let server: Server | null = null;
let isShuttingDown = false;

async function startServer(): Promise<void> {
  try {
    console.log('[CipherX Server] Connecting to database...');
    await connectDatabase();

    server = app.listen(env.PORT, '0.0.0.0', () => {
      console.log(`[CipherX Server] Running in ${env.NODE_ENV} mode on http://0.0.0.0:${env.PORT}`);
      console.log(`[CipherX Server] Health check available at http://localhost:${env.PORT}/api/v1/health`);
      console.log(`[CipherX Server] Readiness check available at http://localhost:${env.PORT}/api/v1/health/ready`);
    });
  } catch (error) {
    console.error(
      '[CipherX Server] Startup failed due to database connection error:',
      error instanceof Error ? error.message : error
    );
    process.exit(1);
  }
}

async function handleShutdown(signal: string): Promise<void> {
  if (isShuttingDown) {
    return;
  }
  isShuttingDown = true;
  console.log(`\n[CipherX Server] Received ${signal}. Initiating graceful shutdown...`);

  // Force close timeout safeguard
  const forceExitTimeout = setTimeout(() => {
    console.error('[CipherX Server] Graceful shutdown timeout exceeded. Forcing exit.');
    process.exit(1);
  }, 10000);
  forceExitTimeout.unref();

  try {
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server!.close((err) => {
          if (err) return reject(err);
          console.log('[CipherX Server] Closed all HTTP connections.');
          resolve();
        });
      });
    }

    await disconnectDatabase();
    console.log('[CipherX Server] Graceful shutdown completed cleanly.');
    process.exit(0);
  } catch (err) {
    console.error('[CipherX Server] Error during graceful shutdown:', err);
    process.exit(1);
  }
}

process.on('SIGTERM', () => {
  void handleShutdown('SIGTERM');
});

process.on('SIGINT', () => {
  void handleShutdown('SIGINT');
});

process.on('uncaughtException', (error) => {
  console.error('[CipherX Server] Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  console.error('[CipherX Server] Unhandled Promise Rejection:', reason);
  process.exit(1);
});

void startServer();
