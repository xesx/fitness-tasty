import { z } from 'zod'

import lib from '@ft/lib'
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

const heightSchema = z.int().positive().max(300).nullable().describe('Рост в сантиметрах')
export const weightSchema = z.number().positive().describe('Вес в килограммах')

const measurementDate = z.iso.date().refine((date) => date >= '0001-01-01')
const circumference = z.number().positive().describe('Обхват в сантиметрах')
const measurements = {
  weight: weightSchema,
  waist: circumference,
  hips: circumference,
  chest: circumference,
}

export const measurementTypes = Object.keys(measurements) as (keyof typeof measurements)[]

export const measurementSchema = z
  .strictObject(measurements)
  .partial()
  .extend({ date: measurementDate })
  .refine(
    (data) => measurementTypes.some((type) => data[type] !== undefined),
    'Укажите хотя бы один показатель',
  )

export const measurementListSchema = z.strictObject({
  cursor: measurementDate.nullable().optional().describe('Дата последнего дня предыдущей страницы'),
})

export const measurementPageSchema = z.object({
  measurements: measurementSchema.array(),
  nextCursor: measurementDate.nullable(),
  minMeasurementDate: measurementDate
    .nullable()
    .describe('Первая доступная дата для новых измерений'),
})

export type MeasurementList = z.infer<typeof measurementListSchema>

export const editMeasurementsSchema = z.strictObject({
  original: measurementSchema,
  measurement: measurementSchema,
})

export type Measurement = z.infer<typeof measurementSchema>

export const recordWeightSchema = z.strictObject({ date: measurementDate, weight: weightSchema })

export type RecordWeightDto = z.infer<typeof recordWeightSchema>

export const updateProfileSchema = z
  .strictObject({
    firstName: z.string().trim().min(1).max(100),
    lastName: optionalName,
    middleName: optionalName,
    gender: z.enum(UserGender),
    height: heightSchema,
    birthDate: z.iso
      .date()
      .refine(
        (date) => date >= '0001-01-01' && date <= lib.date.formatDate({ format: 'YYYY-MM-DD' }),
        'Invalid birth date',
      )
      .nullable(),
    phone: z.string().trim().min(1).max(32).nullable(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, 'Expected profile fields')

export type UpdateProfileDto = z.infer<typeof updateProfileSchema>

export const userDetailsSchema = z.object({
  id: z.number().int(),
  height: heightSchema,
  username: z.string(),
  email: z.string().nullable(),
  firstName: z.string(),
  lastName: z.string().nullable(),
  middleName: z.string().nullable(),
  phone: z.string().nullable(),
  birthDate: z.preprocess(
    (date) => (date instanceof Date ? lib.date.formatDate({ date, format: 'YYYY-MM-DD' }) : date),
    z.iso.date().nullable(),
  ),
  gender: z.enum(UserGender).nullable(),
})

export const userProfileSchema = userDetailsSchema
  .omit({ id: true })
  .extend({ weight: weightSchema.nullable() })
