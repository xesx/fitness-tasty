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
import { ThrottlerGuard } from '@nestjs/throttler'

import { type AuthenticatedRequest, SessionGuard } from '../guards'
import { ZodValidationPipe } from '../pipes'
import { type LoginDto, loginSchema } from '../schemas'
import { AuthService } from '../services'

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @UseGuards(ThrottlerGuard)
  login(@Body(new ZodValidationPipe(loginSchema)) body: LoginDto) {
    return this.auth.login(body)
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(SessionGuard)
  logout(@Req() request: AuthenticatedRequest) {
    return this.auth.logout(request.auth.tokenHash)
  }
}
