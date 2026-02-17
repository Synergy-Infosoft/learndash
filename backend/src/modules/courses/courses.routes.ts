import { Router } from 'express';
import * as coursesController from './courses.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { validate } from '../../middleware/validate';
import { createCourseSchema, updateCourseSchema } from './courses.schema';
import { Role } from '../../types/enums';

const router = Router();

router.get('/', coursesController.getAll);
router.get('/:id', coursesController.getById);
router.post('/', authenticate, authorize(Role.ADMIN), validate(createCourseSchema), coursesController.create);
router.patch('/:id', authenticate, authorize(Role.ADMIN), validate(updateCourseSchema), coursesController.update);
router.patch('/:id/toggle', authenticate, authorize(Role.ADMIN), coursesController.toggleActive);

export default router;
