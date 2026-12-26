import { z } from 'zod'

import { UserAttributeKey } from '@ft/repo'

export const userAttributeSchema = z.object({
  key: z.enum(UserAttributeKey),
  value: z.boolean(),
  updatedAt: z.date().nullable(),
})

export const userProfileSchema = z.object({
  id: z.number().int(),
  email: z.string(),
  firstName: z.string(),
})
