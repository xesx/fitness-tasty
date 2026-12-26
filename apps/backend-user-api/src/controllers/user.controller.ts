import { Controller, Header, HttpCode, HttpStatus, Post, Req, UseGuards } from '@nestjs/common'

import { type AuthenticatedRequest, SessionGuard } from '../guards'
import { UserService } from '../services'

@Controller('user')
@UseGuards(SessionGuard)
export class UserController {
  constructor(private readonly users: UserService) {}

  @Post('me')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  me(@Req() request: AuthenticatedRequest) {
    return request.auth.user
  }

  @Post('attributes')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  async attributes(@Req() request: AuthenticatedRequest) {
    return await this.users.findAttributes(request.auth.user.id)
  }
}
