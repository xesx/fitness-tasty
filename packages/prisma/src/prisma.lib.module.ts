import { Global, Module } from '@nestjs/common'

import { PrismaLibService } from './prisma.lib.service.ts'

@Global()
@Module({
  providers: [PrismaLibService],
  exports: [PrismaLibService],
})
export class PrismaLibModule {}
