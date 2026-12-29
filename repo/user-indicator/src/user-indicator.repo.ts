import { Inject, Injectable } from '@nestjs/common'

import type { Prisma } from '@ft/prisma'
import { PrismaLibService } from '@ft/prisma'
import type { RepoTrx } from '@ft/repo'

type Client = Pick<RepoTrx, 'userIndicator'>
type FindParams = { userId: number; type: string; trx?: Client }
type ListParams = { userId: number; types: string[]; before?: Date; take: number; trx?: Client }
type DayParams = { userId: number; date: Date; types: string[]; trx?: Client }
type MoveParams = DayParams & { newDate: Date }
type UpsertParams = FindParams & { date: Date; value: Prisma.InputJsonValue }

@Injectable()
export class UserIndicatorRepo {
  constructor(@Inject(PrismaLibService) private readonly prisma: Client) {}

  async upsert({ userId, type, date, value, trx = this.prisma }: UpsertParams) {
    return await trx.userIndicator.upsert({
      where: { userId_type_date: { userId, type, date } },
      create: { userId, type, date, value },
      update: { value },
    })
  }

  async findByDate({ userId, types, date, trx = this.prisma }: DayParams) {
    return await trx.userIndicator.findMany({
      where: { userId, date, type: { in: types } },
      select: { type: true, value: true },
    })
  }

  async list({ userId, types, before, take, trx = this.prisma }: ListParams) {
    return await trx.userIndicator.findMany({
      where: { userId, date: { lt: before }, type: { in: types } },
      select: { date: true, type: true, value: true },
      orderBy: { date: 'desc' },
      take,
    })
  }

  async moveByDate({ userId, date, newDate, types, trx = this.prisma }: MoveParams) {
    return await trx.userIndicator.updateMany({
      where: { userId, date, type: { in: types } },
      data: { date: newDate },
    })
  }

  async deleteByDate({ userId, date, types, trx = this.prisma }: DayParams) {
    return await trx.userIndicator.deleteMany({ where: { userId, date, type: { in: types } } })
  }

  async findLatest({ userId, type, trx = this.prisma }: FindParams) {
    return await trx.userIndicator.findFirst({ where: { userId, type }, orderBy: { date: 'desc' } })
  }
}
