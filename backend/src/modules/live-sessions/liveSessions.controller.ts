import { Request, Response, NextFunction } from 'express';
import * as liveSessionsService from './liveSessions.service';
import { sendSuccess, sendError } from '../../utils/apiResponse';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const checkEnrollment = async (userId: string, courseId: string): Promise<boolean> => {
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });
  return !!enrollment;
};

export const getByCourseId = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (req.user?.role === 'STUDENT') {
      const enrolled = await checkEnrollment(req.user.userId, req.params.courseId as string);
      if (!enrolled) {
        sendError(res, 'You are not enrolled in this course', 403);
        return;
      }
    }
    const sessions = await liveSessionsService.getByCourseId(req.params.courseId as string);
    sendSuccess(res, 'Live sessions retrieved', sessions);
  } catch (err) { next(err); }
};

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const session = await liveSessionsService.create(req.body);
    sendSuccess(res, 'Live session created', session, 201);
  } catch (err) { next(err); }
};

export const update = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const session = await liveSessionsService.update(req.params.id as string, req.body);
    sendSuccess(res, 'Live session updated', session);
  } catch (err) { next(err); }
};

export const remove = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await liveSessionsService.remove(req.params.id as string);
    sendSuccess(res, 'Live session deleted');
  } catch (err) { next(err); }
};
