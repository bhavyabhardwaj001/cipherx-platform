import type { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import { Checkpoint, Puzzle, TeamProgress } from '../models/index.js';
import {
  createCheckpointSchema,
  updateCheckpointSchema,
  createPuzzleSchema,
  updatePuzzleSchema,
} from '../validators/checkpoint.validator.js';

export const listCheckpoints = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const checkpoints = await Checkpoint.find()
      .sort({ orderIndex: 1, createdAt: 1 })
      .populate('prerequisites', 'code title');

    // Count puzzles per checkpoint
    const puzzleCounts = await Puzzle.aggregate([
      { $group: { _id: '$checkpointId', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(puzzleCounts.map((p) => [p._id.toString(), p.count]));

    const checkpointsWithCount = checkpoints.map((cp) => {
      const json = cp.toJSON();
      return {
        ...json,
        puzzleCount: countMap.get(cp._id.toString()) || 0,
      };
    });

    res.status(200).json({
      success: true,
      data: { checkpoints: checkpointsWithCount },
    });
  } catch (error) {
    next(error);
  }
};

export const getCheckpoint = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const checkpoint = await Checkpoint.findById(id).populate('prerequisites', 'code title');
    if (!checkpoint) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Checkpoint not found' },
      });
      return;
    }

    // Include acceptedAnswers for admin view
    const puzzles = await Puzzle.find({ checkpointId: id })
      .select('+acceptedAnswers')
      .sort({ orderIndex: 1, createdAt: 1 });

    res.status(200).json({
      success: true,
      data: {
        checkpoint,
        puzzles,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const createCheckpoint = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed = createCheckpointSchema.parse(req.body);
    const normalizedCode = parsed.code.toUpperCase();

    const existing = await Checkpoint.findOne({ code: normalizedCode });
    if (existing) {
      res.status(409).json({
        success: false,
        error: {
          code: 'DUPLICATE_CHECKPOINT_CODE',
          message: `Checkpoint with code '${normalizedCode}' already exists`,
        },
      });
      return;
    }

    const checkpoint = await Checkpoint.create({
      ...parsed,
      code: normalizedCode,
      createdBy: req.session.user?.id || null,
    });

    res.status(201).json({
      success: true,
      data: { checkpoint },
    });
  } catch (error) {
    next(error);
  }
};

export const updateCheckpoint = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const parsed = updateCheckpointSchema.parse(req.body);

    if (parsed.code) {
      parsed.code = parsed.code.toUpperCase();
      const existing = await Checkpoint.findOne({ code: parsed.code, _id: { $ne: id } });
      if (existing) {
        res.status(409).json({
          success: false,
          error: {
            code: 'DUPLICATE_CHECKPOINT_CODE',
            message: `Checkpoint with code '${parsed.code}' already exists`,
          },
        });
        return;
      }
    }

    const updated = await Checkpoint.findByIdAndUpdate(id, parsed, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Checkpoint not found' },
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: { checkpoint: updated },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCheckpoint = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const checkpoint = await Checkpoint.findById(id);
    if (!checkpoint) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Checkpoint not found' },
      });
      return;
    }

    // Check if progress exists
    const progressCount = await TeamProgress.countDocuments({ checkpointId: id });
    if (progressCount > 0) {
      // Soft archive if teams have progress
      checkpoint.status = 'archived';
      await checkpoint.save();
      res.status(200).json({
        success: true,
        data: {
          checkpoint,
          message: 'Checkpoint archived because active team progress exists',
        },
      });
      return;
    }

    // Delete associated puzzles and checkpoint
    await Puzzle.deleteMany({ checkpointId: id });
    await Checkpoint.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      data: { message: 'Checkpoint and associated puzzles deleted successfully' },
    });
  } catch (error) {
    next(error);
  }
};

export const createPuzzle = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const checkpointId = req.params.id as string;
    const checkpoint = await Checkpoint.findById(checkpointId);
    if (!checkpoint) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Checkpoint not found' },
      });
      return;
    }

    const parsed = createPuzzleSchema.parse(req.body);
    const normalizedAnswers = parsed.acceptedAnswers.map((a) => a.trim().toUpperCase());

    const puzzleDoc = new Puzzle({
      ...parsed,
      checkpointId: new Types.ObjectId(checkpointId),
      acceptedAnswers: normalizedAnswers,
    });
    await puzzleDoc.save();

    res.status(201).json({
      success: true,
      data: {
        puzzle: {
          ...puzzleDoc.toJSON(),
          acceptedAnswers: normalizedAnswers, // returned for admin confirmation
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updatePuzzle = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { puzzleId } = req.params;
    const parsed = updatePuzzleSchema.parse(req.body);

    const updatePayload: Record<string, unknown> = { ...parsed };
    if (parsed.acceptedAnswers) {
      updatePayload.acceptedAnswers = parsed.acceptedAnswers.map((a) => a.trim().toUpperCase());
    }

    const updated = await Puzzle.findByIdAndUpdate(puzzleId, updatePayload, {
      new: true,
      runValidators: true,
    }).select('+acceptedAnswers');

    if (!updated) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Puzzle not found' },
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        puzzle: {
          ...updated.toJSON(),
          acceptedAnswers: updated.acceptedAnswers,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const deletePuzzle = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { puzzleId } = req.params;
    const deleted = await Puzzle.findByIdAndDelete(puzzleId);
    if (!deleted) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Puzzle not found' },
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: { message: 'Puzzle deleted successfully' },
    });
  } catch (error) {
    next(error);
  }
};
