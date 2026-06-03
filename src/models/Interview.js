import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema(
  {
    interviewId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
    },
    round: {
      type: String,
      required: true,
      trim: true,
    },
    scheduledAt: {
      type: Date,
      required: true,
    },
    interviewer: {
      type: String,
      required: true,
      trim: true,
    },
    result: {
      type: String,
      enum: ['pending', 'passed', 'failed', 'selected'],
      default: 'pending',
    },
  },
  { timestamps: true },
);

export default mongoose.model('Interview', interviewSchema);
