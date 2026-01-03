import mongoose, { Document, Schema } from 'mongoose';

export interface IRateLimit extends Document {
  // _id: string;
  key: string;
  count: number;
  resetTime: Date;
  createdAt: Date;
  updatedAt: Date;
}

const RateLimitSchema = new Schema<IRateLimit>({
  key: {
    type: String,
    required: true,
    unique: true,
  },
  count: {
    type: Number,
    default: 1,
  },
  resetTime: {
    type: Date,
    required: true,
  },
}, {
  timestamps: true,
});

// Indexes
RateLimitSchema.index({ key: 1 });
RateLimitSchema.index({ resetTime: 1 });

export const RateLimit = mongoose.models.RateLimit || mongoose.model<IRateLimit>('RateLimit', RateLimitSchema);