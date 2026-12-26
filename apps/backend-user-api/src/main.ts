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
  const allowedOrigins = (process.env.USER_API_CORS_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)

  app.enableCors({ origin: allowedOrigins, methods: ['POST'] })

  app.enableShutdownHooks()

  const _awaitedServer = await app.listen(Number(process.env.USER_API_PORT ?? 3000))
}

void bootstrap()
