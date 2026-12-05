import type { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import { Checkpoint, Team, TeamProgress } from '../models/index.js';

const GROUP_STAGE2_KEYS: Record<string, string> = {
  A: 'RFTRJC',
  B: 'XJLSKD',
  C: 'KAPHYU',
  D: 'ZMKLNG',
  E: 'YYSOKQ',
  F: 'ZSIFUB',
};

const GROUP_CIPHERTEXTS: Record<string, string> = {
  A: 'YASXPFMTXMAJSQYZQ',
  B: 'EEKYQGSXPNBKYUQAR',
  C: 'RVONEXFOTCPBLLUPF',
  D: 'GHJRTJUAOGENAXPTU',
  E: 'FTRUQTTMWJBXZJXWR',
  F: 'GNHLAEUGMALIADNNB',
};

// 7-question fast-solver quiz answer keys per station (42 unique questions total)
const BONUS_QUIZ_KEYS: Record<string, number[]> = {
  MPH: [1, 0, 2, 1, 2, 0, 1],
  'LAB-COMPLEX': [0, 2, 1, 0, 2, 1, 0],
  CANTEENS: [2, 1, 0, 2, 1, 0, 2],
  'ARCH-BLOCK': [1, 2, 0, 1, 0, 2, 1],
  'AB-FRONT': [0, 1, 2, 0, 1, 2, 0],
  'OPEN-AUDI': [2, 0, 1, 2, 0, 2, 0],
  DEFAULT: [1, 2, 0, 2, 1, 0, 2],
};

export const emergencyDecryptCheckpoint = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const teamId = new Types.ObjectId(req.session.user!.id);

    const checkpoint = await Checkpoint.findOne({ _id: id, status: 'published' });
    if (!checkpoint) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Checkpoint not found.' },
      });
      return;
    }

    const progress = await TeamProgress.findOne({ teamId, checkpointId: id });
    if (!progress || progress.status !== 'unlocked') {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_STATE',
          message: 'Emergency Decrypt is only available for your current unlocked station.',
        },
      });
      return;
    }

    const startRef = progress.checkedInAt || progress.unlockedAt;
    const elapsedSec = startRef ? (Date.now() - new Date(startRef).getTime()) / 1000 : 0;
    const capSec = (checkpoint.timeCapMinutes || 8) * 60;

    if (elapsedSec < capSec) {
      const remaining = Math.ceil(capSec - elapsedSec);
      res.status(400).json({
        success: false,
        error: {
          code: 'TIME_CAP_NOT_REACHED',
          message: `Emergency Decrypt unlocks after ${checkpoint.timeCapMinutes || 8} minutes (${remaining}s remaining).`,
        },
      });
      return;
    }

    progress.status = 'completed';
    progress.completedAt = new Date();
    progress.pointsAwarded = 0;
    progress.emergencyDecrypted = true;
    progress.submittedAnswer = '[EMERGENCY_DECRYPT]';
    await progress.save();

    // Unlock next routed checkpoint (never fall back to global orderIndex if routed)
    const hasRoutedPlan = Boolean(
      await TeamProgress.exists({ teamId, routeOrder: { $ne: null } })
    );

    let nextCheckpoint = null;
    if (hasRoutedPlan) {
      const nextRoutedProgress = await TeamProgress.findOne({
        teamId,
        status: 'locked',
        routeOrder: { $ne: null },
      }).sort({ routeOrder: 1 });

      if (nextRoutedProgress) {
        nextCheckpoint = await Checkpoint.findOne({
          _id: nextRoutedProgress.checkpointId,
          status: 'published',
        });
      }
    } else {
      nextCheckpoint = await Checkpoint.findOne({
        status: 'published',
        orderIndex: { $gt: checkpoint.orderIndex },
      }).sort({ orderIndex: 1, createdAt: 1 });
    }

    if (nextCheckpoint) {
      await TeamProgress.findOneAndUpdate(
        { teamId, checkpointId: nextCheckpoint._id, status: { $ne: 'completed' } },
        { $set: { status: 'unlocked', unlockedAt: new Date() } },
        { upsert: !hasRoutedPlan }
      );
    }

    const team = await Team.findById(teamId).select('routeGroup').lean();

    res.status(200).json({
      success: true,
      data: {
        emergencyDecrypted: true,
        pointsAwarded: 0,
        message: 'Emergency Decrypt executed: 0 base points, story shard & next clue released.',
        rewardShard: {
          stationNumber: checkpoint.orderIndex + 1,
          title: checkpoint.storyShardTitle || '',
          quote: checkpoint.storyShardQuote || '',
          letter:
            (team?.routeGroup && checkpoint.fragmentLettersByGroup?.[team.routeGroup]) ||
            checkpoint.nameShardLetters ||
            '',
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const submitBonusQuiz = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const teamId = new Types.ObjectId(req.session.user!.id);
    const { answers } = req.body as { answers?: number[] };

    const checkpoint = await Checkpoint.findById(id).select('code').lean();
    const quizKey =
      (checkpoint?.code && BONUS_QUIZ_KEYS[checkpoint.code]) || BONUS_QUIZ_KEYS.DEFAULT;

    if (!Array.isArray(answers) || answers.length !== quizKey.length) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: `Please answer all ${quizKey.length} bonus questions.`,
        },
      });
      return;
    }

    const progress = await TeamProgress.findOne({ teamId, checkpointId: id });
    if (!progress || progress.status !== 'completed') {
      res.status(400).json({
        success: false,
        error: { code: 'INVALID_STATE', message: 'Solve the station puzzle before the bonus quiz.' },
      });
      return;
    }

    if (progress.bonusQuizCompleted) {
      res.status(400).json({
        success: false,
        error: { code: 'ALREADY_COMPLETED', message: 'Bonus quiz already completed for this station.' },
      });
      return;
    }

    let correctCount = 0;
    for (let i = 0; i < quizKey.length; i++) {
      if (answers[i] === quizKey[i]) {
        correctCount++;
      }
    }

    const bonusPoints = correctCount * 5;
    const updatedProgress = await TeamProgress.findOneAndUpdate(
      { _id: progress._id, bonusQuizCompleted: { $ne: true } },
      { $set: { bonusQuizCompleted: true, bonusQuizPoints: bonusPoints } },
      { new: true }
    );

    if (!updatedProgress) {
      res.status(400).json({
        success: false,
        error: { code: 'ALREADY_COMPLETED', message: 'Bonus quiz already completed for this station.' },
      });
      return;
    }

    if (bonusPoints > 0) {
      await Team.findByIdAndUpdate(teamId, { $inc: { score: bonusPoints } });
    }

    res.status(200).json({
      success: true,
      data: {
        correctCount,
        totalQuestions: quizKey.length,
        bonusPoints,
        message: `Bonus Quiz complete! ${correctCount}/${quizKey.length} correct (+${bonusPoints} pts).`,
      },
    });
  } catch (error) {
    next(error);
  }
};

