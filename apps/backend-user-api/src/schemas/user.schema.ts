import { z } from 'zod'

export const userProfileSchema = z.object({
  id: z.number().int(),
  email: z.string(),
  firstName: z.string(),
})
