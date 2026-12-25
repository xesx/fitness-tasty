import { Module } from '@nestjs/common'

import { PrismaLibModule } from '@ft/prisma'

import { RepoTransaction } from './repo-transaction.js'

@Module({
  imports: [PrismaLibModule],
  providers: [RepoTransaction],
  exports: [RepoTransaction],
})
export class RepoTransactionModule {}
