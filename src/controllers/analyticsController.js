import mongoose from 'mongoose';
import Application from '../models/Application.js';
import Company from '../models/Company.js';
import Drive from '../models/Drive.js';
import Student from '../models/Student.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const getPlacementAnalytics = asyncHandler(async (_req, res) => {
  const [
    totalStudents,
    activeStudents,
    totalCompanies,
    openDrives,
    totalApplications,
    shortlisted,
    selected,
    interviewsScheduled,
  ] = await Promise.all([
    Student.countDocuments(),
    Student.countDocuments({ status: 'active' }),
    Company.countDocuments({ status: 'active' }),
    Drive.countDocuments({ status: 'open' }),
    Application.countDocuments(),
    Application.countDocuments({ status: 'shortlisted' }),
    Application.countDocuments({ status: 'selected' }),
    Application.countDocuments({
      status: { $in: ['interview_scheduled', 'interviewed'] },
    }),
  ]);

  const placementRate =
    totalStudents > 0 ? Number(((selected / totalStudents) * 100).toFixed(2)) : 0;

  sendSuccess(res, 'Placement analytics fetched successfully', {
    totalStudents,
    activeStudents,
    totalCompanies,
    openDrives,
    totalApplications,
    shortlisted,
    selected,
    interviewsScheduled,
    placementRate,
  });
});

export const getDepartmentAnalytics = asyncHandler(async (_req, res) => {
  const data = await Student.aggregate([
    {
      $lookup: {
        from: 'applications',
        localField: '_id',
        foreignField: 'student',
        as: 'applications',
      },
    },
    {
      $group: {
        _id: '$department',
        totalStudents: { $sum: 1 },
        activeStudents: {
          $sum: {
            $cond: [{ $eq: ['$status', 'active'] }, 1, 0],
          },
        },
        applicants: {
          $sum: {
            $cond: [{ $gt: [{ $size: '$applications' }, 0] }, 1, 0],
          },
        },
        selectedStudents: {
          $sum: {
            $cond: [
              {
                $gt: [
                  {
                    $size: {
                      $filter: {
                        input: '$applications',
                        as: 'application',
                        cond: { $eq: ['$$application.status', 'selected'] },
                      },
                    },
                  },
                  0,
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        department: '$_id',
        totalStudents: 1,
        activeStudents: 1,
        applicants: 1,
        selectedStudents: 1,
      },
    },
    { $sort: { department: 1 } },
  ]);

  sendSuccess(res, 'Department analytics fetched successfully', data);
});

export const getCompanyAnalytics = asyncHandler(async (_req, res) => {
  const data = await Company.aggregate([
    {
      $lookup: {
        from: 'drives',
        localField: '_id',
        foreignField: 'company',
        as: 'drives',
      },
    },
    {
      $lookup: {
        from: 'applications',
        let: { driveIds: '$drives._id' },
        pipeline: [
          {
            $match: {
              $expr: {
                $in: ['$drive', '$$driveIds'],
              },
            },
          },
        ],
        as: 'applications',
      },
    },
    {
      $project: {
        _id: 0,
        companyId: '$companyId',
        name: 1,
        drives: { $size: '$drives' },
        applications: { $size: '$applications' },
        shortlisted: {
          $size: {
            $filter: {
              input: '$applications',
              as: 'application',
              cond: { $eq: ['$$application.status', 'shortlisted'] },
            },
          },
        },
        selected: {
          $size: {
            $filter: {
              input: '$applications',
              as: 'application',
              cond: { $eq: ['$$application.status', 'selected'] },
            },
          },
        },
      },
    },
    { $sort: { name: 1 } },
  ]);

  sendSuccess(res, 'Company analytics fetched successfully', data);
});
