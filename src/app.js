import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { sanitizeRequest } from './middleware/sanitizeRequest.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import authRoutes from './routes/authRoutes.js';
import companyRoutes from './routes/companyRoutes.js';
import driveRoutes from './routes/driveRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import interviewRoutes from './routes/interviewRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import syncRoutes from './routes/syncRoutes.js';

export const createApp = () => {
  const app = express();

  app.use(
    cors({
      origin: env.clientUrl.split(',').map((value) => value.trim()),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(sanitizeRequest);

  app.get('/', (_req, res) => {
    res.json({
      success: true,
      message: 'Placement Recruitment Management API',
      data: {
        version: '1.0.0',
      },
    });
  });

  app.use('/auth', authRoutes);
  app.use('/health', healthRoutes);
  app.use('/sync', syncRoutes);
  app.use('/students', studentRoutes);
  app.use('/companies', companyRoutes);
  app.use('/drives', driveRoutes);
  app.use('/applications', applicationRoutes);
  app.use('/interviews', interviewRoutes);
  app.use('/analytics', analyticsRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
