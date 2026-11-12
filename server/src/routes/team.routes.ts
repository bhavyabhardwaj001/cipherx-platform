import { Router } from 'express';
import {
  getTeamCheckpoints,
  getTeamCheckpointDetails,
} from '../controllers/teamProgress.controller.js';
import { requireAuth, requireTeam } from '../middleware/auth.js';

export const teamRouter = Router();

// Strictly require authenticated team user
teamRouter.use(requireAuth, requireTeam);

teamRouter.get('/checkpoints', getTeamCheckpoints);
teamRouter.get('/checkpoints/:id', getTeamCheckpointDetails);
