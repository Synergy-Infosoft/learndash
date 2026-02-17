import { Request, Response, NextFunction } from 'express';
import { Role } from '../types/enums';
import { sendError } from '../utils/apiResponse';

export const authorize = (...allowedRoles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendError(res, 'Authentication required', 401);
      return;
    }

    if (!allowedRoles.includes(req.user.role as Role)) {
      sendError(res, 'Insufficient permissions', 403);
      return;
    }

    next();
  };
};
