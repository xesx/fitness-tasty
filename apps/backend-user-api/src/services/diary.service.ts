import { randomUUID } from 'node:crypto'

import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common'

import lib from '@ft/lib'
import { type DiaryRecord, DiaryRepo, SystemSettingRepo } from '@ft/repo'

import { type DiaryCreate, type DiaryList, type DiaryUpdate, maxPhotoBytes } from '../schemas'
import { PublicS3erService } from './public-s3er.service'

type SaveParams = (DiaryCreate | DiaryUpdate) & { userId: number }

function decodePhoto(photo: string) {
  const [header, encoded] = photo.split(';base64,')
  const contentType = header.slice('data:'.length)
  const body = Buffer.from(encoded, 'base64')

  if (body.length > maxPhotoBytes) {
    throw new BadRequestException('Размер фото превышает 1 МБ')
  }

  const signature = body.toString('latin1', 0, 12)
  const formats: Record<string, boolean> = {
    'image/jpeg': signature.startsWith('\xff\xd8\xff') && body.includes('\xff\xd9', 3, 'latin1'),
    'image/png': signature.startsWith('\x89PNG\r\n\x1a\n'),
    'image/webp': signature.startsWith('RIFF') && signature.endsWith('WEBP'),
    'image/gif': signature.startsWith('GIF87a') || signature.startsWith('GIF89a'),
    'image/avif': signature.slice(4) === 'ftypavif' || signature.slice(4) === 'ftypavis',
    'image/bmp': signature.startsWith('BM'),
  }

  if (!formats[contentType]) {
    throw new BadRequestException('Некорректное фото')
  }

  const extension = contentType === 'image/jpeg' ? 'jpg' : contentType.slice('image/'.length)
  return { body, contentType, extension }
}

function labels(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item) => typeof item === 'string') : []
}

@Injectable()
export class DiaryService {
  constructor(
    private readonly diary: DiaryRepo,
    private readonly settings: SystemSettingRepo,
    private readonly storage: PublicS3erService,
  ) {}

  private async removePhoto(photo: string) {
    const key = photo.match(
      /(?:^|\/)(diary\/(?:\d{4}\/\d{4}\/)?[a-f0-9-]{36}\.(?:jpg|png|webp|gif|avif|bmp))$/,
    )?.[1]

    if (!key) {
      return
    }

    try {
      if ((await this.storage.getUrl({ key })) === photo) {
        await this.storage.delete({ key })
      }
    } catch (error) {
      lib.log.error('DiaryService_removePhoto_10', { error })
    }
  }

  private async entryLimit() {
    // TODO: проверять платную подписку пользователя, когда появятся тарифы.
    const isPaid = false

    if (isPaid) {
      return 15
    }

    const key = 'diary_free_daily_entry_limit'
    const setting = await this.settings.findByKey({ key })
    const limit = setting?.value

    if (typeof limit !== 'number' || !Number.isInteger(limit) || limit < 1 || limit > 2147483647) {
      throw new Error(`Invalid system setting: ${key}`)
    }

    return limit
  }

  private async creationLimit({ userId, limit }: { userId: number; limit: number }) {
    const nextAllowedAt = await this.diary.findNextCreationAt({ userId, limit })

    if (!nextAllowedAt) {
      return null
    }

    const message = `За 24 часа можно добавить до ${limit} записей. Лимит исчерпан.`
    return { message, nextAllowedAt: nextAllowedAt.toISOString() }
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
    const image = photo?.startsWith('data:') ? decodePhoto(photo) : null

    if (!image && photo && photo !== previous) {
      throw new BadRequestException('Ссылка не соответствует фото записи')
    }

    let reservedAt: Date | null = null

    if (!current) {
      const limit = await this.entryLimit()
      reservedAt = await this.diary.reserveCreation({ userId, limit })

      if (!reservedAt) {
        const creationLimit = await this.creationLimit({ userId, limit })
        const message = 'Лимит записей изменился. Повторите попытку.'
        const response = { code: 'DIARY_DAILY_LIMIT', message, ...creationLimit }

        throw new HttpException(response, HttpStatus.TOO_MANY_REQUESTS)
      }
    }

    let uploaded = false
    let result: { id: number } | null

    try {
      if (image) {
        const { body, contentType, extension } = image
        const datePath = lib.date.formatDate({ date: new Date(datetime), format: 'YYYY/MMDD' })
        const key = `diary/${datePath}/${randomUUID()}.${extension}`
        photo = await this.storage.getUrl({ key })

        await this.storage.upload({ key, body, contentType })
        uploaded = true
      }

      const entry = { ...params, datetime: new Date(datetime), photo }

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
      if (uploaded && photo) {
        await this.removePhoto(photo)
      }

      if (reservedAt) {
        await this.diary.releaseCreation({ userId, reservedAt })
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
    const limit = await this.entryLimit()
    const creationLimit = await this.creationLimit({ userId, limit })
    return { entries, nextCursor, creationLimit }
  }
}
