import { Module } from '@nestjs/common'

import { PrismaLibModule } from '@ft/prisma'

import { AuthRepo } from './auth.repo.js'

@Module({
  imports: [PrismaLibModule],
  providers: [AuthRepo],
  exports: [AuthRepo],
})
export class AuthRepoModule {}
