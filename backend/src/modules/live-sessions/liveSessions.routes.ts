import { Router } from 'express';
import * as liveSessionsController from './liveSessions.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { validate } from '../../middleware/validate';
import { createLiveSessionSchema, updateLiveSessionSchema } from './liveSessions.schema';
import { Role } from '../../types/enums';

const router = Router();

router.get('/course/:courseId', authenticate, liveSessionsController.getByCourseId);
router.post('/', authenticate, authorize(Role.INSTRUCTOR, Role.ADMIN), validate(createLiveSessionSchema), liveSessionsController.create);
router.patch('/:id', authenticate, authorize(Role.INSTRUCTOR, Role.ADMIN), validate(updateLiveSessionSchema), liveSessionsController.update);
router.delete('/:id', authenticate, authorize(Role.INSTRUCTOR, Role.ADMIN), liveSessionsController.remove);

export default router;
