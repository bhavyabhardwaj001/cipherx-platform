import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/database/index.js';
import { Checkpoint, Puzzle, Team, TeamProgress } from '../src/models/index.js';

describe('VX1998 Story Bible Engine — Variants, Scoring, Emergency Decrypt & Final Vigenère', () => {
  const teamACode = 'VXTEST_GROUPA';
  const teamBCode = 'VXTEST_GROUPB';
  const pin = '1212';

  let cpMphId = '';
  let cpLabId = '';
  let puzMphId = '';
  let puzLabId = '';

  const agentA = request.agent(app);
  const agentB = request.agent(app);

  beforeAll(async () => {
    await connectDatabase();

    await Team.deleteMany({ teamCode: { $in: [teamACode, teamBCode] } });
    await Checkpoint.deleteMany({});
    await Puzzle.deleteMany({});
    await TeamProgress.deleteMany({});

    const cpMph = await Checkpoint.create({
      code: 'VX-MPH',
      title: 'MPH — The Lions Ledger',
      description: 'Binary + Caesar',
      timeCapMinutes: 8,
      storyShardTitle: 'SHARD 1: GROUND CREW LOG',
      storyShardQuote: 'We painted Seat 12.',
      fragmentLettersByGroup: { A: 'B', B: 'C' },
      orderIndex: 0,
      points: 100,
      status: 'published',
      type: 'puzzle',
    });
    cpMphId = cpMph._id.toString();

    const puzMph = await Puzzle.create({
      checkpointId: cpMph._id,
      title: 'Binary + Caesar',
      prompt: 'Default prompt',
      puzzleType: 'text_input',
      acceptedAnswers: ['ROAR'],
      groupVariants: {
        A: { prompt: 'Group A Binary', acceptedAnswers: ['ROAR'], metadata: { binary: '01010101' } },
        B: { prompt: 'Group B Binary', acceptedAnswers: ['PRIDE'], metadata: { binary: '01010011' } },
      },
      orderIndex: 0,
    });
    puzMphId = puzMph._id.toString();

    const cpLab = await Checkpoint.create({
      code: 'VX-LAB',
      title: 'Lab Complex — Radio Check',
      description: 'Morse',
      timeCapMinutes: 8,
      storyShardTitle: 'SHARD 2: RADIO CHECK',
      storyShardQuote: 'I kept their seat warm.',
      fragmentLettersByGroup: { A: 'H', B: 'I' },
      orderIndex: 1,
      points: 100,
      status: 'published',
      type: 'puzzle',
    });
    cpLabId = cpLab._id.toString();

    const puzLab = await Puzzle.create({
      checkpointId: cpLab._id,
      title: 'Morse',
      prompt: 'Default Morse',
      puzzleType: 'text_input',
      acceptedAnswers: ['MAYDAY'],
      groupVariants: {
        A: { prompt: 'Group A Morse', acceptedAnswers: ['MAYDAY'] },
        B: { prompt: 'Group B Morse', acceptedAnswers: ['RUNWAY'] },
      },
      orderIndex: 0,
    });
    puzLabId = puzLab._id.toString();

    const pinHash = await Team.hashPin(pin);
    const teamA = await Team.create({
      teamCode: teamACode,
      teamName: 'VX Test Group A',
      pinHash,
      routeGroup: 'A',
      status: 'active',
    });
    const teamB = await Team.create({
      teamCode: teamBCode,
      teamName: 'VX Test Group B',
      pinHash,
      routeGroup: 'B',
      status: 'active',
    });

    await TeamProgress.insertMany([
      { teamId: teamA._id, checkpointId: cpMph._id, routeOrder: 0, status: 'unlocked', unlockedAt: new Date() },
      { teamId: teamA._id, checkpointId: cpLab._id, routeOrder: 1, status: 'locked' },
      { teamId: teamB._id, checkpointId: cpMph._id, routeOrder: 0, status: 'unlocked', unlockedAt: new Date() },
      { teamId: teamB._id, checkpointId: cpLab._id, routeOrder: 1, status: 'locked' },
    ]);

    await agentA.post('/api/v1/auth/team/login').send({ teamCode: teamACode, pin });
    await agentB.post('/api/v1/auth/team/login').send({ teamCode: teamBCode, pin });
  });

  afterAll(async () => {
    await Team.deleteMany({ teamCode: { $in: [teamACode, teamBCode] } });
    await Checkpoint.deleteMany({});
    await Puzzle.deleteMany({});
    await TeamProgress.deleteMany({});
    await disconnectDatabase();
  });

  it('serves isolated group variants without leaking answers or other groups', async () => {
    const resA = await agentA.get(`/api/v1/team/checkpoints/${cpMphId}`);
    const resB = await agentB.get(`/api/v1/team/checkpoints/${cpMphId}`);

    expect(resA.status).toBe(200);
    expect(resA.body.data.puzzles[0].prompt).toBe('Group A Binary');
    expect(resA.body.data.puzzles[0].groupVariants).toBeUndefined();
    expect(resA.body.data.puzzles[0].acceptedAnswers).toBeUndefined();

    expect(resB.status).toBe(200);
    expect(resB.body.data.puzzles[0].prompt).toBe('Group B Binary');
  });

  it('allows 3 free wrong answers, penalizes -5 on the 4th, awards +50 speed bonus, and triggers Bonus Quiz', async () => {
    // 3 free wrong attempts
    for (let i = 1; i <= 3; i++) {
      const r = await agentA
        .post(`/api/v1/team/checkpoints/${cpMphId}/submit`)
        .send({ puzzleId: puzMphId, answer: 'WRONG' });
      expect(r.status).toBe(400);
      expect(r.body.error.message).toContain(`free attempt ${i}/3`);
    }

    // 4th wrong attempt incurs -5 pts
    const r4 = await agentA
      .post(`/api/v1/team/checkpoints/${cpMphId}/submit`)
      .send({ puzzleId: puzMphId, answer: 'WRONG' });
    expect(r4.status).toBe(400);
    expect(r4.body.error.message).toContain('-5 pts penalty');

    // Solve under 3m -> 100 - 5 + 50 = 145 + triggerBonusQuiz: true
    const win = await agentA
      .post(`/api/v1/team/checkpoints/${cpMphId}/submit`)
      .send({ puzzleId: puzMphId, answer: 'ROAR' });
    expect(win.status).toBe(200);
    expect(win.body.data.pointsAwarded).toBe(145);
    expect(win.body.data.speedBonus).toBe(50);
    expect(win.body.data.triggerBonusQuiz).toBe(true);
    expect(win.body.data.rewardShard.letter).toBe('B');
  });

  it('scores the 7-question fast-solver Bonus Quiz and blocks repeat submission', async () => {
    const quizRes = await agentA
      .post(`/api/v1/team/checkpoints/${cpMphId}/bonus-quiz`)
      .send({ answers: [1, 2, 0, 2, 0, 0, 1] }); // 3/7 correct -> +15 pts

    expect(quizRes.status).toBe(200);
    expect(quizRes.body.data.correctCount).toBe(3);
    expect(quizRes.body.data.bonusPoints).toBe(15);

    const team = await Team.findOne({ teamCode: teamACode });
    expect(team?.score).toBe(160); // 145 + 15

    const dup = await agentA
      .post(`/api/v1/team/checkpoints/${cpMphId}/bonus-quiz`)
      .send({ answers: [1, 2, 0, 2, 1, 0, 1] });
    expect(dup.status).toBe(400);
  });

  it('blocks Emergency Decrypt before time cap, then releases shard with 0 pts after cap', async () => {
    const tooEarly = await agentA.post(`/api/v1/team/checkpoints/${cpLabId}/emergency-decrypt`);
    expect(tooEarly.status).toBe(400);
    expect(tooEarly.body.error.code).toBe('TIME_CAP_NOT_REACHED');

    // Backdate unlockedAt by 9 minutes to simulate hitting the 8-min cap
    const teamA = await Team.findOne({ teamCode: teamACode });
    await TeamProgress.findOneAndUpdate(
      { teamId: teamA!._id, checkpointId: cpLabId },
      { $set: { unlockedAt: new Date(Date.now() - 9 * 60 * 1000) } }
    );

    const decrypt = await agentA.post(`/api/v1/team/checkpoints/${cpLabId}/emergency-decrypt`);
    expect(decrypt.status).toBe(200);
    expect(decrypt.body.data.emergencyDecrypted).toBe(true);
    expect(decrypt.body.data.pointsAwarded).toBe(0);
    expect(decrypt.body.data.rewardShard.letter).toBe('H');
  });

  it('unlocks Final Vigenère Terminal with Group Keyword and awards finish bonus for SEAT TWELVE IS YOURS', async () => {
    const preCheckin = await agentA.post('/api/v1/team/final/unlock').send({ keyword: 'BHOPAL' });
    expect(preCheckin.status).toBe(403);

    const finalCheckin = await agentA.post('/api/v1/team/final/checkin').send({ qrPayload: 'CX-75X9L2' });
    expect(finalCheckin.status).toBe(200);

    const badKw = await agentA.post('/api/v1/team/final/unlock').send({ keyword: 'BHOPAL' });
    expect(badKw.status).toBe(400);

    const goodKw = await agentA.post('/api/v1/team/final/unlock').send({ keyword: 'REGISTER NOW' });
    expect(goodKw.status).toBe(200);
    expect(goodKw.body.data.ciphertext).toBe('');

    const badStage2 = await agentA.post('/api/v1/team/final/stage2-key').send({ key: 'LAPOHB' });
    expect(badStage2.status).toBe(400);

    const goodStage2 = await agentA.post('/api/v1/team/final/stage2-key').send({ key: 'RFTRJC' });
    expect(goodStage2.status).toBe(200);
    expect(goodStage2.body.data.ciphertext).toBe('YASXPFMTXMAJSQYZQ');

    const badFinal = await agentA.post('/api/v1/team/final/submit').send({ answer: 'WRONG PHRASE' });
    expect(badFinal.status).toBe(400);

    const goodFinal = await agentA
      .post('/api/v1/team/final/submit')
      .send({ answer: 'SEAT TWELVE IS YOURS' });
    expect(goodFinal.status).toBe(200);
    expect(goodFinal.body.data.solved).toBe(true);
    expect(goodFinal.body.data.finishRank).toBe(1);
    expect(goodFinal.body.data.pointsAwarded).toBe(250); // 150 + 100 (1st place)

    // Group B still has not solved MPH (can verify puzLabId is still locked for Group B)
    const bLocked = await agentB
      .post(`/api/v1/team/checkpoints/${cpLabId}/submit`)
      .send({ puzzleId: puzLabId, answer: 'RUNWAY' });
    expect(bLocked.status).toBe(403);
  });
});
