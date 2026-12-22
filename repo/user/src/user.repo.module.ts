import { PrismaLibModule } from '@ft/prisma'
import { Module } from '@nestjs/common'

import { UserRepo } from './user.repo.js'

@Module({
  imports: [PrismaLibModule],
  providers: [UserRepo],
  exports: [UserRepo],
})
export class UserRepoModule {}
