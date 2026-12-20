import { z } from 'zod'

export const groupSchema = z.object({
  name: z.string().trim().min(2, 'Group name must be at least 2 characters').max(150),
  description: z.string().trim().max(500).optional(),
  membersText: z.string().optional(),
})

export type GroupFormData = z.infer<typeof groupSchema>
