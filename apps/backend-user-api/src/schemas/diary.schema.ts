import { z } from 'zod'

const level = z.int().min(1).max(4)
const labels = z.array(z.string().trim().min(1).max(100)).max(10)
const text = z.string().trim().min(1).max(10000)
const datetime = z.iso.datetime({ precision: 3 })
export const maxPhotoBytes = 1024 * 1024
const image = z
  .string()
  .max(4 * Math.ceil(maxPhotoBytes / 3) + 32)
  .regex(/^data:image\/(jpeg|png|webp|gif|avif|bmp);base64,[A-Za-z0-9+/]+={0,2}$/)
const photo = z.union([image, z.url({ protocol: /^https?$/ }).max(2048)])
const meal = z.object({
  type: z.literal('MEAL'),
  mealType: z.enum(['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK']),
  food: text,
  photo: image.optional(),
  hungerLevelBefore: level.optional(),
  fullnessLevelAfter: level.optional(),
  context: labels,
  comment: text.optional(),
})
const hunger = z.object({
  type: z.literal('HUNGER'),
  hungerLevel: level,
  reasons: labels,
  comment: text.optional(),
})
const thought = z.object({
  type: z.literal('THOUGHT'),
  mood: z.string().trim().min(1).max(100).optional(),
  comment: text,
})

export const diaryCreateSchema = z.discriminatedUnion('type', [
  meal.extend({ datetime }),
  hunger.extend({ datetime }),
  thought.extend({ datetime }),
])
export const diaryIdSchema = z.object({ id: z.int().positive() })
export const diarySavedSchema = diaryIdSchema.extend({ photo: z.url().optional() })
const cursor = diaryIdSchema.extend({ datetime })
export const diaryUpdateSchema = z.discriminatedUnion('type', [
  meal.extend({ ...cursor.shape, photo: photo.optional() }),
  hunger.extend(cursor.shape),
  thought.extend(cursor.shape),
])
const entries = diaryUpdateSchema.array()

export const diaryEntriesSchema = z.union([
  entries,
  z.object({
    entries,
    nextCursor: cursor.nullable(),
    creationLimit: z.object({ message: z.string(), nextAllowedAt: z.iso.datetime() }).nullable(),
  }),
])

export const diaryListSchema = z
  .object({
    cursor: cursor
      .nullable()
      .optional()
      .meta({
        description:
          'Передайте null для первой страницы или nextCursor для следующей. Без поля возвращается массив записей.',
      }),
    from: datetime.optional(),
    until: datetime.optional(),
    type: z.enum(['MEAL', 'HUNGER', 'THOUGHT']).optional(),
  })
  .refine(({ from, until }) => !from || !until || Date.parse(from) < Date.parse(until))

export type DiaryCreate = z.infer<typeof diaryCreateSchema>
export type DiaryList = z.infer<typeof diaryListSchema>
export type DiaryUpdate = z.infer<typeof diaryUpdateSchema>
