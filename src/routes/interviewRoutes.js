import { Router } from 'express';
import {
  createInterview,
  getRecentInterviews,
  updateInterview,
} from '../controllers/interviewController.js';
import { ROLES } from '../constants/roles.js';
import { authorize, protect } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/objectId.js';

const router = Router();

router.use(protect, authorize(ROLES.ADMIN, ROLES.PLACEMENT_OFFICER));

router.get('/', getRecentInterviews);
router.post('/', createInterview);
router.patch('/:id', validateObjectId(), updateInterview);

export default router;
