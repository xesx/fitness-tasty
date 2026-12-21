import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Post,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common'
import { RateLimit } from '../rate-limit.decorator'
import { LoginDto, RegisterDto } from './auth.dto'
import { AuthService } from './auth.service'
import { SessionGuard, type AuthenticatedRequest } from './session.guard'

@Controller('auth')
@UsePipes(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }))
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  @Header('Cache-Control', 'no-store')
  @RateLimit({ limit: 5, windowMs: 60_000 })
  register(@Body() body: RegisterDto) {
    return this.auth.register(body)
  }

  @Post('login')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  @RateLimit({ limit: 10, windowMs: 60_000 })
  login(@Body() body: LoginDto) {
    return this.auth.login(body)
  }

  @Get('me')
  @Header('Cache-Control', 'no-store')
  @UseGuards(SessionGuard)
  me(@Req() request: AuthenticatedRequest) {
    return request.auth.user
  }

  @Post('logout')
  @HttpCode(204)
  @UseGuards(SessionGuard)
  async logout(@Req() request: AuthenticatedRequest) {
    await this.auth.logout(request.auth.tokenHash)
  }
}
