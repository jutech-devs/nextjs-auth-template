import mongoose, { Document, Schema } from 'mongoose';

export interface ILoginHistory extends Document {
  userId: string;
  ipAddress: string;
  userAgent?: string;
  location?: string;
  success: boolean;
  reason?: string;
  createdAt: Date;
}

const LoginHistorySchema = new Schema<ILoginHistory>({
  userId: {
    type: String,
    required: true,
    ref: 'User',
  },
  ipAddress: {
    type: String,
    required: true,
  },
  userAgent: String,
  location: String,
  success: {
    type: Boolean,
    required: true,
  },
  reason: String,
}, {
  timestamps: { createdAt: true, updatedAt: false },
});

// Indexes
LoginHistorySchema.index({ userId: 1, createdAt: -1 });
LoginHistorySchema.index({ ipAddress: 1 });
LoginHistorySchema.index({ success: 1 });

export const LoginHistory = mongoose.models.LoginHistory || mongoose.model<ILoginHistory>('LoginHistory', LoginHistorySchema);