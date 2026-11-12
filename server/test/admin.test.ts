import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import session from 'express-session';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/database/index.js';
import { Team, StaffUser } from '../src/models/index.js';

describe('Admin Account Management & RBAC', () => {
  const testApp = createApp({ sessionStore: new session.MemoryStore() });

  const adminUsername = 'test_admin_mgmt_admin';
  const volunteerUsername = 'test_admin_mgmt_volunteer';
  const teamCode = 'TEST_ADMIN_TEAM_1';
  const defaultPassword = 'SecurePassword123!';
  const defaultPin = '112233';

  beforeAll(async () => {
    await connectDatabase();

    await Team.deleteMany({ teamCode: { $regex: /^TEST_ADMIN_/ } });
    await StaffUser.deleteMany({ username: { $regex: /^test_admin_/ } });

    // Seed admin
    const adminPasswordHash = await StaffUser.hashPassword(defaultPassword);
    await StaffUser.create({
      username: adminUsername,
      email: 'admin_mgmt@cipherx.test',
      passwordHash: adminPasswordHash,
      role: 'admin',
      status: 'active',
    });

    // Seed volunteer
    const volunteerPasswordHash = await StaffUser.hashPassword(defaultPassword);
    await StaffUser.create({
      username: volunteerUsername,
      email: 'volunteer_mgmt@cipherx.test',
      passwordHash: volunteerPasswordHash,
      role: 'volunteer',
      status: 'active',
    });

    // Seed team
    const pinHash = await Team.hashPin(defaultPin);
    await Team.create({
      teamCode,
      teamName: 'Admin Mgmt Team',
      pinHash,
      status: 'active',
    });
  });

  afterAll(async () => {
    await Team.deleteMany({ teamCode: { $regex: /^TEST_ADMIN_/ } });
    await StaffUser.deleteMany({ username: { $regex: /^test_admin_/ } });
    await disconnectDatabase();
  });

  describe('RBAC Protection on Admin Endpoints', () => {
    it('blocks unauthenticated requests with 401 UNAUTHORIZED', async () => {
      const response = await request(testApp).get('/api/v1/admin/teams');
      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe('UNAUTHORIZED');
    });

    it('blocks team accounts with 403 FORBIDDEN', async () => {
      const teamAgent = request.agent(testApp);
      await teamAgent
        .post('/api/v1/auth/team/login')
        .send({ teamCode, pin: defaultPin });

      const response = await teamAgent.get('/api/v1/admin/teams');
      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe('FORBIDDEN');
    });

    it('blocks volunteer accounts with 403 FORBIDDEN', async () => {
      const volunteerAgent = request.agent(testApp);
      await volunteerAgent
        .post('/api/v1/auth/staff/login')
        .send({ identifier: volunteerUsername, password: defaultPassword });

      const response = await volunteerAgent.get('/api/v1/admin/teams');
      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe('FORBIDDEN');
    });
  });

  describe('Admin Team Management', () => {
    let adminAgent: ReturnType<typeof request.agent>;
    let createdTeamId: string;

    beforeAll(async () => {
      adminAgent = request.agent(testApp);
      await adminAgent
        .post('/api/v1/auth/staff/login')
        .send({ identifier: adminUsername, password: defaultPassword });
    });

    it('allows admin to create a new team', async () => {
      const newTeamCode = 'TEST_ADMIN_TEAM_NEW';
      const response = await adminAgent.post('/api/v1/admin/teams').send({
        teamCode: newTeamCode,
        teamName: 'Newly Created Team',
        pin: '654321',
      });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.team).toMatchObject({
        teamCode: newTeamCode,
        teamName: 'Newly Created Team',
        status: 'active',
      });
      expect(response.body.data.team.pinHash).toBeUndefined();

      createdTeamId = response.body.data.team._id;
    });

    it('rejects duplicate teamCode creation with 409 DUPLICATE_TEAM_CODE', async () => {
      const response = await adminAgent.post('/api/v1/admin/teams').send({
        teamCode: 'TEST_ADMIN_TEAM_NEW',
        teamName: 'Duplicate Code Attempt',
        pin: '123456',
      });

      expect(response.status).toBe(409);
      expect(response.body.error.code).toBe('DUPLICATE_TEAM_CODE');
    });

    it('lists teams without returning sensitive pinHash', async () => {
      const response = await adminAgent.get('/api/v1/admin/teams');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.teams)).toBe(true);

      const found = response.body.data.teams.find(
        (t: { teamCode: string }) => t.teamCode === 'TEST_ADMIN_TEAM_NEW'
      );
      expect(found).toBeDefined();
      expect(found.pinHash).toBeUndefined();
    });

    it('allows admin to update and disable a team', async () => {
      const updateResponse = await adminAgent
        .patch(`/api/v1/admin/teams/${createdTeamId}`)
        .send({
          teamName: 'Updated Team Name',
          status: 'disabled',
        });

      expect(updateResponse.status).toBe(200);
      expect(updateResponse.body.data.team.teamName).toBe('Updated Team Name');
      expect(updateResponse.body.data.team.status).toBe('disabled');
    });
  });

  describe('Admin Staff Management', () => {
    let adminAgent: ReturnType<typeof request.agent>;
    let createdStaffId: string;

    beforeAll(async () => {
      adminAgent = request.agent(testApp);
      await adminAgent
        .post('/api/v1/auth/staff/login')
        .send({ identifier: adminUsername, password: defaultPassword });
    });

    it('allows admin to create a new volunteer staff account', async () => {
      const newStaffUsername = 'test_admin_staff_vol';
      const response = await adminAgent.post('/api/v1/admin/staff').send({
        username: newStaffUsername,
        email: 'vol_created@cipherx.test',
        password: 'Password999!',
        role: 'volunteer',
      });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.staff).toMatchObject({
        username: newStaffUsername,
        role: 'volunteer',
        status: 'active',
      });
      expect(response.body.data.staff.passwordHash).toBeUndefined();

      createdStaffId = response.body.data.staff._id;
    });

    it('rejects duplicate staff username with 409 DUPLICATE_USERNAME', async () => {
      const response = await adminAgent.post('/api/v1/admin/staff').send({
        username: 'test_admin_staff_vol',
        password: 'Password999!',
        role: 'volunteer',
      });

      expect(response.status).toBe(409);
      expect(response.body.error.code).toBe('DUPLICATE_USERNAME');
    });

    it('lists staff users without returning passwordHash', async () => {
      const response = await adminAgent.get('/api/v1/admin/staff');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.data.staff)).toBe(true);

      const found = response.body.data.staff.find(
        (s: { username: string }) => s.username === 'test_admin_staff_vol'
      );
      expect(found).toBeDefined();
      expect(found.passwordHash).toBeUndefined();
    });

    it('allows admin to update and disable staff member', async () => {
      const updateResponse = await adminAgent
        .patch(`/api/v1/admin/staff/${createdStaffId}`)
        .send({
          role: 'admin',
          status: 'disabled',
        });

      expect(updateResponse.status).toBe(200);
      expect(updateResponse.body.data.staff.role).toBe('admin');
      expect(updateResponse.body.data.staff.status).toBe('disabled');
    });
  });
});
