import { createPrismaClient } from '@fitness-tasty/prisma'
import { Injectable, type OnModuleDestroy } from '@nestjs/common'

@Injectable()
export class PrismaService implements OnModuleDestroy {
  readonly client

  constructor() {
    const connectionString = process.env.DATABASE_URL
    if (!connectionString) {
      throw new Error('DATABASE_URL is required')
    }
    this.client = createPrismaClient(connectionString)
  }

  async onModuleDestroy() {
    await this.client.$disconnect()
  }
}
