import { Schema, model, type Model, type Types } from 'mongoose';

export type CheckpointStatus = 'draft' | 'published' | 'archived';
export type CheckpointType = 'puzzle' | 'physical_task';

export interface ICheckpoint {
  code: string;
  title: string;
  description: string;
  locationClue?: string;
  zoneName?: string;
  qrToken?: string;
  nameShardLetters?: string;
  timeCapMinutes?: number;
  storyShardTitle?: string;
  storyShardQuote?: string;
  fragmentLettersByGroup?: Record<string, string>;
  crypticClue?: string;
  destinationHints?: { hint1: string; hint2: string };
  orderIndex: number;
  points: number;
  status: CheckpointStatus;
  type: CheckpointType;
  prerequisites: Types.ObjectId[];
  createdBy?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

export type CheckpointModel = Model<ICheckpoint>;

const checkpointSchema = new Schema<ICheckpoint, CheckpointModel>(
  {
    code: {
      type: String,
      required: [true, 'Checkpoint code is required'],
      unique: true,
      trim: true,
      uppercase: true,
      minlength: [2, 'Checkpoint code must be at least 2 characters'],
      maxlength: [30, 'Checkpoint code cannot exceed 30 characters'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Checkpoint title is required'],
      trim: true,
      minlength: [2, 'Checkpoint title must be at least 2 characters'],
      maxlength: [120, 'Checkpoint title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Checkpoint description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    locationClue: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Location clue cannot exceed 500 characters'],
    },
    zoneName: {
      type: String,
      trim: true,
      default: '',
      maxlength: [100, 'Zone name cannot exceed 100 characters'],
    },
    qrToken: {
      type: String,
      trim: true,
      default: '',
      maxlength: [100, 'QR token cannot exceed 100 characters'],
    },
    nameShardLetters: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
      maxlength: [12, 'Name shard letters cannot exceed 12 characters'],
    },
    timeCapMinutes: {
      type: Number,
      default: 8,
      min: 1,
    },
    storyShardTitle: {
      type: String,
      trim: true,
      default: '',
    },
    storyShardQuote: {
      type: String,
      trim: true,
      default: '',
    },
    fragmentLettersByGroup: {
      type: Schema.Types.Mixed,
      default: {},
    },
    crypticClue: {
      type: String,
      trim: true,
      default: '',
    },
    destinationHints: {
      hint1: { type: String, trim: true, default: '' },
      hint2: { type: String, trim: true, default: '' },
    },
    orderIndex: {
      type: Number,
      required: true,
      default: 0,
      index: true,
    },
    points: {
      type: Number,
      required: true,
      default: 100,
      min: [0, 'Points cannot be negative'],
    },
    status: {
      type: String,
      enum: {
        values: ['draft', 'published', 'archived'],
        message: 'Status must be draft, published, or archived',
      },
      default: 'draft',
      index: true,
    },
    type: {
      type: String,
      enum: {
        values: ['puzzle', 'physical_task'],
        message: 'Type must be puzzle or physical_task',
      },
      default: 'puzzle',
    },
    prerequisites: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Checkpoint',
      },
    ],
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'StaffUser',
      default: null,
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

export const Checkpoint = model<ICheckpoint, CheckpointModel>('Checkpoint', checkpointSchema, 'checkpoints');
