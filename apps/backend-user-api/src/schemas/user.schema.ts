import { z } from 'zod'

import { UserAttributeKey, UserGender } from '@ft/repo'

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

const optionalName = z.string().trim().min(1).max(100).nullable()

export const updateProfileSchema = z
  .strictObject({
    firstName: z.string().trim().min(1).max(100),
    lastName: optionalName,
    middleName: optionalName,
    gender: z.enum(UserGender).nullable(),
    birthDate: z.iso
      .date()
      .refine(
        (date) => date >= '0001-01-01' && date <= new Date().toISOString().slice(0, 10),
        'Invalid birth date',
      )
      .nullable(),
    phone: z.string().trim().min(1).max(32).nullable(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, 'Expected profile fields')

export type UpdateProfileDto = z.infer<typeof updateProfileSchema>

export const userProfileSchema = z.object({
  id: z.number().int(),
  username: z.string(),
  email: z.string().nullable(),
  firstName: z.string(),
  lastName: z.string().nullable(),
  middleName: z.string().nullable(),
  phone: z.string().nullable(),
  birthDate: z.preprocess(
    (date) => (date instanceof Date ? date.toISOString().slice(0, 10) : date),
    z.iso.date().nullable(),
  ),
  gender: z.enum(UserGender).nullable(),
})
