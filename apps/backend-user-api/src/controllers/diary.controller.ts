import { Controller, Header, HttpCode, HttpStatus, Post, Req, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiUnauthorizedResponse } from '@nestjs/swagger'

import { type AuthenticatedRequest, SessionGuard } from '../guards'
import { apiRequest, apiResponse } from '../openapi'
import { ZodValidationPipe } from '../pipes'
import {
  diaryCreateSchema,
  diaryEntriesSchema,
  diaryIdSchema,
  diaryListSchema,
  diarySavedSchema,
  diaryUpdateSchema,
} from '../schemas'
import { DiaryService } from '../services'

const createPipe = new ZodValidationPipe(diaryCreateSchema)
const updatePipe = new ZodValidationPipe(diaryUpdateSchema)
const deletePipe = new ZodValidationPipe(diaryIdSchema)
const listPipe = new ZodValidationPipe(diaryListSchema)

@Controller('diary')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Требуется действующая сессия' })
@UseGuards(SessionGuard)
export class DiaryController {
  constructor(private readonly diary: DiaryService) {}

  @Post('list')
  @ApiOperation({ summary: 'Получить до 10 записей дневника с учётом фильтров' })
  @apiRequest(diaryListSchema)
  @apiResponse(diaryEntriesSchema)
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  async list(@Req() request: AuthenticatedRequest) {
    const body = listPipe.transform(request.body)
    return await this.diary.list({ ...body, userId: request.auth.user.id })
  }

  @Post('create')
  @ApiOperation({ summary: 'Добавить запись в свой дневник' })
  @apiRequest(diaryCreateSchema)
  @apiResponse(diarySavedSchema)
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  async create(@Req() request: AuthenticatedRequest) {
    const body = createPipe.transform(request.body)
    return await this.diary.create({ ...body, userId: request.auth.user.id })
  }

  @Post('update')
  @ApiOperation({ summary: 'Изменить запись своего дневника' })
  @apiRequest(diaryUpdateSchema)
  @apiResponse(diarySavedSchema)
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  async update(@Req() request: AuthenticatedRequest) {
    const body = updatePipe.transform(request.body)
    return await this.diary.update({ ...body, userId: request.auth.user.id })
  }

  @Post('delete')
  @ApiOperation({ summary: 'Удалить запись своего дневника' })
  @apiRequest(diaryIdSchema)
  @apiResponse(diaryIdSchema)
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  async delete(@Req() request: AuthenticatedRequest) {
    const { id } = deletePipe.transform(request.body)
    return await this.diary.delete({ id, userId: request.auth.user.id })
  }
}
