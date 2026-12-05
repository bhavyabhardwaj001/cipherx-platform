import type { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import { Checkpoint, Puzzle, Team, TeamProgress } from '../models/index.js';
import { submitAnswerSchema, unlockHintSchema, checkinSchema } from '../validators/checkpoint.validator.js';

const LATIN_SQUARE_ROUTES: Record<string, string[]> = {
  A: ['CANTEENS', 'MPH', 'AB-FRONT', 'LAB-COMPLEX', 'OPEN-AUDI', 'ARCH-BLOCK'],
  B: ['MPH', 'AB-FRONT', 'LAB-COMPLEX', 'OPEN-AUDI', 'ARCH-BLOCK', 'CANTEENS'],
  C: ['AB-FRONT', 'LAB-COMPLEX', 'OPEN-AUDI', 'ARCH-BLOCK', 'CANTEENS', 'MPH'],
  D: ['LAB-COMPLEX', 'OPEN-AUDI', 'ARCH-BLOCK', 'CANTEENS', 'MPH', 'AB-FRONT'],
  E: ['OPEN-AUDI', 'ARCH-BLOCK', 'CANTEENS', 'MPH', 'AB-FRONT', 'LAB-COMPLEX'],
  F: ['ARCH-BLOCK', 'CANTEENS', 'MPH', 'AB-FRONT', 'LAB-COMPLEX', 'OPEN-AUDI'],
};

export const getTeamCheckpoints = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const teamId = new Types.ObjectId(req.session.user!.id);

    // Fetch team profile for current score, routeGroup, eventStartedAt & finalTerminal
    const team = await Team.findById(teamId)
      .select('score teamName teamCode routeGroup eventStartedAt finalTerminal')
      .lean();

    const startMs = team?.eventStartedAt
      ? new Date(team.eventStartedAt).getTime()
      : Date.now();
    const eventEndsAt = new Date(startMs + 80 * 60 * 1000).toISOString();

    // Fetch all published checkpoints in order
    const publishedCheckpoints = await Checkpoint.find({ status: 'published' })
      .sort({ orderIndex: 1, createdAt: 1 })
      .lean();

    if (publishedCheckpoints.length === 0) {
      res.status(200).json({
        success: true,
        data: {
          summary: {
            totalCheckpoints: 0,
            completedCheckpoints: 0,
            currentCheckpoint: null,
            score: team?.score ?? 0,
          },
          checkpoints: [],
        },
      });
      return;
    }

    // Retrieve or initialize progress records for this team (self-healing if checkpoints were re-seeded)
    const publishedIds = publishedCheckpoints.map((cp) => cp._id);
    const publishedIdSet = new Set(publishedIds.map((id) => id.toString()));
    let progressRecords = await TeamProgress.find({ teamId }).lean();

    const orphanedCount = progressRecords.filter(
      (p) => !publishedIdSet.has(p.checkpointId.toString())
    ).length;
    if (orphanedCount > 0) {
      await TeamProgress.deleteMany({ teamId, checkpointId: { $nin: publishedIds } });
      progressRecords = progressRecords.filter((p) =>
        publishedIdSet.has(p.checkpointId.toString())
      );
    }

    const hasActiveOrCompleted = progressRecords.some(
      (p) => p.status === 'unlocked' || p.status === 'completed'
    );

    if (progressRecords.length === 0 || !hasActiveOrCompleted) {
      if (progressRecords.length > 0) {
        await TeamProgress.deleteMany({ teamId });
      }
      const routeCodes = team?.routeGroup ? LATIN_SQUARE_ROUTES[team.routeGroup] : undefined;
      const orderedForInit = routeCodes
        ? [...publishedCheckpoints].sort((a, b) => {
            const ia = routeCodes.indexOf(a.code);
            const ib = routeCodes.indexOf(b.code);
            return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
          })
        : publishedCheckpoints;

      const initialRecords = orderedForInit.map((cp, idx) => ({
        teamId,
        checkpointId: cp._id,
        routeOrder: routeCodes ? idx : null,
        status: idx === 0 ? ('unlocked' as const) : ('locked' as const),
        unlockedAt: idx === 0 ? new Date() : null,
        completedAt: null,
        hintsUnlocked: [],
        penaltyPointsIncurred: 0,
        pointsAwarded: 0,
        submittedAnswer: null,
        attemptsCount: 0,
      }));

      try {
        await TeamProgress.insertMany(initialRecords, { ordered: false });
      } catch (insertErr: any) {
        // Ignore duplicate key race when two concurrent requests initialize the same team
        if (insertErr?.code !== 11000 && !insertErr?.writeErrors?.every((e: any) => e.code === 11000)) {
          throw insertErr;
        }
      }
      progressRecords = await TeamProgress.find({ teamId }).lean();
    } else {
      // Ensure any newly published checkpoints exist in progress table as locked
      const existingCpIds = new Set(progressRecords.map((p) => p.checkpointId.toString()));
      const missingCheckpoints = publishedCheckpoints.filter(
        (cp) => !existingCpIds.has(cp._id.toString())
      );

      if (missingCheckpoints.length > 0) {
        const newRecords = missingCheckpoints.map((cp) => ({
          teamId,
          checkpointId: cp._id,
          status: 'locked' as const,
          unlockedAt: null,
          completedAt: null,
          hintsUnlocked: [],
          penaltyPointsIncurred: 0,
          pointsAwarded: 0,
          submittedAnswer: null,
          attemptsCount: 0,
        }));
        await TeamProgress.insertMany(newRecords);
        progressRecords = await TeamProgress.find({ teamId }).lean();
      }
    }

    const progressMap = new Map(
      progressRecords.map((p) => [p.checkpointId.toString(), p])
    );

    // Sort checkpoints by team-specific routeOrder if assigned, otherwise global orderIndex
    const orderedCheckpoints = [...publishedCheckpoints].sort((a, b) => {
      const orderA = progressMap.get(a._id.toString())?.routeOrder ?? a.orderIndex;
      const orderB = progressMap.get(b._id.toString())?.routeOrder ?? b.orderIndex;
      return orderA - orderB;
    });

    // Build the team-visible checkpoint representation
    let completedCount = 0;
    let currentCheckpoint: Record<string, unknown> | null = null;

    const formattedCheckpoints = orderedCheckpoints.map((cp) => {
      const progress = progressMap.get(cp._id.toString());
      const status = progress ? progress.status : 'locked';
      const effectiveOrder = progress?.routeOrder ?? cp.orderIndex;

      if (status === 'completed') {
        completedCount++;
      }

      const isCheckedIn = Boolean(progress?.isStationCheckedIn);
      const concealDestination = Boolean(cp.crypticClue) && !isCheckedIn && status !== 'completed';

      if (status === 'unlocked' && !currentCheckpoint) {
        currentCheckpoint = {
          _id: cp._id,
          code: concealDestination ? 'ENCRYPTED' : cp.code,
          title: concealDestination ? 'Encrypted Destination' : cp.title,
          description: concealDestination ? '' : cp.description || '',
          zoneName: concealDestination ? '' : cp.zoneName || '',
          nameShardLetters:
            (team?.routeGroup && cp.fragmentLettersByGroup?.[team.routeGroup]) ||
            cp.nameShardLetters ||
            '',
          timeCapMinutes: cp.timeCapMinutes ?? 8,
          crypticClue: cp.crypticClue || '',
          destinationHintAvailable: Boolean(cp.destinationHints?.hint1),
          destinationHintUnlocked: Boolean(progress?.destinationHintUnlocked),
          destinationHintClue: progress?.destinationHintUnlocked
            ? cp.destinationHints?.hint1 || ''
            : undefined,
          destinationHintPenalty: 30,
          orderIndex: effectiveOrder,
          points: cp.points,
          type: cp.type,
          locationClue: concealDestination ? '' : cp.locationClue,
          isStationCheckedIn: isCheckedIn,
          checkedInAt: progress?.checkedInAt || null,
          unlockedAt: progress?.unlockedAt || null,
          penaltyPointsIncurred: progress?.penaltyPointsIncurred || 0,
          wrongAttemptsCount: progress?.wrongAttemptsCount || 0,
          hintsUnlocked: progress?.hintsUnlocked || [],
        };
      }

      if (status === 'locked') {
        // Locked checkpoints only expose safe teaser data
        return {
          _id: cp._id,
          code: cp.crypticClue ? 'ENCRYPTED' : cp.code,
          title: cp.crypticClue ? 'Encrypted Destination' : cp.title,
          zoneName: cp.crypticClue ? '' : cp.zoneName || '',
          orderIndex: effectiveOrder,
          points: cp.points,
          type: cp.type,
          status: 'locked',
        };
      }

      // Unlocked or completed: full information available (unless awaiting check-in)
      const shardLetter =
        (team?.routeGroup && cp.fragmentLettersByGroup?.[team.routeGroup]) ||
        cp.nameShardLetters ||
        '';

      return {
        _id: cp._id,
        code: concealDestination ? 'ENCRYPTED' : cp.code,
        title: concealDestination ? 'Encrypted Destination' : cp.title,
        zoneName: concealDestination ? '' : cp.zoneName || '',
        nameShardLetters: shardLetter,
        storyShardTitle: status === 'completed' ? cp.storyShardTitle || '' : '',
        storyShardQuote: status === 'completed' ? cp.storyShardQuote || '' : '',
        timeCapMinutes: cp.timeCapMinutes ?? 8,
        crypticClue: cp.crypticClue || '',
        description: concealDestination ? '' : cp.description,
        locationClue: concealDestination ? '' : cp.locationClue,
        orderIndex: effectiveOrder,
        points: cp.points,
        type: cp.type,
        status,
        isStationCheckedIn: progress?.isStationCheckedIn || false,
        checkedInAt: progress?.checkedInAt || null,
        emergencyDecrypted: progress?.emergencyDecrypted || false,
        bonusQuizCompleted: progress?.bonusQuizCompleted || false,
        pointsAwarded: progress?.pointsAwarded || 0,
        penaltyPointsIncurred: progress?.penaltyPointsIncurred || 0,
        unlockedAt: progress?.unlockedAt || null,
        completedAt: progress?.completedAt || null,
      };
    });

    // Collect unlocked name shards from completed stations (ordered by stationNumber 1..6)
    const nameShards: {
      stationOrder: number;
      stationNumber: number;
      letters: string;
      title?: string;
      quote?: string;
    }[] = [];
    orderedCheckpoints.forEach((cp) => {
      const progress = progressMap.get(cp._id.toString());
      const letter =
        (team?.routeGroup && cp.fragmentLettersByGroup?.[team.routeGroup]) ||
        cp.nameShardLetters ||
        '';
      if (progress && progress.status === 'completed' && (letter || cp.storyShardQuote)) {
        nameShards.push({
          stationOrder: cp.orderIndex,
          stationNumber: cp.orderIndex + 1,
          letters: letter,
          title: cp.storyShardTitle || '',
          quote: cp.storyShardQuote || '',
        });
      }
    });
    nameShards.sort((a, b) => a.stationNumber - b.stationNumber);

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

    const allStationsCompleted =
      publishedCheckpoints.length > 0 && completedCount >= publishedCheckpoints.length;

    res.status(200).json({
      success: true,
      data: {
        summary: {
          routeGroup: team?.routeGroup ?? null,
          eventEndsAt,
          totalCheckpoints: publishedCheckpoints.length,
          completedCheckpoints: completedCount,
          currentCheckpoint,
          unlockedNameShards: nameShards,
          score: team?.score ?? 0,
          finalTerminal: {
            isUnlocked: allStationsCompleted,
            finalCheckedIn: Boolean(team?.finalTerminal?.finalCheckedIn),
            hint1Unlocked: Boolean(team?.finalTerminal?.hint1Unlocked),
            hint2Unlocked: Boolean(team?.finalTerminal?.hint2Unlocked),
            hint1Clue: team?.finalTerminal?.hint1Unlocked
              ? 'Check the official CIPHERX invitation email sent by Assistant Director-2 Student Welfare on 20 November (look at the International Morse code).'
              : undefined,
            hint2Clue: team?.finalTerminal?.hint2Unlocked
              ? 'You will find the final location hidden inside the International Morse code in that email.'
              : undefined,
            keywordVerified: Boolean(team?.finalTerminal?.keywordVerified),
            stage2Verified: Boolean(team?.finalTerminal?.stage2Verified),
            stage2Key:
              team?.finalTerminal?.finalCheckedIn &&
              team?.finalTerminal?.keywordVerified &&
              team?.finalTerminal?.stage2Verified &&
              team?.routeGroup
                ? GROUP_STAGE2_KEYS[team.routeGroup] || ''
                : '',
            solved: Boolean(team?.finalTerminal?.solved),
            pointsAwarded: team?.finalTerminal?.pointsAwarded ?? 0,
            finishRank: team?.finalTerminal?.finishRank ?? null,
            ciphertext:
              team?.finalTerminal?.finalCheckedIn &&
              team?.finalTerminal?.keywordVerified &&
              team?.finalTerminal?.stage2Verified &&
              team?.routeGroup
                ? GROUP_CIPHERTEXTS[team.routeGroup] || ''
                : '',
            emailTwistPrompt:
              'All 6 black-box shards recovered! Flight VX1998’s final boarding gate is waiting where your journey first began—before you ever logged in. Look back at how you were officially summoned.',
          },
        },
        checkpoints: formattedCheckpoints,
      },
    });
  } catch (error) {
    next(error);
  }
};

