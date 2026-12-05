import { Schema, model, type Model, type Types } from 'mongoose';

export type ProgressStatus = 'locked' | 'unlocked' | 'completed' | 'skipped';

export interface ITeamProgress {
  teamId: Types.ObjectId;
  checkpointId: Types.ObjectId;
  routeOrder?: number | null;
  status: ProgressStatus;
  unlockedAt: Date | null;
  completedAt: Date | null;
  isStationCheckedIn: boolean;
  checkedInAt: Date | null;
  destinationHintUnlocked?: boolean;
  hintsUnlocked: number[];
  penaltyPointsIncurred: number;
  pointsAwarded: number;
  submittedAnswer: string | null;
  attemptsCount: number;
  wrongAttemptsCount?: number;
  emergencyDecrypted?: boolean;
  bonusQuizCompleted?: boolean;
  bonusQuizPoints?: number;
  createdAt: Date;
  updatedAt: Date;
}

export type TeamProgressModel = Model<ITeamProgress>;

const teamProgressSchema = new Schema<ITeamProgress, TeamProgressModel>(
  {
    teamId: {
      type: Schema.Types.ObjectId,
      ref: 'Team',
      required: [true, 'Team reference is required'],
      index: true,
    },
    checkpointId: {
      type: Schema.Types.ObjectId,
      ref: 'Checkpoint',
      required: [true, 'Checkpoint reference is required'],
      index: true,
    },
    routeOrder: {
      type: Number,
      default: null,
    },
    status: {
      type: String,
      enum: {
        values: ['locked', 'unlocked', 'completed', 'skipped'],
        message: 'Invalid progress status',
      },
      default: 'locked',
      index: true,
    },
    unlockedAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    isStationCheckedIn: {
      type: Boolean,
      default: false,
    },
    checkedInAt: {
      type: Date,
      default: null,
    },
    destinationHintUnlocked: {
      type: Boolean,
      default: false,
    },
    hintsUnlocked: {
      type: [Number],
      default: [],
    },
    penaltyPointsIncurred: {
      type: Number,
      default: 0,
      min: 0,
    },
    pointsAwarded: {
      type: Number,
      default: 0,
      min: 0,
    },
    submittedAnswer: {
      type: String,
      default: null,
      trim: true,
    },
    attemptsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    wrongAttemptsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    emergencyDecrypted: {
      type: Boolean,
      default: false,
    },
    bonusQuizCompleted: {
      type: Boolean,
      default: false,
    },
    bonusQuizPoints: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Compound unique index ensuring one progress document per team per checkpoint
teamProgressSchema.index({ teamId: 1, checkpointId: 1 }, { unique: true });

export const TeamProgress = model<ITeamProgress, TeamProgressModel>(
  'TeamProgress',
  teamProgressSchema,
  'teamProgress'
);