const FINAL_GATE_CODES = new Set(['CX-75X9L2']);

export const checkinFinalGate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const teamId = new Types.ObjectId(req.session.user!.id);
    const { qrPayload } = req.body as { qrPayload?: string };

    if (!qrPayload || !qrPayload.trim()) {
      res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'QR code payload is required.' },
      });
      return;
    }

    const [team, totalPublished, totalCompleted] = await Promise.all([
      Team.findById(teamId),
      Checkpoint.countDocuments({ status: 'published' }),
      TeamProgress.countDocuments({ teamId, status: 'completed' }),
    ]);

    if (!team || totalPublished === 0 || totalCompleted < totalPublished) {
      res.status(403).json({
        success: false,
        error: {
          code: 'FINAL_LOCKED',
          message: 'Complete all 6 campus stations before checking into the Final Gate.',
        },
      });
      return;
    }

    const cleanPayload = qrPayload.trim().toUpperCase();
    if (!FINAL_GATE_CODES.has(cleanPayload)) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_STATION_QR',
          message: 'Wrong Case Plate! This is not your final destination. Re-read your clues and try again.',
        },
      });
      return;
    }

    team.finalTerminal = {
      finalCheckedIn: true,
      finalCheckedInAt: new Date(),
      hint1Unlocked: team.finalTerminal?.hint1Unlocked || false,
      hint2Unlocked: team.finalTerminal?.hint2Unlocked || false,
      keywordVerified: team.finalTerminal?.keywordVerified || false,
      solved: team.finalTerminal?.solved || false,
      solvedAt: team.finalTerminal?.solvedAt || null,
      pointsAwarded: team.finalTerminal?.pointsAwarded || 0,
      finishRank: team.finalTerminal?.finishRank || null,
    };
    await team.save();

    res.status(200).json({
      success: true,
      data: {
        verified: true,
        title: 'AB1 Auditorium 2 — Final Gate',
        message: 'Final Gate Verified! Welcome back to AB1 Auditorium 2. Final Terminal unlocked!',
      },
    });
  } catch (error) {
    next(error);
  }
};

