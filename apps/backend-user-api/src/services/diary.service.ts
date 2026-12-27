import { randomUUID } from 'node:crypto'

import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common'

import { type DiaryRecord, DiaryRepo } from '@ft/repo'

import type { DiaryCreate, DiaryList, DiaryUpdate } from '../schemas'
import { PublicS3erService } from './public-s3er.service'

type SaveParams = (DiaryCreate | DiaryUpdate) & { userId: number }
const jpegPrefix = 'data:image/jpeg;base64,'

function labels(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item) => typeof item === 'string') : []
}

@Injectable()
export class DiaryService {
  private readonly logger = new Logger(DiaryService.name)

  constructor(
    private readonly diary: DiaryRepo,
    private readonly storage: PublicS3erService,
  ) {}

  private async removePhoto(photo: string) {
    const key = photo.match(/(?:^|\/)(diary\/[a-f0-9-]{36}\.jpg)$/)?.[1]

    if (!key) {
      return
    }

    try {
      if ((await this.storage.getUrl({ key })) === photo) {
        await this.storage.delete({ key })
      }
    } catch (error) {
      this.logger.error('Не удалось удалить фото дневника', error)
    }
  }

  async create(params: DiaryCreate & { userId: number }) {
    return await this.save(params)
  }

  async update(params: DiaryUpdate & { userId: number }) {
    return await this.save(params)
  }

  private async save(params: SaveParams) {
    const { userId, datetime } = params
    const id = 'id' in params ? params.id : undefined
    const current = id === undefined ? null : await this.diary.findById({ userId, id })

    if (id !== undefined && !current) {
      throw new NotFoundException('Запись не найдена')
    }

    const previous = current?.meal?.photo
    let photo = params.type === 'MEAL' ? params.photo : undefined
    let uploadedKey: string | undefined

    if (photo?.startsWith(jpegPrefix)) {
      const body = Buffer.from(photo.slice(jpegPrefix.length), 'base64')

      if (body.length < 4 || body.at(-2) !== 0xff || body.at(-1) !== 0xd9) {
        throw new BadRequestException('Некорректное фото')
      }

      uploadedKey = `diary/${randomUUID()}.jpg`
      photo = await this.storage.getUrl({ key: uploadedKey })
      await this.storage.upload({ key: uploadedKey, body, contentType: 'image/jpeg' })
    } else if (photo && photo !== previous) {
      throw new BadRequestException('Ссылка не соответствует фото записи')
    }

    const entry = { ...params, datetime: new Date(datetime), photo }
    let result: { id: number } | null

    try {
      result =
        current && id !== undefined
          ? await this.diary.update({
              ...entry,
              id,
              currentType: current.type,
              updatedAt: current.updatedAt,
            })
          : await this.diary.create(entry)

      if (!result) {
        throw new ConflictException('Запись изменилась. Обновите страницу.')
      }
    } catch (error) {
      if (uploadedKey && photo) {
        await this.removePhoto(photo)
      }

      throw error
    }

    if (previous && previous !== photo) {
      await this.removePhoto(previous)
    }

    return photo ? { ...result, photo } : result
  }

  async delete({ userId, id }: { userId: number; id: number }) {
    const current = await this.diary.findById({ userId, id })

    if (!current) {
      throw new NotFoundException('Запись не найдена')
    }

    const result = await this.diary.delete({ userId, id, updatedAt: current.updatedAt })

    if (!result.count) {
      throw new ConflictException('Запись изменилась. Обновите страницу.')
    }

    if (current.meal?.photo) {
      await this.removePhoto(current.meal.photo)
    }

    return { id }
  }

  async list({ userId, from, until, type, cursor }: DiaryList & { userId: number }) {
    const pageSize = 10

    const rows = await this.diary.list({
      take: pageSize + 1,
      cursor: cursor ? { datetime: new Date(cursor.datetime), id: cursor.id } : undefined,
      userId,
      type,
      from: from ? new Date(from) : undefined,
      until: until ? new Date(until) : undefined,
    })

    const entries = rows
      .slice(0, pageSize)
      .map(({ id, datetime, comment, meal, hunger, thought }) => {
        const fields = { id, datetime: datetime.toISOString(), comment: comment ?? undefined }
        let entry: DiaryRecord

        if (meal) {
          entry = {
            type: 'MEAL',
            mealType: meal.mealType,
            food: meal.food,
            photo: meal.photo ?? undefined,
            context: labels(meal.context),
            hungerLevelBefore: meal.hungerLevelBefore ?? undefined,
            fullnessLevelAfter: meal.fullnessLevelAfter ?? undefined,
          }
        } else if (hunger) {
          entry = {
            type: 'HUNGER',
            hungerLevel: hunger.hungerLevel,
            reasons: labels(hunger.reasons),
          }
        } else if (thought) {
          entry = { type: 'THOUGHT', mood: thought.mood ?? undefined, comment: thought.comment }
        } else {
          throw new Error('Missing diary entry details')
        }

        return { ...fields, ...entry }
      })

    if (cursor === undefined) {
      return entries
    }

    const last = entries.at(-1)
    const nextCursor =
      rows.length > pageSize && last ? { id: last.id, datetime: last.datetime } : null
    return { entries, nextCursor }
  }
}
