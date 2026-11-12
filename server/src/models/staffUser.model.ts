import { Schema, model, type Model, type Types } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IStaffUser {
  username: string;
  email?: string | null;
  passwordHash: string;
  role: 'volunteer' | 'admin';
  status: 'active' | 'disabled';
  createdBy?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IStaffUserMethods {
  comparePassword(password: string): Promise<boolean>;
}

export interface StaffUserModel extends Model<IStaffUser, Record<string, never>, IStaffUserMethods> {
  hashPassword(password: string): Promise<string>;
}

const staffUserSchema = new Schema<IStaffUser, StaffUserModel, IStaffUserMethods>(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [50, 'Username cannot exceed 50 characters'],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: null,
      sparse: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: ['volunteer', 'admin'],
        message: 'Role must be either volunteer or admin',
      },
      required: [true, 'Staff role is required'],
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
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Static method to hash password
staffUserSchema.static('hashPassword', async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
});

// Instance method to compare password
staffUserSchema.method(
  'comparePassword',
  async function comparePassword(this: IStaffUser, password: string): Promise<boolean> {
    return bcrypt.compare(password, this.passwordHash);
  }
);

export const StaffUser = model<IStaffUser, StaffUserModel>(
  'StaffUser',
  staffUserSchema,
  'staffUsers'
);
