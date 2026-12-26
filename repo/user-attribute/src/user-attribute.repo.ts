import { Injectable } from '@nestjs/common'

import { PrismaLibService, type UserAttribute } from '@ft/prisma'

import type { RepoTrx } from '../../transaction/src/repo-transaction.js'
import { USER_ATTRIBUTE_DEFAULTS, UserAttributeKey } from './user-attribute.consts.js'

export type UserAttributeResult = Omit<UserAttribute, 'updatedAt'> & { updatedAt: Date | null }

function defaultAttribute({
  userId,
  key,
}: {
  userId: number
  key: UserAttributeKey
}): UserAttributeResult {
  return { userId, key, value: USER_ATTRIBUTE_DEFAULTS[key], updatedAt: null }
}

@Injectable()
export class UserAttributeRepo {
  constructor(private readonly prisma: PrismaLibService) {}

  async findByKey({
    userId,
    key,
    trx = this.prisma,
  }: {
    userId: number
    key: UserAttributeKey
    trx?: RepoTrx
  }): Promise<UserAttributeResult> {
    const attribute = await trx.userAttribute.findUnique({ where: { userId_key: { userId, key } } })
    return attribute ?? defaultAttribute({ userId, key })
  }

  async findAllByUserId({
    userId,
    trx = this.prisma,
  }: {
    userId: number
    trx?: RepoTrx
  }): Promise<UserAttributeResult[]> {
    const attributes = await trx.userAttribute.findMany({ where: { userId } })
    const byKey = new Map(attributes.map((attribute) => [attribute.key, attribute]))

    return Object.values(UserAttributeKey).map(
      (key) => byKey.get(key) ?? defaultAttribute({ userId, key }),
    )
  }

  async upsert({
    userId,
    key,
    value,
    trx = this.prisma,
  }: {
    userId: number
    key: UserAttributeKey
    value: boolean
    trx?: RepoTrx
  }): Promise<UserAttribute> {
    return await trx.userAttribute.upsert({
      where: { userId_key: { userId, key } },
      create: { userId, key, value },
      update: { value },
    })
  }
}
