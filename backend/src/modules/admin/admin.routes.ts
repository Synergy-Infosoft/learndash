import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { getAnalytics } from './admin.controller';
import { Role } from '../../types/enums';

const router = Router();

router.get('/analytics', authenticate, authorize(Role.ADMIN), getAnalytics);

export default router;