export const unlockFinalLocationHint = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const teamId = new Types.ObjectId(req.session.user!.id);
    const { hintNumber } = req.body as { hintNumber?: number };

    if (hintNumber !== 1 && hintNumber !== 2) {
      res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'hintNumber must be 1 or 2.' },
      });
      return;
    }

    const [team, totalPublished, totalCompleted] = await Promise.all([
      Team.findById(teamId),
      Checkpoint.countDocuments({ status: 'published' }),
      TeamProgress.countDocuments({ teamId, status: 'completed' }),
    ]);

    if (!team || totalPublished === 0 || totalCompleted < totalPublished) {
      res.status(403).json({
        success: false,
        error: {
          code: 'FINAL_LOCKED',
          message: 'Complete all 6 campus stations first.',
        },
      });
      return;
    }

    if (hintNumber !== 1) {
      res.status(404).json({
        success: false,
        error: {
          code: 'HINT_NOT_FOUND',
          message: 'Only 1 location clue is available for the Final Terminal.',
        },
      });
      return;
    }

    const already = Boolean(team.finalTerminal?.hint1Unlocked);
    const clue =
      'Check the official CIPHERX invitation email sent by Assistant Director-2 Student Welfare on 20 November (look at the International Morse code).';
    const penalty = 30;

    if (!already) {
      const nextScore = Math.max(0, (team.score || 0) - penalty);
      await Team.findByIdAndUpdate(teamId, {
        $set: {
          score: nextScore,
          'finalTerminal.hint1Unlocked': true,
        },
      });
    }

    res.status(200).json({
      success: true,
      data: {
        hintNumber,
        clue,
        penaltyPoints: penalty,
        alreadyUnlocked: already,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const unlockFinalTerminal = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const teamId = new Types.ObjectId(req.session.user!.id);
    const { keyword } = req.body as { keyword?: string };

    if (!keyword || !keyword.trim()) {
      res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Enter your 6-letter group keyword.' },
      });
      return;
    }

    const [team, totalPublished, totalCompleted] = await Promise.all([
      Team.findById(teamId),
      Checkpoint.countDocuments({ status: 'published' }),
      TeamProgress.countDocuments({ teamId, status: 'completed' }),
    ]);

    if (!team || totalPublished === 0 || totalCompleted < totalPublished) {
      res.status(403).json({
        success: false,
        error: {
          code: 'FINAL_LOCKED',
          message: 'Complete all 6 campus stations before unlocking the Final Terminal.',
        },
      });
      return;
    }

    if (!team.finalTerminal?.finalCheckedIn) {
      res.status(403).json({
        success: false,
        error: {
          code: 'FINAL_CHECKIN_REQUIRED',
          message: 'Reach the final destination and scan the Final Gate QR before unlocking the puzzle.',
        },
      });
      return;
    }

    const group = team.routeGroup || 'A';
    const normalized = keyword.trim().toUpperCase().replace(/[^A-Z]/g, '');

    if (normalized !== 'REGISTERNOW') {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_KEYWORD',
          message: 'Incorrect phrase. Decode Clue 1 (8-bit binary) from the Nov 20 CIPHERX invitation email.',
        },
      });
      return;
    }

    team.finalTerminal = {
      finalCheckedIn: Boolean(team.finalTerminal?.finalCheckedIn),
      finalCheckedInAt: team.finalTerminal?.finalCheckedInAt || null,
      hint1Unlocked: Boolean(team.finalTerminal?.hint1Unlocked),
      hint2Unlocked: Boolean(team.finalTerminal?.hint2Unlocked),
      keywordVerified: true,
      stage2Verified: Boolean(team.finalTerminal?.stage2Verified),
      solved: team.finalTerminal?.solved || false,
      solvedAt: team.finalTerminal?.solvedAt || null,
      pointsAwarded: team.finalTerminal?.pointsAwarded || 0,
      finishRank: team.finalTerminal?.finishRank || null,
    };
    await team.save();

    res.status(200).json({
      success: true,
      data: {
        keywordVerified: true,
        stage2Verified: Boolean(team.finalTerminal.stage2Verified),
        ciphertext: team.finalTerminal.stage2Verified
          ? GROUP_CIPHERTEXTS[group] || GROUP_CIPHERTEXTS.A
          : '',
        message: 'Stage 1 cleared! Now calibrate your 6-letter Black-Box Key in Stage 2.',
      },
    });
  } catch (error) {
    next(error);
  }
};

