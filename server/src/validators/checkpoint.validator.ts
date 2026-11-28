import { z } from 'zod';

export const createCheckpointSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, 'Checkpoint code must be at least 2 characters')
    .max(30, 'Checkpoint code cannot exceed 30 characters')
    .regex(/^[A-Za-z0-9_-]+$/, 'Checkpoint code may only contain letters, numbers, hyphens, and underscores'),
  title: z
    .string()
    .trim()
    .min(2, 'Checkpoint title must be at least 2 characters')
    .max(120, 'Checkpoint title cannot exceed 120 characters'),
  description: z
    .string()
    .trim()
    .min(1, 'Description is required')
    .max(2000, 'Description cannot exceed 2000 characters'),
  locationClue: z
    .string()
    .trim()
    .max(500, 'Location clue cannot exceed 500 characters')
    .optional()
    .default(''),
  zoneName: z.string().trim().max(100).optional().default(''),
  qrToken: z.string().trim().max(100).optional().default(''),
  nameShardLetters: z.string().trim().max(12).optional().default(''),
  orderIndex: z.number().int('Order index must be an integer').min(0).optional().default(0),
  points: z.number().int('Points must be an integer').min(0).optional().default(100),
  status: z.enum(['draft', 'published', 'archived']).optional().default('draft'),
  type: z.enum(['puzzle', 'physical_task']).optional().default('puzzle'),
  prerequisites: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid prerequisite ID')).optional().default([]),
});

export const updateCheckpointSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2)
    .max(30)
    .regex(/^[A-Za-z0-9_-]+$/)
    .optional(),
  title: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().min(1).max(2000).optional(),
  locationClue: z.string().trim().max(500).optional(),
  zoneName: z.string().trim().max(100).optional(),
  qrToken: z.string().trim().max(100).optional(),
  nameShardLetters: z.string().trim().max(12).optional(),
  orderIndex: z.number().int().min(0).optional(),
  points: z.number().int().min(0).optional(),
  status: z.enum(['draft', 'published', 'archived']).optional(),
  type: z.enum(['puzzle', 'physical_task']).optional(),
  prerequisites: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/)).optional(),
});

export const createPuzzleSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Puzzle title must be at least 2 characters')
    .max(120, 'Puzzle title cannot exceed 120 characters'),
  prompt: z
    .string()
    .trim()
    .min(1, 'Puzzle prompt is required')
    .max(5000, 'Puzzle prompt cannot exceed 5000 characters'),
  puzzleType: z.enum(['text_input', 'multiple_choice', 'volunteer_verified']).optional().default('text_input'),
  options: z.array(z.string().trim()).optional().default([]),
  acceptedAnswers: z.array(z.string().trim().min(1)).optional().default([]),
  hints: z
    .array(
      z.object({
        hintNumber: z.number().int().min(1),
        clue: z.string().trim().min(1).max(1000),
        penaltyPoints: z.number().int().min(0).default(10),
      })
    )
    .optional()
    .default([]),
  orderIndex: z.number().int().min(0).optional().default(0),
});

export const updatePuzzleSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  prompt: z.string().trim().min(1).max(5000).optional(),
  puzzleType: z.enum(['text_input', 'multiple_choice', 'volunteer_verified']).optional(),
  options: z.array(z.string().trim()).optional(),
  acceptedAnswers: z.array(z.string().trim().min(1)).optional(),
  hints: z
    .array(
      z.object({
        hintNumber: z.number().int().min(1),
        clue: z.string().trim().min(1).max(1000),
        penaltyPoints: z.number().int().min(0),
      })
    )
    .optional(),
  orderIndex: z.number().int().min(0).optional(),
});

export type CreateCheckpointInput = z.infer<typeof createCheckpointSchema>;
export type UpdateCheckpointInput = z.infer<typeof updateCheckpointSchema>;
export type CreatePuzzleInput = z.infer<typeof createPuzzleSchema>;
export type UpdatePuzzleInput = z.infer<typeof updatePuzzleSchema>;

export const submitAnswerSchema = z.object({
  puzzleId: z.string().trim().min(1, 'Puzzle ID is required'),
  answer: z.string().trim().min(1, 'Answer is required').max(1000, 'Answer cannot exceed 1000 characters'),
});

export const unlockHintSchema = z.object({
  puzzleId: z.string().trim().min(1, 'Puzzle ID is required'),
  hintNumber: z.number().int().min(1, 'Hint number must be a positive integer'),
});

export const checkinSchema = z.object({
  qrPayload: z.string().trim().min(1, 'QR payload or station verification code is required').max(200),
});

export type SubmitAnswerInput = z.infer<typeof submitAnswerSchema>;
export type UnlockHintInput = z.infer<typeof unlockHintSchema>;
export type CheckinInput = z.infer<typeof checkinSchema>;
