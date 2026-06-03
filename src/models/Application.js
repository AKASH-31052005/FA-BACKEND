import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    applicationId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    drive: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Drive',
      required: true,
    },
    currentRound: {
      type: String,
      default: 'Application Review',
      trim: true,
    },
    appliedAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: [
        'applied',
        'under_review',
        'approved',
        'shortlisted',
        'rejected',
        'interview_scheduled',
        'interviewed',
        'selected',
        'withdrawn',
      ],
      default: 'applied',
    },
  },
  { timestamps: true },
);

applicationSchema.index({ student: 1, drive: 1 }, { unique: true });

export default mongoose.model('Application', applicationSchema);
