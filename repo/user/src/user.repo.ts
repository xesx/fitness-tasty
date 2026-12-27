import { Injectable } from '@nestjs/common'

import { EnumUserAttributeKey, Prisma, PrismaLibService, type User } from '@ft/prisma'

import type { RepoTrx } from '../../transaction/src/repo-transaction.js'

export type UserProfile = Pick<User, 'id' | 'email' | 'firstName'>

export type UserListOptions = Pick<
  Prisma.UserFindManyArgs,
  'where' | 'orderBy' | 'cursor' | 'skip' | 'take'
>

type CreateParams = { data: Prisma.UserCreateInput; trx?: RepoTrx }
type EmailParams = { email: string; trx?: RepoTrx }
type NewUserParams = { data: Pick<User, 'firstName' | 'phone'> & { email: string }; trx: RepoTrx }
type ListParams = { options?: UserListOptions; trx?: RepoTrx }
type UpdateParams = { id: number; data: Prisma.UserUpdateInput; trx?: RepoTrx }

@Injectable()
export class UserRepo {
  constructor(private readonly prisma: PrismaLibService) {}

  async create({ data, trx = this.prisma }: CreateParams): Promise<User> {
    return await trx.user.create({ data })
  }

  async isEmailRegistered({ email, trx = this.prisma }: EmailParams): Promise<boolean> {
    // Existing profiles may have mixed-case email addresses and no password.
    const user = await trx.user.findFirst({
      where: {
        OR: [
          { email: { equals: email.replace(/[\\%_]/g, '\\$&'), mode: 'insensitive' } },
          {
            attributes: {
              some: { key: EnumUserAttributeKey.not_comfirmed_email, value: { equals: email } },
            },
          },
        ],
      },
      select: { id: true },
    })
    return user !== null
  }

  async createIfEmailAvailable({ data, trx }: NewUserParams): Promise<User | null> {
    const { email, ...profile } = data

    try {
      const created = await trx.user.create({
        data: {
          ...profile,
          attributes: { create: { key: EnumUserAttributeKey.not_comfirmed_email, value: email } },
        },
      })

      // За время ожидания уникального индекса другая транзакция могла перенести адрес в users.
      const confirmed = await trx.user.findUnique({ where: { email }, select: { id: true } })
      return confirmed ? null : created
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        return null
      }

      throw error
    }
  }

  async findById({ id, trx = this.prisma }: { id: number; trx?: RepoTrx }): Promise<User | null> {
    return await trx.user.findUnique({ where: { id } })
  }

  async findByEmail({ email, trx = this.prisma }: EmailParams): Promise<User | null> {
    return await trx.user.findFirst({
      where: {
        OR: [
          { email },
          {
            email: null,
            attributes: {
              some: { key: EnumUserAttributeKey.not_comfirmed_email, value: { equals: email } },
            },
          },
        ],
      },
    })
  }

  async findMany({ options = {}, trx = this.prisma }: ListParams = {}): Promise<User[]> {
    return await trx.user.findMany(options)
  }

  async update({ id, data, trx = this.prisma }: UpdateParams): Promise<User> {
    return await trx.user.update({ where: { id }, data })
  }

  async delete({ id, trx = this.prisma }: { id: number; trx?: RepoTrx }): Promise<User> {
    return await trx.user.delete({ where: { id } })
  }
}
