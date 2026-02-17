import { Request, Response, NextFunction } from 'express';
import * as paymentsService from './payments.service';
import { sendSuccess, sendError } from '../../utils/apiResponse';

export const createOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await paymentsService.createOrder(req.user!.userId, req.body);
    sendSuccess(res, 'Order created', result, 201);
  } catch (err: any) {
    if (err.statusCode) sendError(res, err.message, err.statusCode);
    else next(err);
  }
};

export const verifyPayment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await paymentsService.verifyPayment(req.user!.userId, req.body);
    sendSuccess(res, 'Payment verified and enrolled', result);
  } catch (err: any) {
    if (err.statusCode) sendError(res, err.message, err.statusCode);
    else next(err);
  }
};

export const webhook = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await paymentsService.handleWebhook(req.body);
    res.status(200).json({ status: 'ok' });
  } catch (err) { next(err); }
};

export const getAllPayments = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const payments = await paymentsService.getAllPayments();
    sendSuccess(res, 'Payments retrieved', payments);
  } catch (err) { next(err); }
};
