import { Router } from 'express';
import * as paymentsController from './payments.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { validate } from '../../middleware/validate';
import { createOrderSchema, verifyPaymentSchema } from './payments.schema';
import { Role } from '../../types/enums';

const router = Router();

router.post('/create-order', authenticate, authorize(Role.STUDENT), validate(createOrderSchema), paymentsController.createOrder);
router.post('/verify', authenticate, authorize(Role.STUDENT), validate(verifyPaymentSchema), paymentsController.verifyPayment);
router.post('/webhook', paymentsController.webhook);
router.get('/', authenticate, authorize(Role.ADMIN), paymentsController.getAllPayments);

export default router;
