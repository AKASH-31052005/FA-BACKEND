import mongoose from 'mongoose';
import Application from '../models/Application.js';
import Company from '../models/Company.js';
import Drive from '../models/Drive.js';
import Interview from '../models/Interview.js';
import Student from '../models/Student.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const getHealth = asyncHandler(async (_req, res) => {
  const counts = await Promise.all([
    User.countDocuments(),
    Student.countDocuments(),
    Company.countDocuments(),
    Drive.countDocuments(),
    Application.countDocuments(),
    Interview.countDocuments(),
  ]);

  const documentCount = counts.reduce((sum, value) => sum + value, 0);

  sendSuccess(res, 'Database connected successfully', {
    database:
      mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    documentCount,
  });
});
