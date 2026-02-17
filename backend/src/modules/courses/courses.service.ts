import { PrismaClient } from '@prisma/client';
import { CreateCourseInput, UpdateCourseInput } from './courses.schema';

const prisma = new PrismaClient();

export const getAll = async () => {
  return prisma.course.findMany({
    where: { isActive: true },
    include: { _count: { select: { lessons: true, enrollments: true } } },
    orderBy: { createdAt: 'desc' },
  });
};

export const getById = async (id: string) => {
  const course = await prisma.course.findUnique({
    where: { id },
    include: {
      lessons: { orderBy: { order: 'asc' }, select: { id: true, title: true, order: true, dripDays: true } },
      _count: { select: { enrollments: true } },
    },
  });
  if (!course) throw Object.assign(new Error('Course not found'), { statusCode: 404 });
  return course;
};

export const create = async (data: CreateCourseInput) => {
  return prisma.course.create({ data });
};

export const update = async (id: string, data: UpdateCourseInput) => {
  return prisma.course.update({ where: { id }, data });
};

export const toggleActive = async (id: string) => {
  const course = await prisma.course.findUnique({ where: { id } });
  if (!course) throw Object.assign(new Error('Course not found'), { statusCode: 404 });
  return prisma.course.update({ where: { id }, data: { isActive: !course.isActive } });
};
