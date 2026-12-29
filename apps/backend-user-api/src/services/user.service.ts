import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'

import lib from '@ft/lib'
import {
  RepoTransaction,
  type RepoTrx,
  USER_ATTRIBUTE_DEFAULTS,
  UserAttributeKey,
  UserAttributeRepo,
  UserIndicatorRepo,
  type UserProfile,
  UserRepo,
} from '@ft/repo'

import {
  type Measurement,
  type MeasurementList,
  measurementTypes,
  type RecordWeightDto,
  type UpdateProfileDto,
  userAttributeSchema,
  userDetailsSchema,
  userProfileSchema,
  weightSchema,
} from '../schemas'

type HistoryParams = { userId: number; original: Measurement }
type MeasurementDateParams = { measurement: Measurement; original?: Measurement }

function minMeasurementDate() {
  // TODO: проверять платную подписку пользователя, когда появятся тарифы.
  const isPaid = false

  if (isPaid) {
    return null
  }

  const start = new Date()
  start.setUTCDate(start.getUTCDate() - 7)
  return lib.date.formatDate({ date: start, format: 'YYYY-MM-DD' })
}

function checkMeasurementDate({ measurement, original }: MeasurementDateParams) {
  const minDate = minMeasurementDate()

  if (!minDate || measurement.date >= minDate) {
    return
  }

  // За старую дату можно исправить или удалить уже сохранённые значения.
  if (
    original?.date === measurement.date &&
    measurementTypes.every(
      (type) => measurement[type] === undefined || original[type] !== undefined,
    )
  ) {
    return
  }

  throw new ForbiddenException({
    code: 'MEASUREMENT_DATE_LIMIT',
    message: 'Для добавления измерений старше семи дней нужна платная подписка.',
    minMeasurementDate: minDate,
  })
}

@Injectable()
export class UserService {
  constructor(
    private readonly userRepo: UserRepo,
    private readonly transaction: RepoTransaction,
    private readonly indicators: UserIndicatorRepo,
    private readonly userAttributeRepo: UserAttributeRepo,
  ) {}

  async updateProfile({
    id,
    firstName,
    lastName,
    middleName,
    gender,
    height,
    birthDate,
    phone,
  }: UpdateProfileDto & { id: number }) {
    const user = await this.userRepo.update({
      id,
      firstName,
      lastName,
      middleName,
      gender,
      height,
      birthDate: typeof birthDate === 'string' ? new Date(birthDate) : birthDate,
      phone,
    })
    return await this.withWeight(userDetailsSchema.parse(user))
  }

  async withWeight(user: UserProfile) {
    const latest = await this.indicators.findLatest({ userId: user.id, type: 'weight' })
    const weight = weightSchema.safeParse(latest?.value)
    return userProfileSchema.parse({ ...user, weight: weight.data ?? null })
  }

  async recordWeight({ userId, date, weight }: RecordWeightDto & { userId: number }) {
    await this.recordMeasurements({ userId, measurement: { date, weight } })
    return { date, weight }
  }

  async recordMeasurements({ userId, measurement }: { userId: number; measurement: Measurement }) {
    checkMeasurementDate({ measurement })
    const date = new Date(measurement.date)

    await this.transaction.run(async (trx) => {
      for (const type of measurementTypes) {
        const value = measurement[type]

        if (value !== undefined) {
          await this.indicators.upsert({ userId, type, date, value, trx })
        }
      }
    })

    return measurement
  }

  private async checkDay({ userId, original, trx }: HistoryParams & { trx: RepoTrx }) {
    const date = new Date(original.date)
    const rows = await this.indicators.findByDate({ userId, date, types: measurementTypes, trx })

    if (!rows.length) {
      throw new NotFoundException('Измерения за эту дату не найдены')
    }

    for (const type of measurementTypes) {
      const row = rows.find((row) => row.type === type)

      if (row?.value !== original[type]) {
        throw new ConflictException('Измерения изменились. Обновите страницу.')
      }
    }
  }

