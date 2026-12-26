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

function openApiSchema({ schema, io }: { schema: z.ZodType; io: 'input' | 'output' }) {
  return z.toJSONSchema(schema, { target: 'openapi-3.0', io }) as SchemaObject
}

export function apiResponse(schema: z.ZodType) {
  return ApiOkResponse({ schema: openApiSchema({ schema, io: 'output' }) })
}

export function apiCredentials(schema: z.ZodType) {
  return applyDecorators(
    ApiBody({ schema: openApiSchema({ schema, io: 'input' }) }),
    apiResponse(sessionSchema),
    ApiBadRequestResponse({ description: 'Ошибка валидации запроса' }),
    ApiTooManyRequestsResponse({ description: 'Превышен лимит запросов' }),
  )
}
