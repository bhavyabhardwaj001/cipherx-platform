import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

// Generous IP limiter suitable for shared campus Wi-Fi / NAT gateways (120+ players)
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5000, // 5000 requests per 15 mins per IP
  standardHeaders: true,
  legacyHeaders: false,
  validate: false,
  skip: () => env.NODE_ENV === 'test',
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests from this IP address. Please slow down.',
    },
  },
});

// Account + IP composite throttler for login attempts
// Prevents locking out the whole campus while protecting individual accounts from brute-force
export const loginLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minute rolling window
  max: 10, // 10 attempts per account per IP
  standardHeaders: true,
  legacyHeaders: false,
  validate: false,
  keyGenerator: (req) => {
    const accountId = (
      req.body?.teamCode ||
      req.body?.identifier ||
      'anonymous'
    )
      .toString()
      .trim()
      .toLowerCase();
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    return `${clientIp}:${accountId}`;
  },
  skip: () => env.NODE_ENV === 'test',
  message: {
    success: false,
    error: {
      code: 'TOO_MANY_ATTEMPTS',
      message:
        'Too many failed login attempts for this account from this network. Please wait a few minutes before trying again.',
    },
  },
});
