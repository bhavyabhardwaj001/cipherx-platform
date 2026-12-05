import { Schema, model, type Model, type Types } from 'mongoose';
import bcrypt from 'bcryptjs';

export type RouteGroup = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

export interface IFinalTerminalState {
  finalCheckedIn?: boolean;
  finalCheckedInAt?: Date | null;
  hint1Unlocked?: boolean;
  hint2Unlocked?: boolean;
  keywordVerified: boolean;
  stage2Verified?: boolean;
  solved: boolean;
  solvedAt: Date | null;
  pointsAwarded: number;
  finishRank: number | null;
}

export interface ITeam {
  teamCode: string;
  teamName: string;
  pinHash: string;
  score: number;
  status: 'active' | 'disabled';
  routeGroup?: RouteGroup | null;
  eventStartedAt?: Date | null;
  finalTerminal?: IFinalTerminalState;
  createdBy?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITeamMethods {
  comparePin(pin: string): Promise<boolean>;
}

export interface TeamModel extends Model<ITeam, Record<string, never>, ITeamMethods> {
  hashPin(pin: string): Promise<string>;
}

const teamSchema = new Schema<ITeam, TeamModel, ITeamMethods>(
  {
    teamCode: {
      type: String,
      required: [true, 'Team code is required'],
      unique: true,
      trim: true,
      uppercase: true,
      minlength: [2, 'Team code must be at least 2 characters'],
      maxlength: [30, 'Team code cannot exceed 30 characters'],
    },
    teamName: {
      type: String,
      required: [true, 'Team name is required'],
      trim: true,
      minlength: [2, 'Team name must be at least 2 characters'],
      maxlength: [100, 'Team name cannot exceed 100 characters'],
    },
    pinHash: {
      type: String,
      required: [true, 'PIN hash is required'],
      select: false,
    },
    score: {
      type: Number,
      default: 0,
      min: [0, 'Score cannot be negative'],
      index: true,
    },
    status: {
      type: String,
      enum: {
        values: ['active', 'disabled'],
        message: 'Status must be active or disabled',
      },
      default: 'active',
      index: true,
    },
    routeGroup: {
      type: String,
      enum: ['A', 'B', 'C', 'D', 'E', 'F', null],
      default: null,
    },
    eventStartedAt: {
      type: Date,
      default: null,
    },
    finalTerminal: {
      finalCheckedIn: { type: Boolean, default: false },
      finalCheckedInAt: { type: Date, default: null },
      hint1Unlocked: { type: Boolean, default: false },
      hint2Unlocked: { type: Boolean, default: false },
      keywordVerified: { type: Boolean, default: false },
      stage2Verified: { type: Boolean, default: false },
      solved: { type: Boolean, default: false },
      solvedAt: { type: Date, default: null },
      pointsAwarded: { type: Number, default: 0 },
      finishRank: { type: Number, default: null },
    },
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
        delete ret.pinHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Static method to hash PIN
teamSchema.static('hashPin', async function hashPin(pin: string): Promise<string> {
  return bcrypt.hash(pin, 10);
});

// Instance method to compare PIN
teamSchema.method('comparePin', async function comparePin(this: ITeam, pin: string): Promise<boolean> {
  return bcrypt.compare(pin, this.pinHash);
});

export const Team = model<ITeam, TeamModel>('Team', teamSchema, 'teams');
