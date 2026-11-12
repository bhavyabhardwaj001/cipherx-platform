import { Router } from 'express';
import { teamLogin, staffLogin, logout, getCurrentUser } from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimiter.js';

export const authRouter = Router();

authRouter.post('/team/login', loginLimiter, teamLogin);
authRouter.post('/staff/login', loginLimiter, staffLogin);
authRouter.post('/logout', requireAuth, logout);
authRouter.get('/me', requireAuth, getCurrentUser);
