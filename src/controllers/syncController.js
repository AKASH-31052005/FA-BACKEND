import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { syncDatabase } from '../services/syncService.js';

export const syncData = asyncHandler(async (_req, res) => {
  const result = await syncDatabase();
  sendSuccess(res, 'Database synced successfully', result);
});
