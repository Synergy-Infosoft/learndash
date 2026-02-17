import { Request, Response, NextFunction } from 'express';
import * as usersService from './users.service';
import { sendSuccess, sendError } from '../../utils/apiResponse';

export const getAllUsers = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await usersService.getAllUsers();
    sendSuccess(res, 'Users retrieved', users);
  } catch (err) { next(err); }
};

export const getUserById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await usersService.getUserById(req.params.id as string);
    sendSuccess(res, 'User retrieved', user);
  } catch (err: any) {
    if (err.statusCode) sendError(res, err.message, err.statusCode);
    else next(err);
  }
};

export const updateRole = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await usersService.updateUserRole(req.params.id as string, req.body.role);
    sendSuccess(res, 'Role updated', user);
  } catch (err) { next(err); }
};

export const deleteUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await usersService.deleteUser(req.params.id as string);
    sendSuccess(res, 'User deleted');
  } catch (err) { next(err); }
};

export const getMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await usersService.getMe(req.user!.userId);
    sendSuccess(res, 'Profile retrieved', user);
  } catch (err) { next(err); }
};