function resolveHintClue(clue: string, metadata?: Record<string, unknown> | null): string {
  if (!clue || !metadata) return clue;
  const morse = typeof metadata.morse === 'string' ? metadata.morse : '';
  return clue.replace('{VARIANT_MORSE}', morse);
}

export const getTeamCheckpointDetails = async (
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
        error: { code: 'NOT_FOUND', message: 'Checkpoint not found or not published' },
      });
      return;
    }

    const progress = await TeamProgress.findOne({ teamId, checkpointId: id });
    const isUnlockedOrDone = progress && (progress.status === 'unlocked' || progress.status === 'completed');

    if (!isUnlockedOrDone) {
      res.status(403).json({
        success: false,
        error: {
          code: 'CHECKPOINT_LOCKED',
          message: 'This checkpoint is currently locked. Complete the preceding checkpoints first.',
        },
      });
      return;
    }

    // Fetch puzzles for this checkpoint (puzzles.toJSON() strictly hides acceptedAnswers)
    const team = await Team.findById(teamId).select('routeGroup').lean();
    const puzzles = await Puzzle.find({ checkpointId: id }).sort({ orderIndex: 1, createdAt: 1 });
    const unlockedHintNums = new Set(progress.hintsUnlocked || []);

    // Sanitize hints & resolve group-specific puzzle variant if configured
    const sanitizedPuzzles = puzzles.map((p) => {
      const pJson = p.toJSON() as unknown as Record<string, unknown>;
      const variant =
        p.groupVariants && team?.routeGroup ? p.groupVariants[team.routeGroup] : undefined;
      delete pJson.groupVariants;

      const sanitizedHints = (p.hints || []).map((h) => ({
        hintNumber: h.hintNumber,
        penaltyPoints: h.penaltyPoints,
        clue: unlockedHintNums.has(h.hintNumber)
          ? resolveHintClue(h.clue, variant?.metadata as Record<string, unknown> | undefined)
          : undefined,
        isUnlocked: unlockedHintNums.has(h.hintNumber),
      }));

      return {
        ...pJson,
        prompt: variant?.prompt || (pJson.prompt as string),
        variantMetadata: variant?.metadata || null,
        hints: sanitizedHints,
      };
    });

    res.status(200).json({
      success: true,
      data: {
        checkpoint: {
          ...checkpoint.toJSON(),
          status: progress.status,
          isStationCheckedIn: progress.isStationCheckedIn || false,
          checkedInAt: progress.checkedInAt || null,
          pointsAwarded: progress.pointsAwarded || 0,
          penaltyPointsIncurred: progress.penaltyPointsIncurred || 0,
          hintsUnlocked: progress.hintsUnlocked || [],
          unlockedAt: progress.unlockedAt,
          completedAt: progress.completedAt,
        },
        puzzles: sanitizedPuzzles,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const submitCheckpointAnswer = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const teamId = new Types.ObjectId(req.session.user!.id);

    const parseResult = submitAnswerSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: parseResult.error.errors[0]?.message || 'Invalid input payload',
        },
      });
      return;
    }

    const { puzzleId, answer } = parseResult.data;

    // Verify checkpoint exists and is published
    const checkpoint = await Checkpoint.findOne({ _id: id, status: 'published' });
    if (!checkpoint) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Checkpoint not found or not published' },
      });
      return;
    }

    // Verify team progress state
    const progress = await TeamProgress.findOne({ teamId, checkpointId: id });
    if (!progress || progress.status === 'locked') {
      res.status(403).json({
        success: false,
        error: {
          code: 'CHECKPOINT_LOCKED',
          message: 'Cannot submit answers to a locked checkpoint.',
        },
      });
      return;
    }

    if (progress.status === 'completed') {
      res.status(400).json({
        success: false,
        error: {
          code: 'ALREADY_COMPLETED',
          message: 'This checkpoint has already been completed.',
        },
      });
      return;
    }

    // Fetch target puzzle including hidden accepted answers
    const puzzle = await Puzzle.findOne({ _id: puzzleId, checkpointId: id }).select('+acceptedAnswers');
    if (!puzzle) {
      res.status(404).json({
        success: false,
        error: { code: 'PUZZLE_NOT_FOUND', message: 'Puzzle not found for this checkpoint.' },
      });
      return;
    }

    if (puzzle.puzzleType === 'volunteer_verified') {
      res.status(400).json({
        success: false,
        error: {
          code: 'VOLUNTEER_VERIFICATION_REQUIRED',
          message: 'This station requires in-person verification by a volunteer.',
        },
      });
      return;
    }

    // Record submission attempt
    progress.attemptsCount = (progress.attemptsCount || 0) + 1;

    const team = await Team.findById(teamId).select('routeGroup').lean();
    const groupVariant =
      puzzle.groupVariants && team?.routeGroup ? puzzle.groupVariants[team.routeGroup] : undefined;
    const candidateAnswers = groupVariant?.acceptedAnswers || puzzle.acceptedAnswers || [];

    // Normalize candidate answer: trim, lowercase, collapse whitespace
    const normalizedInput = answer.trim().toLowerCase().replace(/\s+/g, ' ');

    const isCorrect = candidateAnswers.some((accepted) => {
      const normalizedAccepted = accepted.trim().toLowerCase().replace(/\s+/g, ' ');
      return normalizedAccepted === normalizedInput;
    });

    if (!isCorrect) {
      // Section 4.4: First 3 wrong answers are free, then -5 pts each
      progress.wrongAttemptsCount = (progress.wrongAttemptsCount || 0) + 1;
      const incurred = progress.wrongAttemptsCount > 3 ? 5 : 0;
      if (incurred > 0) {
        progress.penaltyPointsIncurred = (progress.penaltyPointsIncurred || 0) + incurred;
      }
      await progress.save();
      res.status(400).json({
        success: false,
        error: {
          code: 'INCORRECT_ANSWER',
          message:
            incurred > 0
              ? 'Incorrect answer (-5 pts penalty). Check your clues and try again!'
              : `Incorrect answer (free attempt ${progress.wrongAttemptsCount}/3). Check your clues and try again!`,
        },
      });
      return;
    }

    // Section 4.5 Speed Bonus: +50 (<=3m), +35 (<=5m), +20 (<=cap), else 0
    const penalty = progress.penaltyPointsIncurred || 0;
    const startRef = progress.checkedInAt || progress.unlockedAt;
    const elapsedSeconds = startRef
      ? (Date.now() - new Date(startRef).getTime()) / 1000
      : 9999;
    const capSeconds = (checkpoint.timeCapMinutes || 8) * 60;

    let speedBonus = 0;
    if (elapsedSeconds <= 180) {
      speedBonus = 50;
    } else if (elapsedSeconds <= 300) {
      speedBonus = 35;
    } else if (elapsedSeconds <= capSeconds) {
      speedBonus = 20;
    }

    const netPoints = Math.max(0, checkpoint.points - penalty + speedBonus);
    const triggerBonusQuiz =
      elapsedSeconds <= 180 && Boolean(team?.routeGroup) && !progress.bonusQuizCompleted;

    const updatedProgress = await TeamProgress.findOneAndUpdate(
      { _id: progress._id, status: 'unlocked' },
      {
        $set: {
          status: 'completed',
          completedAt: new Date(),
          pointsAwarded: netPoints,
          submittedAnswer: answer.trim(),
        },
      },
      { new: true }
    );

    if (!updatedProgress) {
      res.status(400).json({
        success: false,
        error: {
          code: 'ALREADY_COMPLETED',
          message: 'This checkpoint was already completed.',
        },
      });
      return;
    }

    // Increment Team total score (only once, guarded by atomic transition above)
    await Team.findByIdAndUpdate(teamId, { $inc: { score: netPoints } });

    // Unlock next checkpoint: if team has a Latin-square route, only advance along routeOrder;
    // never fall back to global orderIndex once all routed stations are completed.
    let nextCheckpoint = null;
    const hasRoutedPlan = Boolean(
      await TeamProgress.exists({ teamId, routeOrder: { $ne: null } })
    );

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
        {
          $set: {
            status: 'unlocked',
            unlockedAt: new Date(),
          },
        },
        { upsert: !hasRoutedPlan }
      );
    }

    const totalPublished = await Checkpoint.countDocuments({ status: 'published' });
    const totalCompleted = await TeamProgress.countDocuments({ teamId, status: 'completed' });
    const isEventComplete = totalCompleted >= totalPublished;

    res.status(200).json({
      success: true,
      data: {
        correct: true,
        message: 'Checkpoint successfully solved and cleared!',
        pointsAwarded: netPoints,
        speedBonus,
        triggerBonusQuiz,
        rewardShard: {
          stationNumber: checkpoint.orderIndex + 1,
          title: checkpoint.storyShardTitle || '',
          quote: checkpoint.storyShardQuote || '',
          letter:
            (team?.routeGroup && checkpoint.fragmentLettersByGroup?.[team.routeGroup]) ||
            checkpoint.nameShardLetters ||
            '',
        },
        isEventComplete,
        nextCheckpoint: nextCheckpoint
          ? {
              _id: nextCheckpoint._id,
              code: nextCheckpoint.code,
              title: nextCheckpoint.title,
              orderIndex: nextCheckpoint.orderIndex,
              locationClue: nextCheckpoint.locationClue,
              points: nextCheckpoint.points,
              type: nextCheckpoint.type,
            }
          : null,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const unlockHint = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const teamId = new Types.ObjectId(req.session.user!.id);

    const parseResult = unlockHintSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: parseResult.error.errors[0]?.message || 'Invalid input payload',
        },
      });
      return;
    }

    const { puzzleId, hintNumber } = parseResult.data;

    // Verify checkpoint is unlocked
    const checkpoint = await Checkpoint.findOne({ _id: id, status: 'published' });
    if (!checkpoint) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Checkpoint not found' },
      });
      return;
    }

    const progress = await TeamProgress.findOne({ teamId, checkpointId: id });
    if (!progress || progress.status !== 'unlocked') {
      res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Can only unlock hints for currently active, unlocked checkpoints.',
        },
      });
      return;
    }

    const puzzle = await Puzzle.findOne({ _id: puzzleId, checkpointId: id });
    if (!puzzle) {
      res.status(404).json({
        success: false,
        error: { code: 'PUZZLE_NOT_FOUND', message: 'Puzzle not found' },
      });
      return;
    }

    const targetHint = (puzzle.hints || []).find((h) => h.hintNumber === hintNumber);
    if (!targetHint) {
      res.status(404).json({
        success: false,
        error: { code: 'HINT_NOT_FOUND', message: `Hint #${hintNumber} not found for this puzzle` },
      });
      return;
    }

    const team = await Team.findById(teamId).select('routeGroup').lean();
    const variant =
      puzzle.groupVariants && team?.routeGroup ? puzzle.groupVariants[team.routeGroup] : undefined;
    const resolvedClue = resolveHintClue(
      targetHint.clue,
      variant?.metadata as Record<string, unknown> | undefined
    );

    // Check if already unlocked
    if (progress.hintsUnlocked.includes(hintNumber)) {
      res.status(200).json({
        success: true,
        data: {
          hintNumber,
          clue: resolvedClue,
          penaltyPoints: targetHint.penaltyPoints,
          alreadyUnlocked: true,
          totalPenalty: progress.penaltyPointsIncurred,
        },
      });
      return;
    }

    // Unlock new hint and apply penalty
    progress.hintsUnlocked.push(hintNumber);
    progress.penaltyPointsIncurred = (progress.penaltyPointsIncurred || 0) + targetHint.penaltyPoints;
    await progress.save();

    res.status(200).json({
      success: true,
      data: {
        hintNumber,
        clue: resolvedClue,
        penaltyPoints: targetHint.penaltyPoints,
        alreadyUnlocked: false,
        totalPenalty: progress.penaltyPointsIncurred,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const unlockDestinationHint = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const teamId = new Types.ObjectId(req.session.user!.id);
    const DESTINATION_HINT_PENALTY = 30;

    const checkpoint = await Checkpoint.findOne({ _id: id, status: 'published' });
    if (!checkpoint) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Checkpoint not found' },
      });
      return;
    }

    const progress = await TeamProgress.findOne({ teamId, checkpointId: id });
    if (!progress || progress.status !== 'unlocked') {
      res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Can only unlock destination clue for your currently active destination.',
        },
      });
      return;
    }

    const clue = checkpoint.destinationHints?.hint1 || '';
    if (!clue) {
      res.status(404).json({
        success: false,
        error: { code: 'HINT_NOT_FOUND', message: 'No destination clue configured for this station.' },
      });
      return;
    }

    if (progress.destinationHintUnlocked) {
      res.status(200).json({
        success: true,
        data: {
          clue,
          penaltyPoints: DESTINATION_HINT_PENALTY,
          alreadyUnlocked: true,
          totalPenalty: progress.penaltyPointsIncurred,
        },
      });
      return;
    }

    progress.destinationHintUnlocked = true;
    progress.penaltyPointsIncurred =
      (progress.penaltyPointsIncurred || 0) + DESTINATION_HINT_PENALTY;
    await progress.save();

    res.status(200).json({
      success: true,
      data: {
        clue,
        penaltyPoints: DESTINATION_HINT_PENALTY,
        alreadyUnlocked: false,
        totalPenalty: progress.penaltyPointsIncurred,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const checkinCheckpoint = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const teamId = new Types.ObjectId(req.session.user!.id);

    const parseResult = checkinSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: parseResult.error.errors[0]?.message || 'Invalid QR check-in payload',
        },
      });
      return;
    }

    const { qrPayload } = parseResult.data;

    // Verify checkpoint exists and is published
    const checkpoint = await Checkpoint.findOne({ _id: id, status: 'published' });
    if (!checkpoint) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Checkpoint not found' },
      });
      return;
    }

    const progress = await TeamProgress.findOne({ teamId, checkpointId: id });
    if (!progress || progress.status === 'locked') {
      res.status(403).json({
        success: false,
        error: {
          code: 'CHECKPOINT_LOCKED',
          message: 'Cannot check into a locked checkpoint. Clear previous stations first.',
        },
      });
      return;
    }

    // Strict non-guessable QR matching: when qrToken is set, require exact qrToken only
    const cleanPayload = qrPayload.trim().toUpperCase();
    const token = (checkpoint.qrToken || '').trim().toUpperCase();
    const validCodes = token
      ? [token]
      : [
          checkpoint.code.toUpperCase(),
          `FLIGHT12X-${checkpoint.code.toUpperCase()}`,
          `ZONE-${checkpoint.code.toUpperCase()}`,
          checkpoint._id.toString().toUpperCase(),
        ];

    const isMatch = validCodes.includes(cleanPayload);

    if (!isMatch) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_STATION_QR',
          message:
            'Wrong Case Plate! This location does not match your current cryptic clue. Check your clue and try another station.',
        },
      });
      return;
    }

    progress.isStationCheckedIn = true;
    progress.checkedInAt = new Date();
    await progress.save();

    res.status(200).json({
      success: true,
      data: {
        verified: true,
        checkpointId: checkpoint._id,
        code: checkpoint.code,
        title: checkpoint.title,
        zoneName: checkpoint.zoneName || checkpoint.title,
        message: `Station Plate Verified! You have reached ${checkpoint.title}. Presenting your puzzle now...`,
      },
    });
  } catch (error) {
    next(error);
  }
};

