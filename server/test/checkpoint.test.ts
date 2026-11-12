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

describe('Checkpoint, Puzzle & Progression Engine', () => {
  const testApp = createApp({ sessionStore: new session.MemoryStore() });

  const adminUsername = 'test_cp_admin';
  const volunteerUsername = 'test_cp_volunteer';
  const teamCode = 'TEST_CP_TEAM_1';
  const defaultPassword = 'SecurePassword123!';
  const defaultPin = '123456';

  let adminAgent: ReturnType<typeof request.agent>;
  let teamAgent: ReturnType<typeof request.agent>;
  let volunteerAgent: ReturnType<typeof request.agent>;

  let createdCp1Id: string;
  let createdCp2Id: string;

  beforeAll(async () => {
    await connectDatabase();

    // Clean up test data
    await Team.deleteMany({ teamCode: { $regex: /^TEST_CP_/ } });
    await StaffUser.deleteMany({ username: { $regex: /^test_cp_/ } });
    await Checkpoint.deleteMany({});
    await TeamProgress.deleteMany({});
    await Puzzle.deleteMany({});

    // Seed Admin
    const adminPasswordHash = await StaffUser.hashPassword(defaultPassword);
    await StaffUser.create({
      username: adminUsername,
      email: 'admin_cp@cipherx.test',
      passwordHash: adminPasswordHash,
      role: 'admin',
      status: 'active',
    });

    // Seed Volunteer
    const volunteerPasswordHash = await StaffUser.hashPassword(defaultPassword);
    await StaffUser.create({
      username: volunteerUsername,
      email: 'volunteer_cp@cipherx.test',
      passwordHash: volunteerPasswordHash,
      role: 'volunteer',
      status: 'active',
    });

    // Seed Team
    const pinHash = await Team.hashPin(defaultPin);
    await Team.create({
      teamCode,
      teamName: 'CP Testing Team',
      pinHash,
      status: 'active',
    });

    // Setup authenticated agents
    adminAgent = request.agent(testApp);
    await adminAgent.post('/api/v1/auth/staff/login').send({
      identifier: adminUsername,
      password: defaultPassword,
    });

    volunteerAgent = request.agent(testApp);
    await volunteerAgent.post('/api/v1/auth/staff/login').send({
      identifier: volunteerUsername,
      password: defaultPassword,
    });

    teamAgent = request.agent(testApp);
    await teamAgent.post('/api/v1/auth/team/login').send({
      teamCode,
      pin: defaultPin,
    });
  });

  afterAll(async () => {
    await Team.deleteMany({ teamCode: { $regex: /^TEST_CP_/ } });
    await StaffUser.deleteMany({ username: { $regex: /^test_cp_/ } });
    await Checkpoint.deleteMany({});
    await TeamProgress.deleteMany({});
    await Puzzle.deleteMany({});
    await disconnectDatabase();
  });

  describe('RBAC Protection on Checkpoint Endpoints', () => {
    it('blocks unauthenticated requests to admin checkpoint routes', async () => {
      const response = await request(testApp).get('/api/v1/admin/checkpoints');
      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe('UNAUTHORIZED');
    });

    it('blocks volunteers from accessing admin checkpoint routes', async () => {
      const response = await volunteerAgent.get('/api/v1/admin/checkpoints');
      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe('FORBIDDEN');
    });

    it('blocks teams from accessing admin checkpoint routes', async () => {
      const response = await teamAgent.get('/api/v1/admin/checkpoints');
      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe('FORBIDDEN');
    });

    it('blocks staff from accessing team progression routes', async () => {
      const response = await adminAgent.get('/api/v1/team/checkpoints');
      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe('FORBIDDEN');
    });
  });

  describe('Admin Checkpoint & Puzzle CRUD', () => {
    it('creates a draft checkpoint with valid payload', async () => {
      const response = await adminAgent.post('/api/v1/admin/checkpoints').send({
        code: 'TEST_CP_ALPHA',
        title: 'Alpha Station',
        description: 'First checkpoint in the sequence.',
        locationClue: 'Near the clocktower courtyard.',
        orderIndex: 0,
        points: 100,
        status: 'published',
        type: 'puzzle',
      });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.checkpoint.code).toBe('TEST_CP_ALPHA');
      expect(response.body.data.checkpoint.status).toBe('published');
      createdCp1Id = response.body.data.checkpoint._id;
    });

    it('creates a second published checkpoint', async () => {
      const response = await adminAgent.post('/api/v1/admin/checkpoints').send({
        code: 'TEST_CP_BRAVO',
        title: 'Bravo Chamber',
        description: 'Second checkpoint hidden in library basement.',
        locationClue: 'Floor -1, behind Archive 4B.',
        orderIndex: 1,
        points: 150,
        status: 'published',
        type: 'puzzle',
      });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      createdCp2Id = response.body.data.checkpoint._id;
    });

    it('rejects duplicate checkpoint codes with 409', async () => {
      const response = await adminAgent.post('/api/v1/admin/checkpoints').send({
        code: 'test_cp_alpha',
        title: 'Duplicate Alpha',
        description: 'Should fail due to duplicate code.',
      });

      expect(response.status).toBe(409);
      expect(response.body.error.code).toBe('DUPLICATE_CHECKPOINT_CODE');
    });

    it('attaches a puzzle with accepted answers to checkpoint 1', async () => {
      const response = await adminAgent
        .post(`/api/v1/admin/checkpoints/${createdCp1Id}/puzzles`)
        .send({
          title: 'Caesar Shift Cipher',
          prompt: 'Decrypt: **KHOOR ZRUOG** (Shift 3)',
          puzzleType: 'text_input',
          acceptedAnswers: ['HELLO WORLD', 'HELLO_WORLD'],
          hints: [
            { hintNumber: 1, clue: 'Shift each letter backwards by 3.', penaltyPoints: 10 },
          ],
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.puzzle.title).toBe('Caesar Shift Cipher');
      // Admin sees acceptedAnswers
      expect(response.body.data.puzzle.acceptedAnswers).toEqual(['HELLO WORLD', 'HELLO_WORLD']);
    });

    it('lists checkpoints with accurate puzzle counts', async () => {
      const response = await adminAgent.get('/api/v1/admin/checkpoints');
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      const cp1 = response.body.data.checkpoints.find((c: any) => c.code === 'TEST_CP_ALPHA');
      expect(cp1).toBeDefined();
      expect(cp1.puzzleCount).toBe(1);
    });
  });

  describe('Team Progression Engine & Answer Leakage Prevention', () => {
    it('initializes team progress on first visit: unlocks CP-0, locks CP-1', async () => {
      const response = await teamAgent.get('/api/v1/team/checkpoints');
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      const { summary, checkpoints } = response.body.data;
      expect(summary.totalCheckpoints).toBe(2);
      expect(summary.completedCheckpoints).toBe(0);
      expect(summary.currentCheckpoint.code).toBe('TEST_CP_ALPHA');

      // Checkpoint 1 should be unlocked
      const cp1 = checkpoints.find((c: any) => c.code === 'TEST_CP_ALPHA');
      expect(cp1.status).toBe('unlocked');
      expect(cp1.description).toBeDefined();

      // Checkpoint 2 should be locked with description stripped
      const cp2 = checkpoints.find((c: any) => c.code === 'TEST_CP_BRAVO');
      expect(cp2.status).toBe('locked');
      expect(cp2.description).toBeUndefined();
    });

    it('allows team to view unlocked checkpoint details and hides acceptedAnswers', async () => {
      const response = await teamAgent.get(`/api/v1/team/checkpoints/${createdCp1Id}`);
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      const { checkpoint, puzzles } = response.body.data;
      expect(checkpoint.code).toBe('TEST_CP_ALPHA');
      expect(puzzles).toHaveLength(1);
      expect(puzzles[0].title).toBe('Caesar Shift Cipher');
      expect(puzzles[0].prompt).toContain('KHOOR ZRUOG');

      // CRITICAL SECURITY CHECK: acceptedAnswers MUST NEVER be returned to the participant
      expect(puzzles[0].acceptedAnswers).toBeUndefined();
      expect(JSON.stringify(response.body)).not.toContain('HELLO WORLD');
    });

    it('rejects team attempt to view locked checkpoint details with 403 CHECKPOINT_LOCKED', async () => {
      const response = await teamAgent.get(`/api/v1/team/checkpoints/${createdCp2Id}`);
      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe('CHECKPOINT_LOCKED');
    });
  });
});
