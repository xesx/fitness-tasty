import { applyDecorators, UseGuards } from '@nestjs/common'
import {
  minutes,
  Throttle,
  type ThrottlerGenerateKeyFunction,
  ThrottlerGuard,
} from '@nestjs/throttler'

import { SessionGuard } from './session.guard'

const generateKey: ThrottlerGenerateKeyFunction = (_context, ip) => `session:${ip}`

export function RequireSession() {
  return applyDecorators(
    Throttle({ default: { ttl: minutes(1), limit: 120, generateKey } }),
    UseGuards(ThrottlerGuard, SessionGuard),
  )
}
