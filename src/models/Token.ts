import mongoose, { Document, Schema } from 'mongoose';

export interface IToken extends Document {
  // _id: string;
  userId: string;
  type: 'EMAIL_VERIFICATION' | 'PASSWORD_RESET' | 'TWO_FACTOR' | 'REFRESH_TOKEN';
  token: string;
  expires: Date;
  used: boolean;
  ipAddress?: string;
  createdAt: Date;
}

const TokenSchema = new Schema<IToken>({
  userId: {
    type: String,
    required: true,
    ref: 'User',
  },
  type: {
    type: String,
    required: true,
    enum: ['EMAIL_VERIFICATION', 'PASSWORD_RESET', 'TWO_FACTOR', 'REFRESH_TOKEN'],
  },
  token: {
    type: String,
    required: true,
    unique: true,
  },
  expires: {
    type: Date,
    required: true,
  },
  used: {
    type: Boolean,
    default: false,
  },
  ipAddress: String,
}, {
  timestamps: { createdAt: true, updatedAt: false },
});

// Indexes
TokenSchema.index({ token: 1 });
TokenSchema.index({ userId: 1, type: 1 });
TokenSchema.index({ expires: 1 });
TokenSchema.index({ used: 1 });

export const Token = mongoose.models.Token || mongoose.model<IToken>('Token', TokenSchema);