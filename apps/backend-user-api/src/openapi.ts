import { applyDecorators } from '@nestjs/common'
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiOkResponse,
  ApiTooManyRequestsResponse,
  type SchemaObject,
} from '@nestjs/swagger'
import { z } from 'zod'

import { userProfileSchema } from './schemas'

const sessionSchema = z.object({
  user: userProfileSchema,
  token: z.string(),
  expiresAt: z.iso.datetime(),
})

export const registrationResponseSchema = z.object({
  id: userProfileSchema.shape.id,
  token: sessionSchema.shape.token,
  expiresAt: sessionSchema.shape.expiresAt,
  confirmationSent: z.boolean().meta({ description: 'Результат отправки письма при регистрации' }),
})

function openApiSchema({ schema, io }: { schema: z.ZodType; io: 'input' | 'output' }) {
  return z.toJSONSchema(schema, { target: 'openapi-3.0', io }) as SchemaObject
}

export function apiResponse(schema: z.ZodType) {
  return ApiOkResponse({ schema: openApiSchema({ schema, io: 'output' }) })
}

export function apiRequest(schema: z.ZodType) {
  return applyDecorators(
    ApiBody({ schema: openApiSchema({ schema, io: 'input' }) }),
    ApiBadRequestResponse({ description: 'Ошибка валидации запроса или недействительная ссылка' }),
    ApiTooManyRequestsResponse({ description: 'Превышен лимит запросов' }),
  )
}

export function apiCredentials(schema: z.ZodType) {
  return applyDecorators(apiRequest(schema), apiResponse(sessionSchema))
}
