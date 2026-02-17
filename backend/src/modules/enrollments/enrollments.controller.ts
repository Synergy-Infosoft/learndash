import { Request, Response, NextFunction } from 'express';
import * as enrollmentsService from './enrollments.service';
import { sendSuccess } from '../../utils/apiResponse';

export const getMyEnrollments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const enrollments = await enrollmentsService.getMyEnrollments(req.user!.userId);
    sendSuccess(res, 'Enrollments retrieved', enrollments);
  } catch (err) { next(err); }
};

export const getAllEnrollments = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const enrollments = await enrollmentsService.getAllEnrollments();
    sendSuccess(res, 'All enrollments retrieved', enrollments);
  } catch (err) { next(err); }
};
