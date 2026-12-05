import mongoose from 'mongoose';
import { env } from '../config/env.js';

export function getDatabaseConnectionState(): string {
  switch (mongoose.connection.readyState) {
    case 0:
      return 'disconnected';
    case 1:
      return 'connected';
    case 2:
      return 'connecting';
    case 3:
      return 'disconnecting';
    default:
      return 'unknown';
  }
}

export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export async function connectDatabase(): Promise<typeof mongoose> {
  if (isDatabaseConnected()) {
    return mongoose;
  }

  try {
    const isTestEnv = env.NODE_ENV === 'test' || Boolean(process.env.VITEST);
    const connection = await mongoose.connect(env.MONGODB_URI, {
      dbName: isTestEnv ? 'cipherx_test' : 'cipherx',
      maxPoolSize: 50,
      serverSelectionTimeoutMS: 8000,
    });

    console.log('[Database] Connected to MongoDB Atlas successfully.');

    mongoose.connection.on('error', (error) => {
      // Log generic error message without connection string
      console.error('[Database] Connection runtime error:', error?.message || error);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('[Database] Connection to MongoDB disconnected.');
    });

    return connection;
  } catch (error) {
    console.error(
      '[Database] Failed to connect to MongoDB Atlas:',
      error instanceof Error ? error.message : 'Unknown connection error'
    );
    throw error;
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    try {
      await mongoose.disconnect();
      console.log('[Database] Disconnected from MongoDB cleanly.');
    } catch (error) {
      console.error(
        '[Database] Error during disconnection:',
        error instanceof Error ? error.message : error
      );
    }
  }
}
