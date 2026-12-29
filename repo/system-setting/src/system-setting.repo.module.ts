import { Module } from '@nestjs/common'

import { PrismaLibModule } from '@ft/prisma'

import { SystemSettingRepo } from './system-setting.repo.js'

@Module({
  imports: [PrismaLibModule],
  providers: [SystemSettingRepo],
  exports: [SystemSettingRepo],
})
export class SystemSettingRepoModule {}
