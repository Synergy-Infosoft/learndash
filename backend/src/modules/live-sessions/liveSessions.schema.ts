import { z } from 'zod';

export const createLiveSessionSchema = z.object({
  courseId: z.string().uuid(),
  title: z.string().optional(),
  meetingLink: z.string().url('Must be a valid URL'),
  scheduledAt: z.string().datetime(),
});

export const updateLiveSessionSchema = z.object({
  title: z.string().optional(),
  meetingLink: z.string().url().optional(),
  scheduledAt: z.string().datetime().optional(),
});

export type CreateLiveSessionInput = z.infer<typeof createLiveSessionSchema>;
export type UpdateLiveSessionInput = z.infer<typeof updateLiveSessionSchema>;
