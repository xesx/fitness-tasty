import { Injectable } from '@nestjs/common'

import type { Prisma } from '@ft/prisma'
import { PrismaLibService } from '@ft/prisma'

export type RepoTrx = Prisma.TransactionClient

@Injectable()
export class RepoTransaction {
  constructor(private readonly prisma: PrismaLibService) {}

  async run<T>(callback: (trx: RepoTrx) => Promise<T>): Promise<T> {
    return await this.prisma.$transaction(callback)
  }
}
