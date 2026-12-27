import { Module } from '@nestjs/common'

import { PrismaLibModule } from '@ft/prisma'

import { UserIndicatorRepo } from './user-indicator.repo.js'

@Module({
  imports: [PrismaLibModule],
  providers: [UserIndicatorRepo],
  exports: [UserIndicatorRepo],
})
export class UserIndicatorRepoModule {}
