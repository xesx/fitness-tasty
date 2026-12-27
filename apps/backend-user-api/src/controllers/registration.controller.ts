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
import { ApiBearerAuth, ApiConflictResponse, ApiOperation } from '@nestjs/swagger'
import { minutes, Throttle, ThrottlerGuard } from '@nestjs/throttler'
import { z } from 'zod'

import { type AuthenticatedRequest, SessionGuard } from '../guards'
import { apiRequest, apiResponse, registrationResponseSchema } from '../openapi'
import { ZodValidationPipe } from '../pipes'
import {
  type ConfirmEmailDto,
  confirmEmailSchema,
  type RegistrationDto,
  registrationSchema,
} from '../schemas'
import { EmailConfirmationService, RegistrationService } from '../services'

@Controller('registration')
export class RegistrationController {
  constructor(
    private readonly registrationService: RegistrationService,
    private readonly confirmation: EmailConfirmationService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Зарегистрироваться' })
  @apiRequest(registrationSchema)
  @apiResponse(registrationResponseSchema)
  @ApiConflictResponse({ description: 'Логин или почта уже заняты' })
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @Throttle({ default: { ttl: minutes(1), limit: 10 } })
  @UseGuards(ThrottlerGuard)
  async registration(@Body(new ZodValidationPipe(registrationSchema)) body: RegistrationDto) {
    return await this.registrationService.registration(body)
  }

  @Post('confirm-email')
  @ApiOperation({ summary: 'Подтвердить адрес из письма' })
  @apiRequest(confirmEmailSchema)
  @apiResponse(z.object({ confirmed: z.boolean() }))
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @Throttle({ default: { ttl: minutes(1), limit: 10 } })
  @UseGuards(ThrottlerGuard)
  async confirmEmail(@Body(new ZodValidationPipe(confirmEmailSchema)) body: ConfirmEmailDto) {
    return await this.confirmation.confirm(body.token)
  }

  @Post('resend-email')
  @ApiOperation({ summary: 'Повторно отправить письмо для подтверждения почты' })
  @ApiBearerAuth()
  @apiResponse(z.object({ sent: z.boolean() }))
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @Throttle({ default: { ttl: minutes(1), limit: 2 } })
  @UseGuards(ThrottlerGuard, SessionGuard)
  async resendEmail(@Req() request: AuthenticatedRequest) {
    const sent = await this.confirmation.send(request.auth.user.id)
    return { sent }
  }
}
