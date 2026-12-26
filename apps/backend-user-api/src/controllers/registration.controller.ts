import { Body, Controller, Header, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common'
import { ApiConflictResponse, ApiOperation } from '@nestjs/swagger'
import { minutes, Throttle, ThrottlerGuard } from '@nestjs/throttler'

import { apiCredentials } from '../openapi'
import { ZodValidationPipe } from '../pipes'
import { type RegistrationDto, registrationSchema } from '../schemas'
import { RegistrationService } from '../services'

@Controller('registration')
export class RegistrationController {
  constructor(private readonly registrationService: RegistrationService) {}

  @Post()
  @ApiOperation({ summary: 'Зарегистрироваться' })
  @apiCredentials(registrationSchema)
  @ApiConflictResponse({ description: 'Email уже зарегистрирован' })
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @Throttle({ default: { ttl: minutes(1), limit: 10 } })
  @UseGuards(ThrottlerGuard)
  async registration(@Body(new ZodValidationPipe(registrationSchema)) body: RegistrationDto) {
    return await this.registrationService.registration(body)
  }
}