  async updateMeasurements({
    userId,
    original,
    measurement,
  }: HistoryParams & { measurement: Measurement }) {
    checkMeasurementDate({ measurement, original })
    const date = new Date(measurement.date)
    const moving = original.date !== measurement.date

    await this.transaction.run(async (trx) => {
      await this.checkDay({ userId, original, trx })

      if (moving) {
        const existing = await this.indicators.findByDate({
          userId,
          date,
          types: measurementTypes,
          trx,
        })

        if (existing.length) {
          throw new ConflictException('За эту дату уже есть измерения')
        }
      }

      const previousDate = new Date(original.date)
      const removed = measurementTypes.filter(
        (type) => original[type] !== undefined && measurement[type] === undefined,
      )

      if (removed.length) {
        await this.indicators.deleteByDate({ userId, date: previousDate, types: removed, trx })
      }

      if (moving) {
        await this.indicators.moveByDate({
          userId,
          date: previousDate,
          newDate: date,
          types: measurementTypes,
          trx,
        })
      }

      for (const type of measurementTypes) {
        const value = measurement[type]

        if (value === undefined || value === original[type]) {
          continue
        }

        await this.indicators.upsert({ userId, type, date, value, trx })
      }
    })

    return measurement
  }

  async deleteMeasurements({ userId, original }: HistoryParams) {
    const date = new Date(original.date)

    await this.transaction.run(async (trx) => {
      await this.checkDay({ userId, original, trx })
      await this.indicators.deleteByDate({ userId, date, types: measurementTypes, trx })
    })

    return original
  }

  async findMeasurements({ userId, cursor }: MeasurementList & { userId: number }) {
    const pageSize = 31
    const minDate = minMeasurementDate()

    // Уникальный ключ ограничивает число строк за день числом показателей.
    const rows = await this.indicators.list({
      userId,
      types: measurementTypes,
      before: cursor ? new Date(cursor) : undefined,
      take: pageSize * measurementTypes.length + 1,
    })
    const days = new Map<string, Measurement>()
    let lastDate: string | null = null

    for (const row of rows) {
      const date = lib.date.formatDate({ date: row.date, format: 'YYYY-MM-DD' })

      if (date !== lastDate && days.size === pageSize) {
        return {
          measurements: Array.from(days.values()),
          nextCursor: lastDate,
          minMeasurementDate: minDate,
        }
      }

      const day: Measurement = days.get(date) ?? { date }
      const type = row.type as keyof Omit<Measurement, 'date'>

      if (typeof row.value === 'number' && row.value > 0) {
        day[type] = row.value
        days.set(date, day)
        lastDate = date
      }
    }

    return {
      measurements: Array.from(days.values()),
      nextCursor: null,
      minMeasurementDate: minDate,
    }
  }

  async findAttributes(userId: number) {
    const attributes = await this.userAttributeRepo.findAllByUserId({ userId })
    const byKey = new Map(attributes.map((attribute) => [attribute.key, attribute]))

    const result = Object.values(UserAttributeKey).map(
      (key) => byKey.get(key) ?? { key, value: USER_ATTRIBUTE_DEFAULTS[key], updatedAt: null },
    )

    return userAttributeSchema.array().parse(result)
  }

  async findById(id: number) {
    const user = await this.userRepo.findById({ id })
    return userDetailsSchema.nullable().parse(user)
  }

  async findForLogin(identifier: { username: string } | { email: string }) {
    if ('email' in identifier) {
      return await this.findByEmail(identifier.email)
    }

    const { username } = identifier
    const user = await this.userRepo.findByUsername({ username })
    return userDetailsSchema.nullable().parse(user)
  }

  async findByEmail(email: string) {
    const user = await this.userRepo.findByEmail({ email })

    if (user) {
      return userDetailsSchema.parse(user)
    }

    const pending = await this.userAttributeRepo.findUniqueByKeyAndValue({
      key: UserAttributeKey.not_comfirmed_email,
      value: email,
    })

    if (!pending) {
      return null
    }

    const profile = await this.userRepo.findById({ id: pending.userId })
    return profile?.email === null ? userDetailsSchema.parse(profile) : null
  }
}
