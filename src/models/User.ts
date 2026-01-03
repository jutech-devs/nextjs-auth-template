import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  email: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  password?: string;
  emailVerified?: Date;
  isActive: boolean;
  role: 'USER' | 'ADMIN' | 'MODERATOR';
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
  backupCodes: string[];
  lastLogin?: Date;
  loginAttempts: number;
  lockedUntil?: Date;
  passwordChangedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  username: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
  },
  firstName: {
    type: String,
    trim: true,
  },
  lastName: {
    type: String,
    trim: true,
  },
  avatar: String,
  password: String,
  emailVerified: Date,
  isActive: {
    type: Boolean,
    default: true,
  },
  role: {
    type: String,
    enum: ['USER', 'ADMIN', 'MODERATOR'],
    default: 'USER',
  },
  twoFactorEnabled: {
    type: Boolean,
    default: false,
  },
  twoFactorSecret: String,
  backupCodes: {
    type: [String],
    default: [],
  },
  lastLogin: Date,
  loginAttempts: {
    type: Number,
    default: 0,
  },
  lockedUntil: Date,
  passwordChangedAt: Date,
}, {
  timestamps: true,
});

// Indexes for performance
UserSchema.index({ email: 1 });
UserSchema.index({ username: 1 });
UserSchema.index({ isActive: 1 });
UserSchema.index({ lockedUntil: 1 });

export const User = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);