import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import session from 'express-session';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/database/index.js';
import { Team, StaffUser } from '../src/models/index.js';

describe('Authentication & Session Management', () => {
  const testApp = createApp({ sessionStore: new session.MemoryStore() });

  const testTeamCode = 'TEST_AUTH_TEAM_1';
  const testPin = '123456';
  const testUsername = 'test_auth_admin';
  const testEmail = 'test_auth_admin@cipherx.test';
  const testPassword = 'StrongPassword123!';

  beforeAll(async () => {
    await connectDatabase();

    // Clean up any previous test remnants
    await Team.deleteMany({ teamCode: { $regex: /^TEST_AUTH_/ } });
    await StaffUser.deleteMany({ username: { $regex: /^test_auth_/ } });

    // Seed test team
    const pinHash = await Team.hashPin(testPin);
    await Team.create({
      teamCode: testTeamCode,
      teamName: 'Test Authentication Team',
      pinHash,
      status: 'active',
    });

    // Seed disabled test team
    const disabledPinHash = await Team.hashPin(testPin);
    await Team.create({
      teamCode: 'TEST_AUTH_DISABLED',
      teamName: 'Disabled Team',
      pinHash: disabledPinHash,
      status: 'disabled',
    });

    // Seed test staff (admin)
    const passwordHash = await StaffUser.hashPassword(testPassword);
    await StaffUser.create({
      username: testUsername,
      email: testEmail,
      passwordHash,
      role: 'admin',
      status: 'active',
    });

    // Seed disabled staff
    const disabledStaffHash = await StaffUser.hashPassword(testPassword);
    await StaffUser.create({
      username: 'test_auth_disabled_staff',
      email: 'disabled_staff@cipherx.test',
      passwordHash: disabledStaffHash,
      role: 'volunteer',
      status: 'disabled',
    });
  });

  afterAll(async () => {
    await Team.deleteMany({ teamCode: { $regex: /^TEST_AUTH_/ } });
    await StaffUser.deleteMany({ username: { $regex: /^test_auth_/ } });
    await disconnectDatabase();
  });

  describe('Team Authentication', () => {
    it('successfully logs in team with valid credentials and sets session cookie', async () => {
      const agent = request.agent(testApp);

      const response = await agent
        .post('/api/v1/auth/team/login')
        .send({ teamCode: testTeamCode, pin: testPin });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toMatchObject({
        role: 'team',
        identifier: testTeamCode,
        name: 'Test Authentication Team',
      });
      expect(response.body.data.user.pinHash).toBeUndefined();

      // Check session cookie
      const cookies = response.headers['set-cookie'];
      expect(cookies).toBeDefined();
      expect(cookies[0]).toMatch(/cipherx\.sid/);
      expect(cookies[0]).toMatch(/HttpOnly/i);

      // Verify session identity with GET /auth/me
      const meResponse = await agent.get('/api/v1/auth/me');
      expect(meResponse.status).toBe(200);
      expect(meResponse.body.data.user.identifier).toBe(testTeamCode);
    });

    it('rejects team login with incorrect PIN', async () => {
      const response = await request(testApp)
        .post('/api/v1/auth/team/login')
        .send({ teamCode: testTeamCode, pin: '999999' });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
    });

    it('rejects team login for disabled team', async () => {
      const response = await request(testApp)
        .post('/api/v1/auth/team/login')
        .send({ teamCode: 'TEST_AUTH_DISABLED', pin: testPin });

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('ACCOUNT_DISABLED');
    });
  });

  describe('Staff Authentication', () => {
    it('successfully logs in staff with username and password', async () => {
      const agent = request.agent(testApp);

      const response = await agent
        .post('/api/v1/auth/staff/login')
        .send({ identifier: testUsername, password: testPassword });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toMatchObject({
        role: 'admin',
        identifier: testUsername,
      });
      expect(response.body.data.user.passwordHash).toBeUndefined();

      const meResponse = await agent.get('/api/v1/auth/me');
      expect(meResponse.status).toBe(200);
      expect(meResponse.body.data.user.identifier).toBe(testUsername);
    });

    it('successfully logs in staff using email instead of username', async () => {
      const agent = request.agent(testApp);

      const response = await agent
        .post('/api/v1/auth/staff/login')
        .send({ identifier: testEmail, password: testPassword });

      expect(response.status).toBe(200);
      expect(response.body.data.user.identifier).toBe(testUsername);
    });

    it('rejects staff login with incorrect password', async () => {
      const response = await request(testApp)
        .post('/api/v1/auth/staff/login')
        .send({ identifier: testUsername, password: 'WrongPassword999!' });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
    });

    it('rejects staff login for disabled staff account', async () => {
      const response = await request(testApp)
        .post('/api/v1/auth/staff/login')
        .send({ identifier: 'test_auth_disabled_staff', password: testPassword });

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('ACCOUNT_DISABLED');
    });
  });

  describe('Logout & Session Destruction', () => {
    it('destroys session and clears cookie on logout', async () => {
      const agent = request.agent(testApp);

      // Log in
      await agent
        .post('/api/v1/auth/team/login')
        .send({ teamCode: testTeamCode, pin: testPin });

      // Verify authenticated
      const meBefore = await agent.get('/api/v1/auth/me');
      expect(meBefore.status).toBe(200);

      // Logout
      const logoutResponse = await agent.post('/api/v1/auth/logout');
      expect(logoutResponse.status).toBe(200);
      expect(logoutResponse.body.success).toBe(true);

      // Verify unauthenticated after logout
      const meAfter = await agent.get('/api/v1/auth/me');
      expect(meAfter.status).toBe(401);
    });

    it('returns 401 when calling GET /auth/me without an active session', async () => {
      const response = await request(testApp).get('/api/v1/auth/me');
      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe('UNAUTHORIZED');
    });
  });
});
