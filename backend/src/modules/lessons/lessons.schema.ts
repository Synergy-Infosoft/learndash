import { z } from 'zod';

export const createLessonSchema = z.object({
  courseId: z.string().uuid(),
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
  vimeoVideoId: z.string().min(1, 'Vimeo video ID is required'),
  order: z.number().int().positive(),
  dripDays: z.number().int().min(0).optional(),
});

export const updateLessonSchema = z.object({
  title: z.string().min(3).optional(),
  description: z.string().optional(),
  vimeoVideoId: z.string().min(1).optional(),
  order: z.number().int().positive().optional(),
  dripDays: z.number().int().min(0).optional(),
});

export const reorderLessonsSchema = z.object({
  lessons: z.array(z.object({
    id: z.string().uuid(),
    order: z.number().int().positive(),
  })),
});

export type CreateLessonInput = z.infer<typeof createLessonSchema>;
export type UpdateLessonInput = z.infer<typeof updateLessonSchema>;
export type ReorderLessonsInput = z.infer<typeof reorderLessonsSchema>;
