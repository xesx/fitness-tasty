import { applyDecorators, UseGuards } from '@nestjs/common'
import { Throttle, ThrottlerGuard } from '@nestjs/throttler'

type RateLimitOptions = {
  limit: number
  windowMs: number
}

export function RateLimit({ limit, windowMs }: RateLimitOptions): MethodDecorator {
  return applyDecorators(Throttle({ default: { limit, ttl: windowMs } }), UseGuards(ThrottlerGuard))
}
