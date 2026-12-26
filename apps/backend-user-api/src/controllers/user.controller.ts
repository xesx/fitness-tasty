import { Controller, Header, HttpCode, HttpStatus, Post, Req, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiUnauthorizedResponse } from '@nestjs/swagger'
import { z } from 'zod'

import { type AuthenticatedRequest, SessionGuard } from '../guards'
import { apiResponse } from '../openapi'
import { userAttributeSchema, userProfileSchema } from '../schemas'
import { UserService } from '../services'

@Controller('user')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Требуется действующая сессия' })
@UseGuards(SessionGuard)
export class UserController {
  constructor(private readonly users: UserService) {}

  @Post('me')
  @ApiOperation({ summary: 'Получить профиль' })
  @apiResponse(userProfileSchema)
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  me(@Req() request: AuthenticatedRequest) {
    return request.auth.user
  }

  @Post('attributes')
  @ApiOperation({ summary: 'Получить атрибуты пользователя' })
  @apiResponse(userAttributeSchema.extend({ updatedAt: z.iso.datetime().nullable() }).array())
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  async attributes(@Req() request: AuthenticatedRequest) {
    return await this.users.findAttributes(request.auth.user.id)
  }
}
