import { Inject, Injectable } from '@nestjs/common'

import type { Prisma } from '@ft/prisma'
import { PrismaLibService } from '@ft/prisma'
import type { RepoTrx } from '@ft/repo'

type Client = Pick<RepoTrx, 'userIndicator'>
type FindParams = { userId: number; type: string; trx?: Client }
type ListParams = { userId: number; types: string[]; date?: Date; trx?: Client }
type UpdateParams = { userId: number; id: number; value: number; trx?: Client }
type DeleteParams = { userId: number; date: Date; types: string[]; trx?: Client }
type MoveParams = DeleteParams & { newDate: Date }
type CreateParams = FindParams & { date: Date; value: Prisma.InputJsonValue }

@Injectable()
export class UserIndicatorRepo {
  constructor(@Inject(PrismaLibService) private readonly prisma: Client) {}

  async create({ userId, type, date, value, trx = this.prisma }: CreateParams) {
    return await trx.userIndicator.create({ data: { userId, type, date, value } })
  }

  async findAllByUserId({ userId, types, date, trx = this.prisma }: ListParams) {
    return await trx.userIndicator.findMany({
      where: { userId, date, type: { in: types } },
      select: { id: true, date: true, type: true, value: true },
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }],
    })
  }

  async update({ userId, id, value, trx = this.prisma }: UpdateParams) {
    return await trx.userIndicator.update({ where: { userId, id }, data: { value } })
  }

  async moveByDate({ userId, date, newDate, types, trx = this.prisma }: MoveParams) {
    return await trx.userIndicator.updateMany({
      where: { userId, date, type: { in: types } },
      data: { date: newDate },
    })
  }

  async deleteByDate({ userId, date, types, trx = this.prisma }: DeleteParams) {
    return await trx.userIndicator.deleteMany({ where: { userId, date, type: { in: types } } })
  }

  async findLatest({ userId, type, trx = this.prisma }: FindParams) {
    return await trx.userIndicator.findFirst({
      where: { userId, type },
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }],
    })
  }
}
