import {
  Body,
  Controller,
  Header,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common'
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger'
import { minutes, Throttle, ThrottlerGuard } from '@nestjs/throttler'
import { z } from 'zod'

import { type AuthenticatedRequest, SessionGuard } from '../guards'
import { apiCredentials, apiRequest, apiResponse } from '../openapi'
import { ZodValidationPipe } from '../pipes'
import {
  type ForgotPasswordDto,
  forgotPasswordSchema,
  type LoginDto,
  loginSchema,
  type ResetPasswordDto,
  resetPasswordSchema,
} from '../schemas'
import { AuthService, PasswordResetService } from '../services'

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly passwordReset: PasswordResetService,
  ) {}

  @Post('login')
  @ApiOperation({ summary: 'Войти' })
  @apiCredentials(loginSchema)
  @ApiUnauthorizedResponse({ description: 'Неверный логин, адрес почты или пароль' })
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @UseGuards(ThrottlerGuard)
  async login(@Body(new ZodValidationPipe(loginSchema)) body: LoginDto) {
    return await this.auth.login(body)
  }

  @Post('forgot-password')
  @ApiOperation({ summary: 'Запросить ссылку для восстановления пароля' })
  @apiRequest(forgotPasswordSchema)
  @apiResponse(z.object({ accepted: z.boolean() }))
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @Throttle({ default: { ttl: minutes(1), limit: 3 } })
  @UseGuards(ThrottlerGuard)
  async forgotPassword(@Body(new ZodValidationPipe(forgotPasswordSchema)) body: ForgotPasswordDto) {
    return await this.passwordReset.request(body.email)
  }

  @Post('reset-password')
  @ApiOperation({ summary: 'Установить новый пароль по ссылке из письма' })
  @apiRequest(resetPasswordSchema)
  @apiResponse(z.object({ reset: z.boolean() }))
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @Throttle({ default: { ttl: minutes(1), limit: 10 } })
  @UseGuards(ThrottlerGuard)
  async resetPassword(@Body(new ZodValidationPipe(resetPasswordSchema)) body: ResetPasswordDto) {
    return await this.passwordReset.reset(body)
  }

  @Post('logout')
  @ApiOperation({ summary: 'Завершить текущую сессию' })
  @ApiBearerAuth()
  @ApiOkResponse({ description: 'Сессия отозвана' })
  @ApiUnauthorizedResponse({ description: 'Требуется действующая сессия' })
  @HttpCode(HttpStatus.OK)
  @UseGuards(SessionGuard)
  async logout(@Req() request: AuthenticatedRequest) {
    return await this.auth.logout(request.auth.tokenHash)
  }
}
