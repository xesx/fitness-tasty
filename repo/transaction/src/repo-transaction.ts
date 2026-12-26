import { Injectable } from '@nestjs/common'

import { type Prisma, PrismaLibService } from '@ft/prisma'

export type RepoTrx = Prisma.TransactionClient

@Injectable()
export class RepoTransaction {
  constructor(private readonly prisma: PrismaLibService) {}

  async run<T>(operation: (trx: RepoTrx) => Promise<T>): Promise<T> {
    return await this.prisma.$transaction(operation)
  }
}
