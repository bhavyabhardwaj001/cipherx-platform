import { Router } from 'express';
import {
  listTeams,
  createTeam,
  updateTeam,
  listStaff,
  createStaff,
  updateStaff,
  getLeaderboard,
} from '../controllers/admin.controller.js';
import {
  listCheckpoints,
  getCheckpoint,
  createCheckpoint,
  updateCheckpoint,
  deleteCheckpoint,
  createPuzzle,
  updatePuzzle,
  deletePuzzle,
} from '../controllers/adminCheckpoint.controller.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

export const adminRouter = Router();

// Enforce admin privileges on all admin endpoints
adminRouter.use(requireAuth, requireAdmin);

// Teams management
adminRouter.get('/teams', listTeams);
adminRouter.post('/teams', createTeam);
adminRouter.patch('/teams/:id', updateTeam);
adminRouter.get('/leaderboard', getLeaderboard);

// Staff management
adminRouter.get('/staff', listStaff);
adminRouter.post('/staff', createStaff);
adminRouter.patch('/staff/:id', updateStaff);

// Checkpoints management
adminRouter.get('/checkpoints', listCheckpoints);
adminRouter.post('/checkpoints', createCheckpoint);
adminRouter.get('/checkpoints/:id', getCheckpoint);
adminRouter.patch('/checkpoints/:id', updateCheckpoint);
adminRouter.delete('/checkpoints/:id', deleteCheckpoint);

// Puzzles management
adminRouter.post('/checkpoints/:id/puzzles', createPuzzle);
adminRouter.patch('/puzzles/:puzzleId', updatePuzzle);
adminRouter.delete('/puzzles/:puzzleId', deletePuzzle);
