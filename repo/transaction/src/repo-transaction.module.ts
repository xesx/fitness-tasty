import { PrismaLibModule } from '@ft/prisma'
import { Module } from '@nestjs/common'

import { RepoTransaction } from './repo-transaction.js'

@Module({
  imports: [PrismaLibModule],
  providers: [RepoTransaction],
  exports: [RepoTransaction],
})
export class RepoTransactionModule {}
