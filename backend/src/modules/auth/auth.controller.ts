import { Request, Response, NextFunction } from 'express';
import * as authService from './auth.service';
import { sendSuccess, sendError } from '../../utils/apiResponse';

export const signup = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await authService.signup(req.body);
    sendSuccess(res, 'Signup successful. Please check your email for verification.', user, 201);
  } catch (err: any) {
    if (err.statusCode) {
      sendError(res, err.message, err.statusCode);
    } else {
      next(err);
    }
  }
};

export const verifyEmail = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.verifyEmail(req.query.token as string);
    sendSuccess(res, result.message);
  } catch (err: any) {
    if (err.statusCode) {
      sendError(res, err.message, err.statusCode);
    } else {
      next(err);
    }
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.login(req.body);

    // Set refresh token as httpOnly cookie
    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // true in production
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict', // 'none' required for cross-site
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    sendSuccess(res, 'Login successful', {
      accessToken: result.accessToken,
      user: result.user,
    });
  } catch (err: any) {
    if (err.statusCode) {
      sendError(res, err.message, err.statusCode);
    } else {
      next(err);
    }
  }
};

export const refreshToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.cookies?.refreshToken || req.body.refreshToken;
    if (!token) {
      sendError(res, 'Refresh token required', 401);
      return;
    }

    const result = await authService.refreshAccessToken(token);

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    sendSuccess(res, 'Token refreshed', { accessToken: result.accessToken });
  } catch (err: any) {
    if (err.statusCode) {
      sendError(res, err.message, err.statusCode);
    } else {
      next(err);
    }
  }
};

export const logout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await authService.logout(req.user!.userId);
    res.clearCookie('refreshToken');
    sendSuccess(res, 'Logged out successfully');
  } catch (err) {
    next(err);
  }
};
