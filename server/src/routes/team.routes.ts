import { Router } from 'express';
import {
  getTeamCheckpoints,
  getTeamCheckpointDetails,
  submitCheckpointAnswer,
  unlockHint,
  unlockDestinationHint,
  checkinCheckpoint,
} from '../controllers/teamProgress.controller.js';
import {
  emergencyDecryptCheckpoint,
  submitBonusQuiz,
  checkinFinalGate,
  unlockFinalLocationHint,
  unlockFinalTerminal,
  verifyStage2Key,
  submitFinalTerminal,
} from '../controllers/vx1998Final.controller.js';
import { requireAuth, requireTeam } from '../middleware/auth.js';

export const teamRouter = Router();

// Strictly require authenticated team user
teamRouter.use(requireAuth, requireTeam);

teamRouter.get('/checkpoints', getTeamCheckpoints);
teamRouter.get('/checkpoints/:id', getTeamCheckpointDetails);
teamRouter.post('/checkpoints/:id/checkin', checkinCheckpoint);
teamRouter.post('/checkpoints/:id/submit', submitCheckpointAnswer);
teamRouter.post('/checkpoints/:id/hint', unlockHint);
teamRouter.post('/checkpoints/:id/destination-hint', unlockDestinationHint);
teamRouter.post('/checkpoints/:id/emergency-decrypt', emergencyDecryptCheckpoint);
teamRouter.post('/checkpoints/:id/bonus-quiz', submitBonusQuiz);
teamRouter.post('/final/checkin', checkinFinalGate);
teamRouter.post('/final/hint', unlockFinalLocationHint);
teamRouter.post('/final/unlock', unlockFinalTerminal);
teamRouter.post('/final/stage2-key', verifyStage2Key);
teamRouter.post('/final/submit', submitFinalTerminal);
