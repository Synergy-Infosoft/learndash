import { Request, Response, NextFunction } from 'express';
import * as coursesService from './courses.service';
import { sendSuccess, sendError } from '../../utils/apiResponse';

export const getAll = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const courses = await coursesService.getAll();
    sendSuccess(res, 'Courses retrieved', courses);
  } catch (err) { next(err); }
};

export const getById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const course = await coursesService.getById(req.params.id as string);
    sendSuccess(res, 'Course retrieved', course);
  } catch (err: any) {
    if (err.statusCode) sendError(res, err.message, err.statusCode);
    else next(err);
  }
};

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const course = await coursesService.create(req.body);
    sendSuccess(res, 'Course created', course, 201);
  } catch (err) { next(err); }
};

export const update = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const course = await coursesService.update(req.params.id as string, req.body);
    sendSuccess(res, 'Course updated', course);
  } catch (err) { next(err); }
};

export const toggleActive = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const course = await coursesService.toggleActive(req.params.id as string);
    sendSuccess(res, `Course ${course.isActive ? 'activated' : 'deactivated'}`, course);
  } catch (err: any) {
    if (err.statusCode) sendError(res, err.message, err.statusCode);
    else next(err);
  }
};
