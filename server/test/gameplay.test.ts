import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import session from 'express-session';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/database/index.js';
import {
  Team,
  StaffUser,
  Checkpoint,
  Puzzle,
  TeamProgress,
} from '../src/models/index.js';

describe('Gameplay Engine — Answer Evaluation, Hint Unlocks & Route Advancement', () => {
  const testApp = createApp({ sessionStore: new session.MemoryStore() });

  const adminUsername = 'gameplay_test_admin';
  const teamCode = 'GAMEPLAY_TEAM_1';
  const defaultPassword = 'SecurePassword123!';
  const defaultPin = '654321';

  let adminAgent: ReturnType<typeof request.agent>;
  let teamAgent: ReturnType<typeof request.agent>;

  let cp1Id: string;
  let cp2Id: string;
  let cp1PuzzleId: string;
  let cp2PuzzleId: string;

  beforeAll(async () => {
    await connectDatabase();

    // Clean up test data
    await Team.deleteMany({ teamCode: { $regex: /^GAMEPLAY_/ } });
    await StaffUser.deleteMany({ username: { $regex: /^gameplay_/ } });
    await Checkpoint.deleteMany({});
    await TeamProgress.deleteMany({});
    await Puzzle.deleteMany({});

    // Seed Admin
    const adminPasswordHash = await StaffUser.hashPassword(defaultPassword);
    await StaffUser.create({
      username: adminUsername,
      email: 'admin_gameplay@cipherx.test',
      passwordHash: adminPasswordHash,
      role: 'admin',
      status: 'active',
    });

    // Seed Team
    const pinHash = await Team.hashPin(defaultPin);
    await Team.create({
      teamCode,
      teamName: 'Gameplay Testers',
      pinHash,
      status: 'active',
      score: 0,
    });

    // Setup authenticated agents
    adminAgent = request.agent(testApp);
    await adminAgent.post('/api/v1/auth/staff/login').send({
      identifier: adminUsername,
      password: defaultPassword,
    });

    teamAgent = request.agent(testApp);
    await teamAgent.post('/api/v1/auth/team/login').send({
      teamCode,
      pin: defaultPin,
    });

    // Create Checkpoint 1 (order 0, 100 pts)
    const cp1Res = await adminAgent.post('/api/v1/admin/checkpoints').send({
      code: 'GP-STATION-1',
      title: 'Station One: Binary Crypt',
      description: 'Decode the binary sequence.',
      locationClue: 'Near the server racks in AB1',
      orderIndex: 0,
      points: 100,
      status: 'published',
      type: 'puzzle',
    });
    cp1Id = cp1Res.body.data.checkpoint._id;

    // Create Puzzle for Checkpoint 1 with 1 hint (-15 penalty)
    const puz1Res = await adminAgent.post(`/api/v1/admin/checkpoints/${cp1Id}/puzzles`).send({
      title: 'Binary Message',
      prompt: 'Decode: 01010110 01001001 01010100 01000010',
      puzzleType: 'text_input',
      acceptedAnswers: ['VITB', 'VIT BHOPAL'],
      hints: [
        { hintNumber: 1, clue: 'Convert each 8-bit octet into ASCII character.', penaltyPoints: 15 },
      ],
    });
    cp1PuzzleId = puz1Res.body.data.puzzle._id;

    // Create Checkpoint 2 (order 1, 150 pts)
    const cp2Res = await adminAgent.post('/api/v1/admin/checkpoints').send({
      code: 'GP-STATION-2',
      title: 'Station Two: Multiple Choice Logic',
      description: 'Solve the algorithmic puzzle.',
      locationClue: 'Auditorium 2 backstage',
      orderIndex: 1,
      points: 150,
      status: 'published',
      type: 'puzzle',
    });
    cp2Id = cp2Res.body.data.checkpoint._id;

    // Create Puzzle for Checkpoint 2 (Multiple Choice)
    const puz2Res = await adminAgent.post(`/api/v1/admin/checkpoints/${cp2Id}/puzzles`).send({
      title: 'Time Complexity Quiz',
      prompt: 'What is the average time complexity of QuickSort?',
      puzzleType: 'multiple_choice',
      options: ['O(N log N)', 'O(N^2)', 'O(1)', 'O(log N)'],
      acceptedAnswers: ['O(N log N)'],
      hints: [],
    });
    cp2PuzzleId = puz2Res.body.data.puzzle._id;
  });

  afterAll(async () => {
    await Team.deleteMany({ teamCode: { $regex: /^GAMEPLAY_/ } });
    await StaffUser.deleteMany({ username: { $regex: /^gameplay_/ } });
    await Checkpoint.deleteMany({});
    await TeamProgress.deleteMany({});
    await Puzzle.deleteMany({});
    await disconnectDatabase();
  });

  describe('Initial State & Hint Security', () => {
    it('initializes progression with CP1 unlocked and CP2 locked', async () => {
      const response = await teamAgent.get('/api/v1/team/checkpoints');
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.summary.score).toBe(0);
      expect(response.body.data.summary.completedCheckpoints).toBe(0);
      expect(response.body.data.summary.currentCheckpoint.code).toBe('GP-STATION-1');
    });

    it('conceals hint clues before they are unlocked', async () => {
      const response = await teamAgent.get(`/api/v1/team/checkpoints/${cp1Id}`);
      expect(response.status).toBe(200);
      const puzzle = response.body.data.puzzles[0];
      expect(puzzle.hints).toHaveLength(1);
      expect(puzzle.hints[0].isUnlocked).toBe(false);
      expect(puzzle.hints[0].clue).toBeUndefined(); // Strict concealment
    });
  });

  describe('Station QR Check-in & Physical Arrival', () => {
    it('rejects invalid station QR payload with 400 without leaking station identity', async () => {
      const response = await teamAgent
        .post(`/api/v1/team/checkpoints/${cp1Id}/checkin`)
        .send({ qrPayload: 'WRONG-QR-CODE' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('INVALID_STATION_QR');
      expect(response.body.error.message).not.toContain('GP-STATION-1');
    });

    it('accepts valid station QR code and records check-in state', async () => {
      const response = await teamAgent
        .post(`/api/v1/team/checkpoints/${cp1Id}/checkin`)
        .send({ qrPayload: 'GP-STATION-1' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.verified).toBe(true);

      // Verify progress in getTeamCheckpointDetails
      const details = await teamAgent.get(`/api/v1/team/checkpoints/${cp1Id}`);
      expect(details.body.data.checkpoint.isStationCheckedIn).toBe(true);
    });

    it('blocks checking into locked checkpoint with 403', async () => {
      const response = await teamAgent
        .post(`/api/v1/team/checkpoints/${cp2Id}/checkin`)
        .send({ qrPayload: 'GP-STATION-2' });

      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe('CHECKPOINT_LOCKED');
    });
  });

  describe('Hint Unlocking & Penalty Application', () => {
    it('unlocks hint, applies penalty points, and reveals clue', async () => {
      const response = await teamAgent
        .post(`/api/v1/team/checkpoints/${cp1Id}/hint`)
        .send({ puzzleId: cp1PuzzleId, hintNumber: 1 });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.clue).toBe('Convert each 8-bit octet into ASCII character.');
      expect(response.body.data.penaltyPoints).toBe(15);
      expect(response.body.data.alreadyUnlocked).toBe(false);
      expect(response.body.data.totalPenalty).toBe(15);
    });

    it('returns the clue without re-penalizing on repeat request', async () => {
      const response = await teamAgent
        .post(`/api/v1/team/checkpoints/${cp1Id}/hint`)
        .send({ puzzleId: cp1PuzzleId, hintNumber: 1 });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.alreadyUnlocked).toBe(true);
      expect(response.body.data.totalPenalty).toBe(15); // Unchanged
    });

    it('rejects unlocking hint for a locked checkpoint with 403', async () => {
      const response = await teamAgent
        .post(`/api/v1/team/checkpoints/${cp2Id}/hint`)
        .send({ puzzleId: cp2PuzzleId, hintNumber: 1 });

      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe('FORBIDDEN');
    });
  });

  describe('Answer Evaluation & Route Advancement', () => {
    it('rejects incorrect answers with 400 INCORRECT_ANSWER without revealing solutions', async () => {
      const response = await teamAgent
        .post(`/api/v1/team/checkpoints/${cp1Id}/submit`)
        .send({ puzzleId: cp1PuzzleId, answer: 'WRONG_ANSWER' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('INCORRECT_ANSWER');
      expect(JSON.stringify(response.body)).not.toContain('VITB');
    });

    it('blocks submitting answers to locked checkpoints with 403', async () => {
      const response = await teamAgent
        .post(`/api/v1/team/checkpoints/${cp2Id}/submit`)
        .send({ puzzleId: cp2PuzzleId, answer: 'O(N log N)' });

      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe('CHECKPOINT_LOCKED');
    });

    it('accepts correct answer (case-insensitive & trimmed) and applies hint, free-wrong, and speed bonus', async () => {
      // Base points: 100, Hint Penalty: -15, 1st Wrong Attempt: 0 (first 3 free), Speed Bonus (<=3m): +50 -> Net: 135
      const response = await teamAgent
        .post(`/api/v1/team/checkpoints/${cp1Id}/submit`)
        .send({ puzzleId: cp1PuzzleId, answer: '   vitb   ' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.correct).toBe(true);
      expect(response.body.data.pointsAwarded).toBe(135);
      expect(response.body.data.isEventComplete).toBe(false);
      expect(response.body.data.nextCheckpoint).toBeDefined();
      expect(response.body.data.nextCheckpoint.code).toBe('GP-STATION-2');
    });

    it('verifies Team total score is updated in database', async () => {
      const team = await Team.findOne({ teamCode });
      expect(team?.score).toBe(135);
    });

    it('prevents submitting answers to already completed checkpoints with 400 ALREADY_COMPLETED', async () => {
      const response = await teamAgent
        .post(`/api/v1/team/checkpoints/${cp1Id}/submit`)
        .send({ puzzleId: cp1PuzzleId, answer: 'VITB' });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('ALREADY_COMPLETED');
    });

    it('confirms CP2 is now unlocked and CP1 marked completed in summary', async () => {
      const response = await teamAgent.get('/api/v1/team/checkpoints');
      expect(response.status).toBe(200);
      expect(response.body.data.summary.completedCheckpoints).toBe(1);
      expect(response.body.data.summary.score).toBe(135);
      expect(response.body.data.summary.currentCheckpoint.code).toBe('GP-STATION-2');
    });

    it('solves CP2 multiple-choice puzzle and flags event as fully completed', async () => {
      const response = await teamAgent
        .post(`/api/v1/team/checkpoints/${cp2Id}/submit`)
        .send({ puzzleId: cp2PuzzleId, answer: 'O(N log N)' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.correct).toBe(true);
      expect(response.body.data.pointsAwarded).toBe(200);
      expect(response.body.data.isEventComplete).toBe(true);
      expect(response.body.data.nextCheckpoint).toBeNull();

      // Final score: 135 + (150 + 50 speed bonus) = 335
      const updatedTeam = await Team.findOne({ teamCode });
      expect(updatedTeam?.score).toBe(335);
    });
  });
});
