import { Router } from 'express';
import * as usersController from './users.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { validate } from '../../middleware/validate';
import { updateRoleSchema } from './users.schema';
import { Role } from '../../types/enums';

const router = Router();

router.get('/me', authenticate, usersController.getMe);
router.get('/', authenticate, authorize(Role.ADMIN), usersController.getAllUsers);
router.get('/:id', authenticate, authorize(Role.ADMIN), usersController.getUserById);
router.patch('/:id/role', authenticate, authorize(Role.ADMIN), validate(updateRoleSchema), usersController.updateRole);
router.delete('/:id', authenticate, authorize(Role.ADMIN), usersController.deleteUser);

export default router;
