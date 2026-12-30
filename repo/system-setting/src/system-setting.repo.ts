import { Inject, Injectable } from '@nestjs/common'

import { Prisma, PrismaLibService, type SystemSetting } from '@ft/prisma'
import type { RepoTrx } from '@ft/repo'

type Client = Pick<RepoTrx, 'systemSetting'>
type KeyParams = { key: string; trx?: Client }
type ListParams = { isUserVisible: boolean; trx?: Client }
type WriteParams = { key: string; value: Prisma.InputJsonValue | null; trx?: Client }

@Injectable()
export class SystemSettingRepo {
  constructor(@Inject(PrismaLibService) private readonly prisma: Client) {}

  async findByKey({ key, trx = this.prisma }: KeyParams): Promise<SystemSetting | null> {
    return await trx.systemSetting.findUnique({ where: { key } })
  }

  async findMany({ isUserVisible, trx = this.prisma }: ListParams) {
    return await trx.systemSetting.findMany({
      where: { isUserVisible },
      select: { key: true, value: true },
      orderBy: { key: 'asc' },
    })
  }

  async upsert({ key, value, trx = this.prisma }: WriteParams): Promise<SystemSetting> {
    const json = value ?? Prisma.JsonNull

    return await trx.systemSetting.upsert({
      where: { key },
      create: { key, value: json },
      update: { value: json },
    })
  }

  async delete({ key, trx = this.prisma }: KeyParams): Promise<SystemSetting> {
    return await trx.systemSetting.delete({ where: { key } })
  }
}
