import type { Request, Response, NextFunction } from 'express';

export interface AppError extends Error {
  statusCode?: number;
  code?: string;
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): void {
  const errorObj = err as AppError;
  const statusCode =
    typeof errorObj?.statusCode === 'number' && errorObj.statusCode >= 400 && errorObj.statusCode < 600
      ? errorObj.statusCode
      : 500;

  const code = errorObj?.code || (statusCode === 500 ? 'INTERNAL_SERVER_ERROR' : 'ERROR');
  const message = errorObj?.message || 'An unexpected error occurred';

  // Log error on server side
  if (statusCode >= 500) {
    console.error(`[Unhandled Error] ${req.method} ${req.originalUrl}:`, err);
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      ...(process.env.NODE_ENV !== 'production' && errorObj?.stack
        ? { stack: errorObj.stack }
        : {}),
    },
  });
}
