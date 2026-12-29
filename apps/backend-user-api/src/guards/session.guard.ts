import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import type { Request, Response } from 'express'

import lib from '@ft/lib'

import { AuthService, type AuthSession } from '../services'

export type AuthenticatedRequest = Request & { auth: AuthSession }

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext) {
    const http = context.switchToHttp()
    const request = http.getRequest<AuthenticatedRequest>()
    const token = /^Bearer ([A-Za-z0-9_-]{43})$/i.exec(request.headers.authorization ?? '')?.[1]
    let session: AuthSession | null = null

    if (token) {
      session = await this.auth.authenticate(token)
    }

    if (!session) {
      http.getResponse<Response>().setHeader('WWW-Authenticate', 'Bearer')
      throw new UnauthorizedException('A valid session is required')
    }

    lib.als.set({ key: 'userId', value: session.user.id })
    request.auth = session
    return true
  }
}
