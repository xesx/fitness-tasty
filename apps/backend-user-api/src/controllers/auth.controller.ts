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
import { ThrottlerGuard } from '@nestjs/throttler'

import { type AuthenticatedRequest, SessionGuard } from '../guards'
import { apiCredentials } from '../openapi'
import { ZodValidationPipe } from '../pipes'
import { type LoginDto, loginSchema } from '../schemas'
import { AuthService } from '../services'

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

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
