import {
  BadRequestException,
  Controller,
  Header,
  HttpCode,
  HttpStatus,
  Post,
  Req,
} from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiUnauthorizedResponse } from '@nestjs/swagger'

import { type AuthenticatedRequest, RequireSession } from '../guards'
import { apiRequest, apiResponse } from '../openapi'
import { ZodValidationPipe } from '../pipes'
import {
  editMeasurementsSchema,
  measurementListSchema,
  measurementPageSchema,
  measurementSchema,
  recordWeightSchema,
  updateProfileSchema,
  userAttributeResponseSchema,
  userProfileSchema,
} from '../schemas'
import { UserService } from '../services'

const editMeasurementsPipe = new ZodValidationPipe(editMeasurementsSchema)
const listPipe = new ZodValidationPipe(measurementListSchema)
const measurementPipe = new ZodValidationPipe(measurementSchema)
const weightPipe = new ZodValidationPipe(recordWeightSchema)
const profilePipe = new ZodValidationPipe(updateProfileSchema)

@Controller('user')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Требуется действующая сессия' })
@RequireSession()
export class UserController {
  constructor(private readonly users: UserService) {}

  @Post('me')
  @ApiOperation({ summary: 'Получить профиль' })
  @apiResponse(userProfileSchema)
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  async me(@Req() request: AuthenticatedRequest) {
    return await this.users.withWeight(request.auth.user)
  }

  @Post('update')
  @ApiOperation({ summary: 'Изменить свой профиль' })
  @apiRequest(updateProfileSchema)
  @apiResponse(userProfileSchema)
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  async update(@Req() request: AuthenticatedRequest) {
    const body = profilePipe.transform(request.body)

    if (!body.gender && !request.auth.user.gender) {
      throw new BadRequestException('Выберите пол')
    }

    return await this.users.updateProfile({ ...body, id: request.auth.user.id })
  }

  @Post('weight')
  @ApiOperation({ summary: 'Записать измерение веса' })
  @apiRequest(recordWeightSchema)
  @apiResponse(recordWeightSchema)
  @HttpCode(HttpStatus.OK)
  async recordWeight(@Req() request: AuthenticatedRequest) {
    const body = weightPipe.transform(request.body)
    return await this.users.recordWeight({ ...body, userId: request.auth.user.id })
  }

  @Post('progress/list')
  @ApiOperation({ summary: 'Получить измерения за 31 дату от новых к старым' })
  @apiRequest(measurementListSchema)
  @apiResponse(measurementPageSchema)
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  async progress(@Req() request: AuthenticatedRequest) {
    const body = listPipe.transform(request.body === undefined ? {} : request.body)
    return await this.users.findMeasurements({ ...body, userId: request.auth.user.id })
  }

  @Post('progress/create')
  @ApiOperation({ summary: 'Записать вес и обхваты за выбранную дату' })
  @apiRequest(measurementSchema)
  @apiResponse(measurementSchema)
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  async recordMeasurements(@Req() request: AuthenticatedRequest) {
    const body = measurementPipe.transform(request.body)
    return await this.users.recordMeasurements({ measurement: body, userId: request.auth.user.id })
  }

  @Post('progress/update')
  @ApiOperation({ summary: 'Изменить измерения за день' })
  @apiRequest(editMeasurementsSchema)
  @apiResponse(measurementSchema)
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  async updateMeasurements(@Req() request: AuthenticatedRequest) {
    const body = editMeasurementsPipe.transform(request.body)
    return await this.users.updateMeasurements({ ...body, userId: request.auth.user.id })
  }

  @Post('progress/delete')
  @ApiOperation({ summary: 'Удалить измерения за день' })
  @apiRequest(measurementSchema)
  @apiResponse(measurementSchema)
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  async deleteMeasurements(@Req() request: AuthenticatedRequest) {
    const original = measurementPipe.transform(request.body)
    return await this.users.deleteMeasurements({ original, userId: request.auth.user.id })
  }

  @Post('attributes')
  @ApiOperation({ summary: 'Получить атрибуты пользователя' })
  @apiResponse(userAttributeResponseSchema.array())
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  async attributes(@Req() request: AuthenticatedRequest) {
    return await this.users.findAttributes(request.auth.user.id)
  }
}
