import type { Request, Response } from 'express';
import { isDatabaseConnected, getDatabaseConnectionState } from '../database/index.js';

export function getHealth(req: Request, res: Response): void {
  res.status(200).json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
    },
  });
}

export function getReadiness(req: Request, res: Response): void {
  const connected = isDatabaseConnected();
  const dbState = getDatabaseConnectionState();

  if (connected) {
    res.status(200).json({
      success: true,
      data: {
        status: 'ready',
        database: dbState,
        timestamp: new Date().toISOString(),
      },
    });
    return;
  }

  res.status(503).json({
    success: false,
    error: {
      code: 'SERVICE_UNAVAILABLE',
      message: 'Database is unavailable',
      details: {
        database: dbState,
      },
    },
  });
}
