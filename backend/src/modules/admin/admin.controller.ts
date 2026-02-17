import { PrismaClient } from '@prisma/client';
import { Request, Response, NextFunction } from 'express';
import { sendSuccess } from '../../utils/apiResponse';

const prisma = new PrismaClient();

export const getAnalytics = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [totalUsers, totalStudents, totalEnrollments, payments] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'STUDENT' } }),
      prisma.enrollment.count(),
      prisma.payment.findMany({ where: { status: 'SUCCESS' } }),
    ]);

    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);

    sendSuccess(res, 'Analytics retrieved', {
      totalUsers,
      totalStudents,
      totalEnrollments,
      totalRevenue,
      totalPayments: payments.length,
    });
  } catch (err) {
    next(err);
  }
};
