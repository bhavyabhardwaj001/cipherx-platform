import type { Request, Response, NextFunction } from 'express';
import { env } from '../config/env.js';

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * Validates request origin on state-changing requests (CSRF Defense).
 * Verifies that the Origin / Referer matches the server host or approved dev proxy origins.
 * Wildcard cross-origins with credentials are strictly rejected.
 */
export function validateOrigin(req: Request, res: Response, next: NextFunction): void {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    return next();
  }

  const origin = req.headers.origin;
  const referer = req.headers.referer;

  // In direct CLI / programmatic testing environments without browser origin headers
  if (!origin && !referer) {
    return next();
  }

  const host = req.headers.host;
  const sourceUrl = origin || referer;

  if (!sourceUrl || !host) {
    return next();
  }

  try {
    const parsedSource = new URL(sourceUrl);
    const allowedHosts = new Set([
      host,
      'localhost:5173',
      '127.0.0.1:5173',
      'localhost:5000',
      '127.0.0.1:5000',
    ]);

    if (env.CLIENT_URL) {
      for (const raw of env.CLIENT_URL.split(',')) {
        const trimmed = raw.trim();
        if (!trimmed) continue;
        try {
          allowedHosts.add(new URL(trimmed).host);
        } catch {
          // Ignore malformed CLIENT_URL entry
        }
      }
    }

    if (!allowedHosts.has(parsedSource.host)) {
      res.status(403).json({
        success: false,
        error: {
          code: 'CSRF_BLOCKED',
          message: 'Cross-origin state-changing request blocked.',
        },
      });
      return;
    }
  } catch {
    res.status(403).json({
      success: false,
      error: {
        code: 'CSRF_BLOCKED',
        message: 'Invalid origin header in state-changing request.',
      },
    });
    return;
  }

  next();
}
