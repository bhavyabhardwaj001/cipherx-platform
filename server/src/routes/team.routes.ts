import { Router } from 'express';
import {
  getTeamCheckpoints,
  getTeamCheckpointDetails,
  submitCheckpointAnswer,
  unlockHint,
  checkinCheckpoint,
} from '../controllers/teamProgress.controller.js';
import { requireAuth, requireTeam } from '../middleware/auth.js';

export const teamRouter = Router();

// Strictly require authenticated team user
teamRouter.use(requireAuth, requireTeam);

teamRouter.get('/checkpoints', getTeamCheckpoints);
teamRouter.get('/checkpoints/:id', getTeamCheckpointDetails);
teamRouter.post('/checkpoints/:id/checkin', checkinCheckpoint);
teamRouter.post('/checkpoints/:id/submit', submitCheckpointAnswer);
teamRouter.post('/checkpoints/:id/hint', unlockHint);
