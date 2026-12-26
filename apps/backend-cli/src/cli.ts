#!/usr/bin/env node
import 'reflect-metadata'

import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { NestFactory } from '@nestjs/core'
import { CommanderError } from 'commander'

import { AppCliModule } from './app-cli.module.js'
import { AppCliService } from './app-cli.service.js'

async function bootstrap() {
  const envFile = fileURLToPath(new URL('../../../.env', import.meta.url))

  if (existsSync(envFile)) {
    process.loadEnvFile(envFile)
  }

  const app = await NestFactory.createApplicationContext(AppCliModule, { logger: false })

  try {
    await app.get(AppCliService).run(process.argv)
  } finally {
    await app.close()
  }
}

bootstrap().catch((error: unknown) => {
  if (error instanceof CommanderError) {
    process.exitCode = error.exitCode
    return
  }

  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
