import 'reflect-metadata'

import { AsyncLocalStorage } from 'node:async_hooks'
import { randomUUID } from 'node:crypto'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { loadEnvFile } from 'node:process'

import { NestFactory } from '@nestjs/core'
import type { NestExpressApplication } from '@nestjs/platform-express'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import type { RequestHandler } from 'express'

import lib from '@ft/lib'

import { AppModule } from './app.module'
import { parseCorsOrigins } from './cors'

async function bootstrap() {
  const envFile = resolve(__dirname, '../../../.env')

  if (existsSync(envFile)) {
    loadEnvFile(envFile)
  }

  const app = await NestFactory.create<NestExpressApplication>(AppModule)

  const requestMiddleware: RequestHandler = (request, response, next) => {
    const startedAt = performance.now()
    const { method, path, socket } = request
    const initialBytes = socket.bytesWritten

    lib.als.run(() => {
      lib.als.set({ key: 'requestId', value: randomUUID() })

      const logResponse = AsyncLocalStorage.bind(() => {
        // При обрыве запроса обработчик ошибок может сформировать ответ уже после закрытия сокета.
        const sent = response.headersSent && socket.bytesWritten > initialBytes
        const status = sent ? response.statusCode : null
        const durationMs = Math.round((performance.now() - startedAt) * 100) / 100

        lib.log.info('main_requestMiddleware_10', {
          method,
          path,
          status,
          durationMs,
          aborted: !response.writableFinished,
        })
      })

      response.once('close', logResponse)
      next()
    })
  }

  app.use(requestMiddleware)

  const apiPrefix = 'api'
  app.setGlobalPrefix(apiPrefix)

  // Фото до 1 МБ занимает около 1,4 МБ в JSON после кодирования в Base64.
  app.useBodyParser('json', { limit: '2mb' })

  const allowedOrigins = parseCorsOrigins(process.env.USER_API_CORS_ORIGINS ?? '')

  app.enableCors({ origin: allowedOrigins, methods: ['POST'], maxAge: 3600 })

  const swaggerEnabled = process.env.USER_API_SWAGGER_ENABLED === 'true'
  const swaggerPath = `/${apiPrefix}/swagger`

  if (swaggerEnabled) {
    const config = new DocumentBuilder()
      .setTitle('Fitness Tasty User API')
      .setVersion('1.0')
      .addBearerAuth()
      .build()

    SwaggerModule.setup(swaggerPath, app, () => SwaggerModule.createDocument(app, config), {
      swaggerOptions: { validatorUrl: null },
    })
  }

  app.enableShutdownHooks()

  await app.listen(Number(process.env.USER_API_PORT ?? 3000))
  const serverUrl = await app.getUrl()
  const url = serverUrl.replace('://[::1]', '://localhost')
  lib.log.info('main_bootstrap_10', { url: `${url}/${apiPrefix}` })

  if (swaggerEnabled) {
    lib.log.info('main_bootstrap_20', { url: `${url}${swaggerPath}` })
  }
}

void bootstrap()
