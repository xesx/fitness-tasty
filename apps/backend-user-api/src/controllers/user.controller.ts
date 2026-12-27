import { Controller, Header, HttpCode, HttpStatus, Post, Req, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiUnauthorizedResponse } from '@nestjs/swagger'

import { type AuthenticatedRequest, SessionGuard } from '../guards'
import { apiRequest, apiResponse } from '../openapi'
import { ZodValidationPipe } from '../pipes'
import { updateProfileSchema, userAttributeResponseSchema, userProfileSchema } from '../schemas'
import { UserService } from '../services'

const profilePipe = new ZodValidationPipe(updateProfileSchema)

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

  @Post('update')
  @ApiOperation({ summary: 'Изменить свой профиль' })
  @apiRequest(updateProfileSchema)
  @apiResponse(userProfileSchema)
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  async update(@Req() request: AuthenticatedRequest) {
    const body = profilePipe.transform(request.body)
    return await this.users.updateProfile({ ...body, id: request.auth.user.id })
  }

  @Post('attributes')
  @ApiOperation({ summary: 'Получить атрибуты пользователя' })
  @apiResponse(userAttributeResponseSchema.array())
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  async attributes(@Req() request: AuthenticatedRequest) {
    return await this.users.findAttributes(request.auth.user.id)
  }
}
