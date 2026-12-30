import { Controller, HttpCode, HttpStatus, Post } from '@nestjs/common'
import { ApiOperation } from '@nestjs/swagger'
import { z } from 'zod'

import { SystemSettingRepo } from '@ft/repo'

import { apiResponse } from '../openapi'

@Controller('system-settings')
export class SystemSettingsController {
  constructor(private readonly settings: SystemSettingRepo) {}

  @Post()
  @ApiOperation({ summary: 'Получить публичные системные настройки' })
  @apiResponse(z.array(z.object({ key: z.string(), value: z.unknown() })))
  @HttpCode(HttpStatus.OK)
  async list() {
    return await this.settings.findMany({ isUserVisible: true })
  }
}
