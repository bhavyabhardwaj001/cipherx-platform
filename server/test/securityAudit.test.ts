import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import session from 'express-session';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/database/index.js';
import { Team, StaffUser } from '../src/models/index.js';

describe('Security & Handover Audit Tests', () => {
  const testApp = createApp({ sessionStore: new session.MemoryStore() });

  const auditTeamCode = 'TEST_AUDIT_TEAM_1';
  const auditPin = '654321';
  const auditAdminUser = 'test_audit_sole_admin';
  const auditPassword = 'AuditPassword123!';

  let auditTeamId: string;
  let auditAdminId: string;

  beforeAll(async () => {
    await connectDatabase();

    await Team.deleteMany({ teamCode: { $regex: /^TEST_AUDIT_/ } });
    await StaffUser.deleteMany({ username: { $regex: /^test_audit_/ } });

    // Seed team
    const pinHash = await Team.hashPin(auditPin);
    const team = await Team.create({
      teamCode: auditTeamCode,
      teamName: 'Audit Team',
      pinHash,
      status: 'active',
    });
    auditTeamId = team._id.toString();

    // Seed sole admin
    const passwordHash = await StaffUser.hashPassword(auditPassword);
    const admin = await StaffUser.create({
      username: auditAdminUser,
      email: 'sole_admin@cipherx.test',
      passwordHash,
      role: 'admin',
      status: 'active',
    });
    auditAdminId = admin._id.toString();
  });

  afterAll(async () => {
    await Team.deleteMany({ teamCode: { $regex: /^TEST_AUDIT_/ } });
    await StaffUser.deleteMany({ username: { $regex: /^test_audit_/ } });
    await disconnectDatabase();
  });

  describe('1. CSRF & Exact-Origin Defense', () => {
    it('blocks state-changing requests from untrusted cross-origins', async () => {
      const response = await request(testApp)
        .post('/api/v1/auth/team/login')
        .set('Origin', 'http://malicious-attacker.com')
        .send({ teamCode: auditTeamCode, pin: auditPin });

      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe('CSRF_BLOCKED');
    });

    it('permits state-changing requests from allowed origins (localhost dev/prod)', async () => {
      const response = await request(testApp)
        .post('/api/v1/auth/team/login')
        .set('Origin', 'http://localhost:5173')
        .send({ teamCode: auditTeamCode, pin: auditPin });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('2. Account Disabling & Immediate Invalidation', () => {
    it('immediately denies existing sessions when team is disabled', async () => {
      const teamAgent = request.agent(testApp);

      // 1. Log in as team
      const loginRes = await teamAgent
        .post('/api/v1/auth/team/login')
        .send({ teamCode: auditTeamCode, pin: auditPin });
      expect(loginRes.status).toBe(200);

      // Verify session works initially
      const meBefore = await teamAgent.get('/api/v1/auth/me');
      expect(meBefore.status).toBe(200);

      // 2. Disable team in database
      await Team.findByIdAndUpdate(auditTeamId, { status: 'disabled' });

      // 3. Next request with existing session must be immediately blocked
      const meAfter = await teamAgent.get('/api/v1/auth/me');
      expect(meAfter.status).toBe(403);
      expect(meAfter.body.error.code).toBe('ACCOUNT_DISABLED');

      // Re-enable team for other tests
      await Team.findByIdAndUpdate(auditTeamId, { status: 'active' });
    });

    it('immediately denies existing sessions when staff account is disabled', async () => {
      const staffAgent = request.agent(testApp);

      // Create a test volunteer
      const volHash = await StaffUser.hashPassword(auditPassword);
      const vol = await StaffUser.create({
        username: 'test_audit_volunteer',
        email: 'vol_audit@cipherx.test',
        passwordHash: volHash,
        role: 'volunteer',
        status: 'active',
      });

      // 1. Log in
      const loginRes = await staffAgent
        .post('/api/v1/auth/staff/login')
        .send({ identifier: 'test_audit_volunteer', password: auditPassword });
      expect(loginRes.status).toBe(200);

      // 2. Disable volunteer
      await StaffUser.findByIdAndUpdate(vol._id, { status: 'disabled' });

      // 3. Existing session must be blocked
      const meAfter = await staffAgent.get('/api/v1/auth/me');
      expect(meAfter.status).toBe(403);
      expect(meAfter.body.error.code).toBe('ACCOUNT_DISABLED');
    });

    it('live synchronizes role changes for existing active sessions', async () => {
      const staffAgent = request.agent(testApp);

      // Create a promotable staff user
      const tempHash = await StaffUser.hashPassword(auditPassword);
      const tempUser = await StaffUser.create({
        username: 'test_audit_role_change_user',
        email: 'role_change@cipherx.test',
        passwordHash: tempHash,
        role: 'volunteer',
        status: 'active',
      });

      // Log in as volunteer
      await staffAgent
        .post('/api/v1/auth/staff/login')
        .send({ identifier: 'test_audit_role_change_user', password: auditPassword });

      // Verify cannot access admin endpoints
      const check1 = await staffAgent.get('/api/v1/admin/teams');
      expect(check1.status).toBe(403);

      // Promote to admin in DB
      await StaffUser.findByIdAndUpdate(tempUser._id, { role: 'admin' });

      // Same existing session now accesses admin endpoints successfully
      const check2 = await staffAgent.get('/api/v1/admin/teams');
      expect(check2.status).toBe(200);
      expect(check2.body.success).toBe(true);
    });
  });

  describe('3. Admin Safety: Last Administrator Protection', () => {
    it('blocks disabling or demoting the last active administrator', async () => {
      // Temporarily ensure auditAdminId is the sole active admin
      const otherAdmins = await StaffUser.find({
        role: 'admin',
        status: 'active',
        _id: { $ne: auditAdminId },
      });
      await StaffUser.updateMany(
        { role: 'admin', _id: { $ne: auditAdminId } },
        { status: 'disabled' }
      );

      try {
        const adminAgent = request.agent(testApp);
        await adminAgent
          .post('/api/v1/auth/staff/login')
          .send({ identifier: auditAdminUser, password: auditPassword });

        // Attempt to disable the only admin
        const disableResponse = await adminAgent
          .patch(`/api/v1/admin/staff/${auditAdminId}`)
          .send({ status: 'disabled' });

        expect(disableResponse.status).toBe(400);
        expect(disableResponse.body.error.code).toBe('LAST_ADMIN_PROTECTED');

        // Attempt to demote the only admin to volunteer
        const demoteResponse = await adminAgent
          .patch(`/api/v1/admin/staff/${auditAdminId}`)
          .send({ role: 'volunteer' });

        expect(demoteResponse.status).toBe(400);
        expect(demoteResponse.body.error.code).toBe('LAST_ADMIN_PROTECTED');
      } finally {
        // Restore other admins
        const otherIds = otherAdmins.map((a) => a._id);
        if (otherIds.length > 0) {
          await StaffUser.updateMany({ _id: { $in: otherIds } }, { status: 'active' });
        }
      }
    });
  });
});
