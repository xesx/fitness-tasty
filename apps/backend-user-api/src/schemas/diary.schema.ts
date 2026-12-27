import { z } from 'zod'

const level = z.int().min(1).max(4)
const labels = z.array(z.string().trim().min(1).max(100)).max(10)
const text = z.string().trim().min(1).max(10000)
const datetime = z.iso.datetime({ precision: 3 })
const jpeg = z
  .string()
  .max(80000)
  .regex(/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/)
const photo = z.union([jpeg, z.url({ protocol: /^https?$/ }).max(2048)])
const meal = z.object({
  type: z.literal('MEAL'),
  mealType: z.enum(['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK']),
  food: text,
  photo: jpeg.optional(),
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
  z.object({ entries, nextCursor: cursor.nullable() }),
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
