import { Router } from 'express';
import {
  createDrive,
  deleteDrive,
  getDriveById,
  getDrives,
  updateDrive,
} from '../controllers/driveController.js';
import { ROLES } from '../constants/roles.js';
import { authorize, protect } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/objectId.js';

const router = Router();

router.use(protect);

router
  .route('/')
  .post(authorize(ROLES.ADMIN, ROLES.PLACEMENT_OFFICER), createDrive)
  .get(
    authorize(ROLES.ADMIN, ROLES.PLACEMENT_OFFICER, ROLES.STUDENT),
    getDrives,
  );

router
  .route('/:id')
  .get(
    validateObjectId(),
    authorize(ROLES.ADMIN, ROLES.PLACEMENT_OFFICER, ROLES.STUDENT),
    getDriveById,
  )
  .patch(
    validateObjectId(),
    authorize(ROLES.ADMIN, ROLES.PLACEMENT_OFFICER),
    updateDrive,
  )
  .delete(
    validateObjectId(),
    authorize(ROLES.ADMIN, ROLES.PLACEMENT_OFFICER),
    deleteDrive,
  );

export default router;
