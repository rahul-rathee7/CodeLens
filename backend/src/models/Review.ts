import mongoose, { Document, Schema } from 'mongoose';

export interface IReviewFeedback {
  bugs: string[];
  security: string[];
  performance: string[];
  bestPractices: string[];
  summary: string;
  score: number; // 0-100
}

export interface IReview extends Document {
  userId: mongoose.Types.ObjectId;
  code: string;
  language: string;
  feedback: IReviewFeedback;
  createdAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    code: {
      type: String,
      required: [true, 'Code is required'],
      maxlength: [10000, 'Code cannot exceed 10,000 characters'],
    },
    language: {
      type: String,
      required: [true, 'Language is required'],
      enum: ['javascript', 'typescript', 'python', 'java', 'go', 'rust', 'cpp', 'csharp', 'php', 'ruby'],
    },
    feedback: {
      bugs: [String],
      security: [String],
      performance: [String],
      bestPractices: [String],
      summary: String,
      score: { type: Number, min: 0, max: 100 },
    },
  },
  { timestamps: true }
);

export default mongoose.model<IReview>('Review', ReviewSchema);
