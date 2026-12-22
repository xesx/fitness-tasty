import 'reflect-metadata'

import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { loadEnvFile } from 'node:process'

import { NestFactory } from '@nestjs/core'

import { AppModule } from './app.module'

async function bootstrap() {
  const envFile = resolve(__dirname, '../../../.env')

  if (existsSync(envFile)) {
    loadEnvFile(envFile)
  }

  const app = await NestFactory.create(AppModule)

  app.enableShutdownHooks()

  await app.listen(Number(process.env.PORT ?? 3000))
}

void bootstrap()
