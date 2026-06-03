import { Router } from 'express';
import { syncData } from '../controllers/syncController.js';
import { ROLES } from '../constants/roles.js';
import { authorize, protect } from '../middleware/auth.js';

const router = Router();

router.post('/', protect, authorize(ROLES.ADMIN, ROLES.PLACEMENT_OFFICER), syncData);

export default router;
