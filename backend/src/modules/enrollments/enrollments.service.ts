import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getMyEnrollments = async (userId: string) => {
  return prisma.enrollment.findMany({
    where: { userId },
    include: {
      course: { select: { id: true, title: true, description: true, isActive: true } },
    },
    orderBy: { enrolledAt: 'desc' },
  });
};

export const getAllEnrollments = async () => {
  return prisma.enrollment.findMany({
    include: {
      user: { select: { id: true, name: true, email: true } },
      course: { select: { id: true, title: true } },
    },
    orderBy: { enrolledAt: 'desc' },
  });
};
