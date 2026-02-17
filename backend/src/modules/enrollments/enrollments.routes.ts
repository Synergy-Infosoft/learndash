import { Router } from 'express';
import * as enrollmentsController from './enrollments.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { Role } from '../../types/enums';

const router = Router();

router.get('/my', authenticate, authorize(Role.STUDENT), enrollmentsController.getMyEnrollments);
router.get('/', authenticate, authorize(Role.ADMIN), enrollmentsController.getAllEnrollments);

export default router;
