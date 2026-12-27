import { z } from 'zod'

import { UserAttributeKey } from '@ft/repo'

function attributeSchema<T extends z.ZodType>(updatedAt: T) {
  return z.discriminatedUnion('key', [
    z.object({
      key: z.literal(UserAttributeKey.not_comfirmed_email),
      value: z.email().nullable(),
      updatedAt,
    }),
    z.object({
      key: z.enum([
        UserAttributeKey.agree_to_proc_personal_data,
        UserAttributeKey.agree_to_receive_promo,
      ]),
      value: z.boolean(),
      updatedAt,
    }),
  ])
}

export const userAttributeSchema = attributeSchema(z.date().nullable())
export const userAttributeResponseSchema = attributeSchema(z.iso.datetime().nullable())

export const userProfileSchema = z.object({
  id: z.number().int(),
  username: z.string(),
  email: z.string().nullable(),
  firstName: z.string(),
})
