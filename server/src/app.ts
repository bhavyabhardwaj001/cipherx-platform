import express, { type Express, type Request, type Response, type NextFunction } from 'express';
import helmet from 'helmet';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { env } from './config/env.js';
import { apiRouter } from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFoundHandler } from './middleware/notFoundHandler.js';
import { validateOrigin } from './middleware/csrf.js';
import { globalLimiter } from './middleware/rateLimiter.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface AppOptions {
  sessionStore?: session.Store;
}

export function createApp(options?: AppOptions): Express {
  const app = express();
  const isProd = env.NODE_ENV === 'production';

  // Trust the single reverse proxy hop (e.g., Railway / Render) in production
  // so req.secure, req.ip, and Secure session cookies work over HTTPS termination.
  if (isProd) {
    app.set('trust proxy', 1);
  }

  // Secure HTTP headers with Helmet
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'blob:'],
          connectSrc: ["'self'"],
          fontSrc: ["'self'"],
          objectSrc: ["'none'"],
        },
      },
      crossOriginEmbedderPolicy: false,
    })
  );

  // Global rate limiter (generous per-IP for campus NAT)
  app.use(globalLimiter);

  // Exact-origin & CSRF validation on state-changing requests
  app.use(validateOrigin);

  // Basic request parsing
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Session management backed by MongoDB (or custom test store)
  const sessionStore =
    options?.sessionStore ||
    MongoStore.create({
      mongoUrl: env.MONGODB_URI,
      dbName: 'cipherx',
      collectionName: 'sessions',
      ttl: env.SESSION_TTL_HOURS * 3600,
      autoRemove: 'native',
    });

  app.use(
    session({
      name: 'cipherx.sid',
      secret: env.SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      store: sessionStore,
      cookie: {
        httpOnly: true,
        secure: isProd,
        sameSite: 'lax',
        path: '/',
        maxAge: env.SESSION_TTL_HOURS * 3600 * 1000,
      },
    })
  );

  // API routing mounted under /api/v1
  app.use('/api/v1', apiRouter);

  // Catch-all for any unhandled /api requests -> MUST return JSON 404, never index.html
  app.use('/api', notFoundHandler);

  // Serve static client assets if build directory exists (production mode)
  const clientDistPath = env.CLIENT_DIST_PATH
    ? path.resolve(env.CLIENT_DIST_PATH)
    : path.resolve(__dirname, '../../client/dist');

  if (fs.existsSync(clientDistPath)) {
    app.use(express.static(clientDistPath));

    // Client SPA fallback: serve index.html for all non-API GET requests
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method === 'GET' && !req.path.startsWith('/api')) {
        return res.sendFile(path.join(clientDistPath, 'index.html'));
      }
      next();
    });
  }

  // Fallback for non-GET unmatched routes or when client dist is not present
  app.use(notFoundHandler);

  // Centralised error handling middleware
  app.use(errorHandler);

  return app;
}

export const app = createApp();
