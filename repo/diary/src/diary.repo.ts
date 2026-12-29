import { Inject, Injectable } from '@nestjs/common'

import { type EnumMealType, Prisma, PrismaLibService } from '@ft/prisma'
import type { RepoTrx } from '@ft/repo'

type Client = Pick<
  RepoTrx,
  | '$executeRaw'
  | '$queryRaw'
  | 'userDiaryUsage'
  | 'userDiaryEntry'
  | 'userDiaryMeal'
  | 'userDiaryThought'
  | 'userDiaryHunger'
>
type ReserveParams = { userId: number; limit: number; trx?: Client }
type ReleaseParams = { userId: number; reservedAt: Date; trx?: Client }

type ListParams = {
  userId: number
  take: number
  cursor?: { datetime: Date; id: number }
  from?: Date
  until?: Date
  type?: DiaryRecord['type']
  trx?: Client
}
export type DiaryRecord =
  | {
      type: 'MEAL'
      mealType: EnumMealType
      food: string
      photo?: string
      hungerLevelBefore?: number
      fullnessLevelAfter?: number
      context: string[]
      comment?: string
    }
  | { type: 'HUNGER'; hungerLevel: number; reasons: string[]; comment?: string }
  | { type: 'THOUGHT'; mood?: string; comment: string }

type CreateParams = { userId: number; datetime: Date; trx?: Client } & DiaryRecord

type EntryParams = { id: number; userId: number; trx?: Client }
type UpdateParams = CreateParams & { id: number; currentType: DiaryRecord['type']; updatedAt: Date }

function details(entry: DiaryRecord) {
  switch (entry.type) {
    case 'MEAL':
      return {
        meal: {
          create: {
            mealType: entry.mealType,
            food: entry.food,
            photo: entry.photo ?? null,
            hungerLevelBefore: entry.hungerLevelBefore ?? null,
            fullnessLevelAfter: entry.fullnessLevelAfter ?? null,
            context: entry.context,
          },
        },
      }

    case 'HUNGER':
      return { hunger: { create: { hungerLevel: entry.hungerLevel, reasons: entry.reasons } } }

    case 'THOUGHT':
      return { thought: { create: { mood: entry.mood ?? null, comment: entry.comment } } }
  }
}

@Injectable()
export class DiaryRepo {
  constructor(@Inject(PrismaLibService) private readonly prisma: Client) {}

  async reserveCreation({ userId, limit, trx = this.prisma }: ReserveParams) {
    // Новые отметки идут первыми. PostgreSQL проверяет окно под блокировкой строки пользователя.
    const rows = await trx.$queryRaw<{ reservedAt: Date }[]>`
      INSERT INTO "user_diary_usage" AS usage ("user_id", "creations")
      VALUES (${userId}, ARRAY[statement_timestamp()])
      ON CONFLICT ("user_id") DO UPDATE SET
        "creations" = array_prepend(
          GREATEST(EXCLUDED."creations"[1], usage."creations"[1]),
          usage."creations"[1:(${limit}::int - 1)]
        )
      WHERE usage."creations"[${limit}::int] IS NULL
         OR usage."creations"[${limit}::int] <= statement_timestamp() - INTERVAL '24 hours'
      RETURNING "creations"[1] AS "reservedAt"
    `

    return rows[0]?.reservedAt ?? null
  }

  async findNextCreationAt({ userId, limit, trx = this.prisma }: ReserveParams) {
    const rows = await trx.$queryRaw<{ nextAllowedAt: Date | null }[]>`
      SELECT "creations"[${limit}::int] + INTERVAL '24 hours' AS "nextAllowedAt"
      FROM "user_diary_usage"
      WHERE "user_id" = ${userId}
        AND "creations"[${limit}::int] > statement_timestamp() - INTERVAL '24 hours'
    `

    return rows[0]?.nextAllowedAt ?? null
  }

  async releaseCreation({ userId, reservedAt, trx = this.prisma }: ReleaseParams) {
    // Убираем одну отметку, даже если несколько запросов пришли в одну миллисекунду.
    return await trx.$executeRaw`
      UPDATE "user_diary_usage"
      SET "creations" =
        "creations"[1:array_position("creations", ${reservedAt}::timestamptz) - 1] ||
        "creations"[array_position("creations", ${reservedAt}::timestamptz) + 1:]
      WHERE "user_id" = ${userId} AND ${reservedAt}::timestamptz = ANY("creations")
    `
  }

  async list({ userId, from, until, type, take, cursor, trx = this.prisma }: ListParams) {
    const older = cursor
      ? [
          { datetime: { lt: cursor.datetime } },
          { datetime: cursor.datetime, id: { lt: cursor.id } },
        ]
      : undefined

    return await trx.userDiaryEntry.findMany({
      where: { userId, type, datetime: { gte: from, lt: until }, OR: older },
      take,
      orderBy: [{ datetime: 'desc' }, { id: 'desc' }],
      include: { meal: true, hunger: true, thought: true },
    })
  }

  async create(params: CreateParams) {
    const { userId, datetime, type, trx = this.prisma } = params
    const comment = type === 'THOUGHT' ? null : params.comment
    const data = { userId, datetime, type, comment, ...details(params) }
    return await trx.userDiaryEntry.create({ data, select: { id: true } })
  }

  async findById({ id, userId, trx = this.prisma }: EntryParams) {
    return await trx.userDiaryEntry.findFirst({
      where: { id, userId },
      select: { type: true, updatedAt: true, meal: { select: { photo: true } } },
    })
  }

  async update(params: UpdateParams) {
    const { id, userId, type, datetime, currentType, updatedAt, trx = this.prisma } = params
    const comment = type === 'THOUGHT' ? null : (params.comment ?? null)
    const data: Prisma.UserDiaryEntryUpdateInput = { type, datetime, comment }
    const { meal, hunger, thought } = details(params)

    if (currentType === type) {
      data.meal = meal && { update: meal.create }
      data.hunger = hunger && { update: hunger.create }
      data.thought = thought && { update: thought.create }
    } else {
      data.meal = currentType === 'MEAL' ? { delete: true } : meal
      data.hunger = currentType === 'HUNGER' ? { delete: true } : hunger
      data.thought = currentType === 'THOUGHT' ? { delete: true } : thought
    }

    try {
      return await trx.userDiaryEntry.update({
        where: { id, userId, type: currentType, updatedAt },
        data,
        select: { id: true },
      })
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        return null
      }

      throw error
    }
  }

  async delete({ id, userId, updatedAt, trx = this.prisma }: EntryParams & { updatedAt: Date }) {
    return await trx.userDiaryEntry.deleteMany({ where: { id, userId, updatedAt } })
  }
}
