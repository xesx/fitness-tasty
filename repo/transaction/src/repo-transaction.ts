import { Injectable } from '@nestjs/common'

import { type Prisma, PrismaLibService } from '@ft/prisma'

export type RepoTrx = Prisma.TransactionClient

@Injectable()
export class RepoTransaction {
  constructor(private readonly prisma: PrismaLibService) {}

  run<T>(operation: (trx: RepoTrx) => Promise<T>): Promise<T> {
    return this.prisma.$transaction(operation)
  }
}
