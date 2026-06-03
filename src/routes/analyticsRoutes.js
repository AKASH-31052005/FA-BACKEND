import { Router } from 'express';
import {
  getCompanyAnalytics,
  getDepartmentAnalytics,
  getPlacementAnalytics,
} from '../controllers/analyticsController.js';
import { ROLES } from '../constants/roles.js';
import { authorize, protect } from '../middleware/auth.js';

const router = Router();

router.use(protect, authorize(ROLES.ADMIN, ROLES.PLACEMENT_OFFICER));
router.get('/placements', getPlacementAnalytics);
router.get('/departments', getDepartmentAnalytics);
router.get('/companies', getCompanyAnalytics);

export default router;
