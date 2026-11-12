import { Router } from 'express';
import { healthRouter } from './health.routes.js';
import { authRouter } from './auth.routes.js';
import { adminRouter } from './admin.routes.js';
import { teamRouter } from './team.routes.js';

export const apiRouter = Router();

// System health routes: /api/v1/health, /api/v1/health/ready
apiRouter.use(healthRouter);

// Authentication routes: /api/v1/auth/*
apiRouter.use('/auth', authRouter);

// Admin management routes: /api/v1/admin/*
apiRouter.use('/admin', adminRouter);

// Team gameplay & progression routes: /api/v1/team/*
apiRouter.use('/team', teamRouter);
