import { z } from 'zod';

export const updateRoleSchema = z.object({
  role: z.enum(['ADMIN', 'INSTRUCTOR', 'STUDENT']),
});

export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
