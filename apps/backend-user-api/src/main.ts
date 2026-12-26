import 'reflect-metadata'

import { existsSync } from 'node:fs'
import type { Server } from 'node:http'
import { resolve } from 'node:path'
import { loadEnvFile } from 'node:process'

import { Logger } from '@nestjs/common'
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

  const server: Server = await app.listen(Number(process.env.USER_API_PORT ?? 3000))
  const address = server.address()

  if (address && typeof address !== 'string') {
    const host = address.family === 'IPv6' ? `[${address.address}]` : address.address
    Logger.log(`Listening on http://${host}:${address.port}`, 'UserAPI')
  }
}

void bootstrap()
