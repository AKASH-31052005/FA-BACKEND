import { Router } from 'express';
import {
  createCompany,
  deleteCompany,
  getCompanies,
  getCompanyById,
  updateCompany,
} from '../controllers/companyController.js';
import { ROLES } from '../constants/roles.js';
import { authorize, protect } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/objectId.js';

const router = Router();

router.use(protect);

router
  .route('/')
  .post(authorize(ROLES.ADMIN, ROLES.PLACEMENT_OFFICER), createCompany)
  .get(
    authorize(ROLES.ADMIN, ROLES.PLACEMENT_OFFICER, ROLES.STUDENT),
    getCompanies,
  );

router
  .route('/:id')
  .get(
    validateObjectId(),
    authorize(ROLES.ADMIN, ROLES.PLACEMENT_OFFICER, ROLES.STUDENT),
    getCompanyById,
  )
  .patch(
    validateObjectId(),
    authorize(ROLES.ADMIN, ROLES.PLACEMENT_OFFICER),
    updateCompany,
  )
  .delete(
    validateObjectId(),
    authorize(ROLES.ADMIN, ROLES.PLACEMENT_OFFICER),
    deleteCompany,
  );

export default router;
