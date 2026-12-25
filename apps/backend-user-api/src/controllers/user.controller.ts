import { Controller, Header, HttpCode, HttpStatus, Post, Req, UseGuards } from '@nestjs/common'

import { type AuthenticatedRequest, SessionGuard } from '../guards'

@Controller('user')
export class UserController {
  @Post('me')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @UseGuards(SessionGuard)
  me(@Req() request: AuthenticatedRequest) {
    return request.auth.user
  }
}
