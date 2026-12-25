import { Body, Controller, Header, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common'
import { minutes, Throttle, ThrottlerGuard } from '@nestjs/throttler'

import { ZodValidationPipe } from '../pipes'
import { type RegistrationDto, registrationSchema } from '../schemas'
import { RegistrationService } from '../services'

@Controller('registration')
export class RegistrationController {
  constructor(private readonly registrationService: RegistrationService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @Throttle({ default: { ttl: minutes(1), limit: 5 } })
  @UseGuards(ThrottlerGuard)
  registration(@Body(new ZodValidationPipe(registrationSchema)) body: RegistrationDto) {
    return this.registrationService.registration(body)
  }
}
