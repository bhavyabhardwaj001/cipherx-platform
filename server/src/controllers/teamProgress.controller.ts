import type { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import { Checkpoint, Puzzle, TeamProgress, type ITeamProgress } from '../models/index.js';

export const getTeamCheckpoints = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const teamId = new Types.ObjectId(req.session.user!.id);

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
          },
          checkpoints: [],
        },
      });
      return;
    }

    // Retrieve or initialize progress records for this team
    let progressRecords = await TeamProgress.find({ teamId }).lean();

    if (progressRecords.length === 0) {
      // Initialize team progress: unlock the first checkpoint, lock the rest
      const initialRecords = publishedCheckpoints.map((cp, idx) => ({
        teamId,
        checkpointId: cp._id,
        status: idx === 0 ? ('unlocked' as const) : ('locked' as const),
        unlockedAt: idx === 0 ? new Date() : null,
        completedAt: null,
        hintsUnlocked: [],
        penaltyPointsIncurred: 0,
      }));

      await TeamProgress.insertMany(initialRecords);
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
        }));
        await TeamProgress.insertMany(newRecords);
        progressRecords = await TeamProgress.find({ teamId }).lean();
      }
    }

    const progressMap = new Map(
      progressRecords.map((p) => [p.checkpointId.toString(), p])
    );

    // Build the team-visible checkpoint representation
    let completedCount = 0;
    let currentCheckpoint: Record<string, unknown> | null = null;

    const formattedCheckpoints = publishedCheckpoints.map((cp) => {
      const progress = progressMap.get(cp._id.toString());
      const status = progress ? progress.status : 'locked';

      if (status === 'completed') {
        completedCount++;
      }

      if (status === 'unlocked' && !currentCheckpoint) {
        currentCheckpoint = {
          _id: cp._id,
          code: cp.code,
          title: cp.title,
          orderIndex: cp.orderIndex,
          points: cp.points,
          type: cp.type,
          locationClue: cp.locationClue,
        };
      }

      if (status === 'locked') {
        // Locked checkpoints only expose safe teaser data
        return {
          _id: cp._id,
          code: cp.code,
          title: cp.title,
          orderIndex: cp.orderIndex,
          points: cp.points,
          type: cp.type,
          status: 'locked',
        };
      }

      // Unlocked or completed: full information available
      return {
        _id: cp._id,
        code: cp.code,
        title: cp.title,
        description: cp.description,
        locationClue: cp.locationClue,
        orderIndex: cp.orderIndex,
        points: cp.points,
        type: cp.type,
        status,
        unlockedAt: progress?.unlockedAt || null,
        completedAt: progress?.completedAt || null,
      };
    });

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalCheckpoints: publishedCheckpoints.length,
          completedCheckpoints: completedCount,
          currentCheckpoint,
        },
        checkpoints: formattedCheckpoints,
      },
    });
  } catch (error) {
    next(error);
  }
};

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
    const puzzles = await Puzzle.find({ checkpointId: id }).sort({ orderIndex: 1, createdAt: 1 });

    res.status(200).json({
      success: true,
      data: {
        checkpoint: {
          ...checkpoint.toJSON(),
          status: progress.status,
          unlockedAt: progress.unlockedAt,
          completedAt: progress.completedAt,
        },
        puzzles: puzzles.map((p) => p.toJSON()),
      },
    });
  } catch (error) {
    next(error);
  }
};
