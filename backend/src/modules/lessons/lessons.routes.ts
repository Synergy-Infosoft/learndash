import { Router } from 'express';
import * as lessonsController from './lessons.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { validate } from '../../middleware/validate';
import { createLessonSchema, updateLessonSchema, reorderLessonsSchema } from './lessons.schema';
import { Role } from '../../types/enums';

const router = Router();

router.get('/course/:courseId', authenticate, lessonsController.getByCourseId);
router.get('/:id', authenticate, lessonsController.getById);
router.post('/', authenticate, authorize(Role.INSTRUCTOR, Role.ADMIN), validate(createLessonSchema), lessonsController.create);
router.patch('/reorder', authenticate, authorize(Role.INSTRUCTOR, Role.ADMIN), validate(reorderLessonsSchema), lessonsController.reorder);
router.patch('/:id', authenticate, authorize(Role.INSTRUCTOR, Role.ADMIN), validate(updateLessonSchema), lessonsController.update);
router.delete('/:id', authenticate, authorize(Role.INSTRUCTOR, Role.ADMIN), lessonsController.remove);

export default router;
