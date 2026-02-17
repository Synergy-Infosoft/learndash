import { PrismaClient } from '@prisma/client';
import { CreateLessonInput, UpdateLessonInput, ReorderLessonsInput } from './lessons.schema';

const prisma = new PrismaClient();

export const getByCourseId = async (courseId: string) => {
  return prisma.lesson.findMany({
    where: { courseId },
    orderBy: { order: 'asc' },
    select: { id: true, title: true, description: true, order: true, dripDays: true, courseId: true },
  });
};

export const getById = async (id: string) => {
  const lesson = await prisma.lesson.findUnique({
    where: { id },
    include: { course: { select: { id: true, title: true } } },
  });
  if (!lesson) throw Object.assign(new Error('Lesson not found'), { statusCode: 404 });
  return lesson;
};

export const create = async (data: CreateLessonInput) => {
  return prisma.lesson.create({ data });
};

export const update = async (id: string, data: UpdateLessonInput) => {
  return prisma.lesson.update({ where: { id }, data });
};

export const remove = async (id: string) => {
  await prisma.lesson.delete({ where: { id } });
};

export const reorder = async (data: ReorderLessonsInput) => {
  const updates = data.lessons.map((item) =>
    prisma.lesson.update({ where: { id: item.id }, data: { order: item.order } })
  );
  await prisma.$transaction(updates);
};

export const isUserEnrolled = async (userId: string, courseId: string): Promise<boolean> => {
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });
  return !!enrollment;
};
