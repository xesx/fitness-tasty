import { Module } from '@nestjs/common'

import { PrismaLibModule } from '@ft/prisma'

import { UserConfirmationRepo } from './user-confirmation.repo.js'

@Module({
  imports: [PrismaLibModule],
  providers: [UserConfirmationRepo],
  exports: [UserConfirmationRepo],
})
export class UserConfirmationRepoModule {}
