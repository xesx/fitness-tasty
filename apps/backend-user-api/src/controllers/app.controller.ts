import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common'
import { ApiBody, ApiOperation } from '@nestjs/swagger'
import { z } from 'zod'

import { apiResponse } from '../openapi'

@Controller()
export class AppController {
  @Post('health')
  @ApiOperation({ summary: 'Проверить доступность API' })
  @apiResponse(z.object({ status: z.literal('ok') }))
  @HttpCode(HttpStatus.OK)
  health() {
    return { status: 'ok' }
  }

  @Post('echo')
  @ApiOperation({ summary: 'Вернуть переданные данные' })
  @ApiBody({ schema: {} })
  @apiResponse(z.object({ data: z.unknown() }))
  @HttpCode(HttpStatus.OK)
  echo(@Body() body: unknown) {
    return { data: body }
  }
}
