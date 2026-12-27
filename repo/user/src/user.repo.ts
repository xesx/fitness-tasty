import { Inject, Injectable } from '@nestjs/common'

import type { User } from '@ft/prisma'
import { PrismaLibService } from '@ft/prisma'
import type { RepoTrx } from '@ft/repo'

type Client = Pick<RepoTrx, 'user'>

export type UserProfile = Pick<
  User,
  | 'id'
  | 'username'
  | 'email'
  | 'firstName'
  | 'gender'
  | 'height'
  | 'lastName'
  | 'middleName'
  | 'phone'
> & { birthDate: string | null }

type UserData = Partial<
  Pick<
    User,
    | 'email'
    | 'firstName'
    | 'lastName'
    | 'middleName'
    | 'gender'
    | 'photo'
    | 'phone'
    | 'telegramId'
    | 'maxId'
    | 'height'
    | 'birthDate'
  >
>
type CreateParams = UserData & { username: string; firstName: string; trx?: Client }
type UsernameParams = { username: string; trx?: Client }
type EmailParams = { email: string; ignoreCase?: boolean; trx?: Client }
type UpdateParams = UserData & { id: number; trx?: Client }

@Injectable()
export class UserRepo {
  constructor(@Inject(PrismaLibService) private readonly prisma: Client) {}

  async create({
    username,
    email,
    firstName,
    lastName,
    middleName,
    gender,
    photo,
    phone,
    telegramId,
    maxId,
    height,
    birthDate,
    trx = this.prisma,
  }: CreateParams): Promise<User> {
    return await trx.user.create({
      data: {
        username,
        email,
        firstName,
        lastName,
        middleName,
        gender,
        photo,
        phone,
        telegramId,
        maxId,
        height,
        birthDate,
      },
    })
  }

  async findById({ id, trx = this.prisma }: { id: number; trx?: Client }): Promise<User | null> {
    return await trx.user.findUnique({ where: { id } })
  }

  async findByUsername({ username, trx = this.prisma }: UsernameParams): Promise<User | null> {
    return await trx.user.findUnique({ where: { username } })
  }

  async findByEmail({
    email,
    ignoreCase = false,
    trx = this.prisma,
  }: EmailParams): Promise<User | null> {
    if (ignoreCase) {
      const escapedEmail = email.replace(/[\\%_]/g, '\\$&')
      return await trx.user.findFirst({
        where: { email: { equals: escapedEmail, mode: 'insensitive' } },
      })
    }

    return await trx.user.findUnique({ where: { email } })
  }

  async update({
    id,
    email,
    firstName,
    lastName,
    middleName,
    gender,
    photo,
    phone,
    telegramId,
    maxId,
    height,
    birthDate,
    trx = this.prisma,
  }: UpdateParams): Promise<User> {
    return await trx.user.update({
      where: { id },
      data: {
        email,
        firstName,
        lastName,
        middleName,
        gender,
        photo,
        phone,
        telegramId,
        maxId,
        height,
        birthDate,
      },
    })
  }
}
