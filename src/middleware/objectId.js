import mongoose from 'mongoose';
import { AppError } from '../utils/errors.js';

export const validateObjectId = (param = 'id') => (req, _res, next) => {
  if (!mongoose.isValidObjectId(req.params[param])) {
    next(new AppError('Invalid resource id', 400));
    return;
  }

  next();
};
