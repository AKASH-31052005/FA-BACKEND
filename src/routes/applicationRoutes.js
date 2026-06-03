import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplicationById,
  getApplications,
  updateApplication,
} from '../controllers/applicationController.js';
import { ROLES } from '../constants/roles.js';
import { authorize, protect } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/objectId.js';

const router = Router();

router.use(protect);

router
  .route('/')
  .post(
    authorize(ROLES.ADMIN, ROLES.PLACEMENT_OFFICER, ROLES.STUDENT),
    createApplication,
  )
  .get(
    authorize(ROLES.ADMIN, ROLES.PLACEMENT_OFFICER, ROLES.STUDENT),
    getApplications,
  );

router
  .route('/:id')
  .get(
    validateObjectId(),
    authorize(ROLES.ADMIN, ROLES.PLACEMENT_OFFICER, ROLES.STUDENT),
    getApplicationById,
  )
  .patch(
    validateObjectId(),
    authorize(ROLES.ADMIN, ROLES.PLACEMENT_OFFICER),
    updateApplication,
  )
  .delete(
    validateObjectId(),
    authorize(ROLES.ADMIN, ROLES.PLACEMENT_OFFICER, ROLES.STUDENT),
    deleteApplication,
  );

export default router;
