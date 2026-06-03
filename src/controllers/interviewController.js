import Application from '../models/Application.js';
import Interview from '../models/Interview.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildInterviewPayload } from '../utils/domain.js';
import { AppError } from '../utils/errors.js';
import { sendSuccess } from '../utils/response.js';

export const createInterview = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.body.application);
  if (!application) {
    throw new AppError('Application not found', 404);
  }

  const interview = await Interview.create(buildInterviewPayload(req.body));

  await Application.findByIdAndUpdate(application._id, {
    status: 'interview_scheduled',
    currentRound: req.body.round,
  });

  const populated = await Interview.findById(interview._id).populate({
    path: 'application',
    populate: [
      { path: 'student', select: 'studentId name email department' },
      {
        path: 'drive',
        select: 'driveId title company',
        populate: { path: 'company', select: 'companyId name' },
      },
    ],
  });

  sendSuccess(res, 'Interview scheduled successfully', populated, 201);
});

export const updateInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findByIdAndUpdate(
    req.params.id,
    buildInterviewPayload(req.body, true),
    { returnDocument: 'after', runValidators: true },
  ).populate({
    path: 'application',
    populate: [
      { path: 'student', select: 'studentId name email department' },
      {
        path: 'drive',
        select: 'driveId title company',
        populate: { path: 'company', select: 'companyId name' },
      },
    ],
  });

  if (!interview) {
    throw new AppError('Interview not found', 404);
  }

  if (req.body.result) {
    await Application.findByIdAndUpdate(interview.application._id, {
      status: req.body.result === 'selected' ? 'selected' : 'interviewed',
      currentRound: interview.round,
    });
  }

  sendSuccess(res, 'Interview updated successfully', interview);
});

export const getRecentInterviews = asyncHandler(async (_req, res) => {
  const interviews = await Interview.find()
    .sort({ scheduledAt: 1 })
    .limit(8)
    .populate({
      path: 'application',
      populate: [
        { path: 'student', select: 'studentId name email department' },
        {
          path: 'drive',
          select: 'driveId title company',
          populate: { path: 'company', select: 'companyId name' },
        },
      ],
    });

  sendSuccess(res, 'Interviews fetched successfully', interviews);
});
