import { Inject, Injectable } from '@nestjs/common'

import type { UserAttribute } from '@ft/prisma'
import { PrismaLibService } from '@ft/prisma'
import type { RepoTrx } from '@ft/repo'

import type { UserAttributeKey, UserAttributeValue } from './user-attribute.consts.js'

type Client = Pick<RepoTrx, 'userAttribute'>

type AttributeKey = { userId: number; key: UserAttributeKey }
type FindParams = AttributeKey & { trx?: Client }
type UserParams = { userId: number; trx?: Client }
type ValueParams = UserAttributeValue & { trx?: Client }
type WriteParams = ValueParams & { userId: number }

@Injectable()
export class UserAttributeRepo {
  constructor(@Inject(PrismaLibService) private readonly prisma: Client) {}

  async findByKey({ userId, key, trx = this.prisma }: FindParams): Promise<UserAttribute | null> {
    return await trx.userAttribute.findUnique({ where: { userId_key: { userId, key } } })
  }

  async findAllByUserId({ userId, trx = this.prisma }: UserParams): Promise<UserAttribute[]> {
    return await trx.userAttribute.findMany({ where: { userId } })
  }

  async findUniqueByKeyAndValue({
    key,
    value,
    trx = this.prisma,
  }: ValueParams): Promise<UserAttribute | null> {
    const matches = await trx.userAttribute.findMany({
      where: { key, value: { equals: value } },
      take: 2,
    })

    return matches.length === 1 ? matches[0] : null
  }

  async delete({ userId, key, trx = this.prisma }: FindParams): Promise<UserAttribute> {
    return await trx.userAttribute.delete({ where: { userId_key: { userId, key } } })
  }

  async upsert({ userId, key, value, trx = this.prisma }: WriteParams): Promise<UserAttribute> {
    return await trx.userAttribute.upsert({
      where: { userId_key: { userId, key } },
      create: { userId, key, value },
      update: { value },
    })
  }
}
