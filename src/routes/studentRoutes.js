import { Router } from 'express';
import { getStudentById, getStudents } from '../controllers/studentController.js';
import { ROLES } from '../constants/roles.js';
import { authorize, protect } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/objectId.js';

const router = Router();

router.use(protect, authorize(ROLES.ADMIN, ROLES.PLACEMENT_OFFICER, ROLES.STUDENT));
router.get('/', getStudents);
router.get('/:id', validateObjectId(), getStudentById);

export default router;
