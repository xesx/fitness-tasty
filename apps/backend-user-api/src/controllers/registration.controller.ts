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
  @Throttle({ default: { ttl: minutes(1), limit: 10 } })
  @UseGuards(ThrottlerGuard)
  async registration(@Body(new ZodValidationPipe(registrationSchema)) body: RegistrationDto) {
    return await this.registrationService.registration(body)
  }
}
