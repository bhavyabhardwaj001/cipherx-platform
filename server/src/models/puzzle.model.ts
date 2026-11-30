import { Schema, model, type Model, type Types } from 'mongoose';

export type PuzzleType = 'text_input' | 'multiple_choice' | 'volunteer_verified';

export interface IPuzzleHint {
  hintNumber: number;
  clue: string;
  penaltyPoints: number;
}

export interface IGroupPuzzleVariant {
  prompt: string;
  acceptedAnswers: string[];
  metadata?: Record<string, unknown>;
}

export interface IPuzzle {
  checkpointId: Types.ObjectId;
  title: string;
  prompt: string;
  puzzleType: PuzzleType;
  options: string[];
  acceptedAnswers: string[];
  groupVariants?: Record<string, IGroupPuzzleVariant>;
  hints: IPuzzleHint[];
  orderIndex: number;
  createdAt: Date;
  updatedAt: Date;
}

export type PuzzleModel = Model<IPuzzle>;

const hintSchema = new Schema<IPuzzleHint>(
  {
    hintNumber: {
      type: Number,
      required: true,
      min: 1,
    },
    clue: {
      type: String,
      required: true,
      trim: true,
      maxlength: [1000, 'Hint clue cannot exceed 1000 characters'],
    },
    penaltyPoints: {
      type: Number,
      required: true,
      default: 10,
      min: 0,
    },
  },
  { _id: false }
);

const puzzleSchema = new Schema<IPuzzle, PuzzleModel>(
  {
    checkpointId: {
      type: Schema.Types.ObjectId,
      ref: 'Checkpoint',
      required: [true, 'Checkpoint reference is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Puzzle title is required'],
      trim: true,
      minlength: [2, 'Puzzle title must be at least 2 characters'],
      maxlength: [120, 'Puzzle title cannot exceed 120 characters'],
    },
    prompt: {
      type: String,
      required: [true, 'Puzzle prompt is required'],
      trim: true,
      maxlength: [5000, 'Puzzle prompt cannot exceed 5000 characters'],
    },
    puzzleType: {
      type: String,
      enum: {
        values: ['text_input', 'multiple_choice', 'volunteer_verified'],
        message: 'Invalid puzzle type',
      },
      default: 'text_input',
    },
    options: {
      type: [String],
      default: [],
    },
    acceptedAnswers: {
      type: [String],
      default: [],
      select: false, // Hidden by default in queries
    },
    groupVariants: {
      type: Schema.Types.Mixed,
      default: null,
    },
    hints: {
      type: [hintSchema],
      default: [],
    },
    orderIndex: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        delete ret.acceptedAnswers;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const Puzzle = model<IPuzzle, PuzzleModel>('Puzzle', puzzleSchema, 'puzzles');
