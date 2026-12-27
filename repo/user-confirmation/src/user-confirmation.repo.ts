import { Inject, Injectable } from '@nestjs/common'

import { EnumUserConfirmationType, Prisma, PrismaLibService } from '@ft/prisma'
import type { RepoTrx } from '@ft/repo'

export { EnumUserConfirmationType as UserConfirmationType }

type Client = Pick<RepoTrx, 'userConfirmation'>

type UpsertParams = {
  userId: number
  type: EnumUserConfirmationType
  tokenHash: string
  expiresAt: Date
  trx?: Client
}

type DeleteParams = {
  type: EnumUserConfirmationType
  tokenHash: string
  expiresAtGt: Date
  trx?: Client
}

@Injectable()
export class UserConfirmationRepo {
  constructor(@Inject(PrismaLibService) private readonly prisma: Client) {}

  async upsert({
    userId,
    type,
    tokenHash,
    expiresAt,
    trx = this.prisma,
  }: UpsertParams): Promise<void> {
    await trx.userConfirmation.upsert({
      where: { userId_type: { userId, type } },
      create: { userId, type, tokenHash, expiresAt },
      update: { tokenHash, expiresAt },
    })
  }

  async delete({ type, tokenHash, expiresAtGt, trx = this.prisma }: DeleteParams) {
    try {
      return await trx.userConfirmation.delete({
        where: { tokenHash, type, expiresAt: { gt: expiresAtGt } },
      })
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        return null
      }

      throw error
    }
  }
}
