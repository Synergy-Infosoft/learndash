import { PrismaClient } from '@prisma/client';
import { CreateLiveSessionInput, UpdateLiveSessionInput } from './liveSessions.schema';

const prisma = new PrismaClient();

export const getByCourseId = async (courseId: string) => {
  return prisma.liveSession.findMany({
    where: { courseId, scheduledAt: { gte: new Date() } },
    orderBy: { scheduledAt: 'asc' },
  });
};

export const create = async (data: CreateLiveSessionInput) => {
  return prisma.liveSession.create({
    data: { ...data, scheduledAt: new Date(data.scheduledAt) },
  });
};

export const update = async (id: string, data: UpdateLiveSessionInput) => {
  const updateData: any = { ...data };
  if (data.scheduledAt) updateData.scheduledAt = new Date(data.scheduledAt);
  return prisma.liveSession.update({ where: { id }, data: updateData });
};

export const remove = async (id: string) => {
  await prisma.liveSession.delete({ where: { id } });
};
