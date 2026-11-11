import { Router } from 'express';
import { healthRouter } from './health.routes.js';

export const apiRouter = Router();

// Health check endpoint mounted at /api/v1/health
apiRouter.use(healthRouter);
