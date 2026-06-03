import mongoose from 'mongoose';

const companySchema = new mongoose.Schema(
  {
    companyId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    package: {
      type: Number,
      required: true,
      min: 0,
    },
    eligibleDepartments: {
      type: [String],
      default: [],
    },
    minimumCgpa: {
      type: Number,
      required: true,
      min: 0,
      max: 10,
    },
    driveDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  { timestamps: true },
);

export default mongoose.model('Company', companySchema);
