import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/apiResponse';

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  console.error('❌ Error:', err.message);

  if (err.name === 'JsonWebTokenError') {
    sendError(res, 'Invalid token', 401);
    return;
  }

  if (err.name === 'TokenExpiredError') {
    sendError(res, 'Token expired', 401);
    return;
  }

  if (err.name === 'ZodError') {
    sendError(res, 'Validation failed', 422);
    return;
  }

  // Prisma known error
  if ((err as any).code === 'P2002') {
    sendError(res, 'A record with this value already exists', 409);
    return;
  }

  if ((err as any).code === 'P2025') {
    sendError(res, 'Record not found', 404);
    return;
  }

  sendError(res, 'Internal server error', 500);
};
