import { Module } from '@nestjs/common'

import { PrismaLibModule } from '@ft/prisma'

import { UserAttributeRepo } from './user-attribute.repo.js'

@Module({
  imports: [PrismaLibModule],
  providers: [UserAttributeRepo],
  exports: [UserAttributeRepo],
})
export class UserAttributeRepoModule {}
