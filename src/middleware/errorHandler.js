import { AppError } from '../utils/errors.js';

export const notFoundHandler = (_req, _res, next) => {
  next(new AppError('Route not found', 404));
};

export const errorHandler = (error, _req, res, _next) => {
  const statusCode = error.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: error.message || 'Internal server error',
  });
};
