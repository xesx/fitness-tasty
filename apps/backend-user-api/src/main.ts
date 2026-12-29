import 'reflect-metadata'

import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { loadEnvFile } from 'node:process'

import { Logger } from '@nestjs/common'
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

  const alsMiddleware: RequestHandler = (_request, _response, next) => {
    lib.als.run(next)
  }

  app.use(alsMiddleware)

  const apiPrefix = 'api'
  app.setGlobalPrefix(apiPrefix)

  // Фото до 1 МБ занимает около 1,4 МБ в JSON после кодирования в Base64.
  app.useBodyParser('json', { limit: '2mb' })

  const allowedOrigins = parseCorsOrigins(process.env.USER_API_CORS_ORIGINS ?? '')

  app.enableCors({ origin: allowedOrigins, methods: ['POST'] })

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
  Logger.log(`Listening on ${url}/${apiPrefix}`, 'UserAPI')

  if (swaggerEnabled) {
    Logger.log(`Swagger UI: ${url}${swaggerPath}`, 'UserAPI')
  }
}

void bootstrap()