export const verifyStage2Key = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const teamId = new Types.ObjectId(req.session.user!.id);
    const { key } = req.body as { key?: string };

    if (!key || !key.trim()) {
      res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Enter your 6-letter calibrated key.' },
      });
      return;
    }

    const team = await Team.findById(teamId);
    if (!team || !team.finalTerminal?.finalCheckedIn || !team.finalTerminal?.keywordVerified) {
      res.status(403).json({
        success: false,
        error: {
          code: 'STAGE1_REQUIRED',
          message: 'Complete Final Gate check-in and Stage 1 first.',
        },
      });
      return;
    }

    const group = team.routeGroup || 'A';
    const expectedKey = GROUP_STAGE2_KEYS[group] || GROUP_STAGE2_KEYS.A;
    const normalized = key.trim().toUpperCase().replace(/[^A-Z]/g, '');

    if (normalized !== expectedKey) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_STAGE2_KEY',
          message:
            'Incorrect calibrated key. Shift each shard (#1 +1 ... #6 +6, wrapping Z→A), then read #6 → #1.',
        },
      });
      return;
    }

    await Team.findByIdAndUpdate(teamId, {
      $set: { 'finalTerminal.stage2Verified': true },
    });

    res.status(200).json({
      success: true,
      data: {
        stage2Verified: true,
        ciphertext: GROUP_CIPHERTEXTS[group] || GROUP_CIPHERTEXTS.A,
        message: 'Stage 2 cleared! Black-Box Tape Reel unlocked for Stage 3.',
      },
    });
  } catch (error) {
    next(error);
  }
};

export const submitFinalTerminal = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const teamId = new Types.ObjectId(req.session.user!.id);
    const { answer } = req.body as { answer?: string };

    if (!answer || !answer.trim()) {
      res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Enter the decoded final message.' },
      });
      return;
    }

    const team = await Team.findById(teamId);
    if (
      !team ||
      !team.finalTerminal?.finalCheckedIn ||
      !team.finalTerminal?.keywordVerified ||
      !team.finalTerminal?.stage2Verified
    ) {
      res.status(403).json({
        success: false,
        error: {
          code: 'FINAL_LOCKED',
          message: 'Complete Final Gate check-in, Stage 1, and Stage 2 calibration first.',
        },
      });
      return;
    }

    if (team.finalTerminal.solved) {
      res.status(400).json({
        success: false,
        error: { code: 'ALREADY_SOLVED', message: 'Final Terminal already completed!' },
      });
      return;
    }

    const normalized = answer.trim().toUpperCase().replace(/\s+/g, '');
    if (normalized !== 'SEATTWELVEISYOURS') {
      res.status(400).json({
        success: false,
        error: {
          code: 'INCORRECT_ANSWER',
          message: 'Incorrect decoded phrase. Use your keyword with the Vigenère Square.',
        },
      });
      return;
    }

    // Finish bonus: 1st +100, 2nd +70, 3rd +50, others +20
    const priorFinishers = await Team.countDocuments({ 'finalTerminal.solved': true });
    const rank = priorFinishers + 1;
    const finishBonus = rank === 1 ? 100 : rank === 2 ? 70 : rank === 3 ? 50 : 20;
    const totalFinalPoints = 150 + finishBonus;

    const updatedTeam = await Team.findOneAndUpdate(
      { _id: teamId, 'finalTerminal.solved': { $ne: true } },
      {
        $set: {
          'finalTerminal.solved': true,
          'finalTerminal.solvedAt': new Date(),
          'finalTerminal.pointsAwarded': totalFinalPoints,
          'finalTerminal.finishRank': rank,
        },
        $inc: { score: totalFinalPoints },
      },
      { new: true }
    );

    if (!updatedTeam) {
      res.status(400).json({
        success: false,
        error: { code: 'ALREADY_SOLVED', message: 'Final Terminal already completed!' },
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        solved: true,
        finishRank: rank,
        finishBonus,
        pointsAwarded: totalFinalPoints,
        message: 'SEAT TWELVE IS YOURS! Show this screen at the AB1 Auditorium 2 Final Desk.',
      },
    });
  } catch (error) {
    next(error);
  }
};
