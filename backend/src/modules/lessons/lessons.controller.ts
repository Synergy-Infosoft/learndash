import { Request, Response, NextFunction } from 'express';
import * as lessonsService from './lessons.service';
import { sendSuccess, sendError } from '../../utils/apiResponse';

export const getByCourseId = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Check enrollment for students
    if (req.user?.role === 'STUDENT') {
      const enrolled = await lessonsService.isUserEnrolled(req.user.userId, req.params.courseId as string);
      if (!enrolled) {
        sendError(res, 'You are not enrolled in this course', 403);
        return;
      }
    }
    const lessons = await lessonsService.getByCourseId(req.params.courseId as string);
    sendSuccess(res, 'Lessons retrieved', lessons);
  } catch (err) { next(err); }
};

export const getById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const lesson = await lessonsService.getById(req.params.id as string);

    // Check enrollment for students
    if (req.user?.role === 'STUDENT') {
      const enrolled = await lessonsService.isUserEnrolled(req.user.userId, lesson.courseId);
      if (!enrolled) {
        sendError(res, 'You are not enrolled in this course', 403);
        return;
      }
    }

    sendSuccess(res, 'Lesson retrieved', lesson);
  } catch (err: any) {
    if (err.statusCode) sendError(res, err.message, err.statusCode);
    else next(err);
  }
};

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const lesson = await lessonsService.create(req.body);
    sendSuccess(res, 'Lesson created', lesson, 201);
  } catch (err) { next(err); }
};

export const update = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const lesson = await lessonsService.update(req.params.id as string, req.body);
    sendSuccess(res, 'Lesson updated', lesson);
  } catch (err) { next(err); }
};

export const remove = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await lessonsService.remove(req.params.id as string);
    sendSuccess(res, 'Lesson deleted');
  } catch (err) { next(err); }
};

export const reorder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await lessonsService.reorder(req.body);
    sendSuccess(res, 'Lessons reordered');
  } catch (err) { next(err); }
};
