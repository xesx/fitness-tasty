import { Injectable } from '@nestjs/common'

import { type Prisma, PrismaLibService, type User } from '@ft/prisma'

import type { RepoTrx } from '../../transaction/src/repo-transaction.js'

export type UserProfile = Pick<User, 'id' | 'email' | 'firstName'>

export type UserListOptions = Pick<
  Prisma.UserFindManyArgs,
  'where' | 'orderBy' | 'cursor' | 'skip' | 'take'
>

@Injectable()
export class UserRepo {
  constructor(private readonly prisma: PrismaLibService) {}

  async create(data: Prisma.UserCreateInput, trx: RepoTrx = this.prisma): Promise<User> {
    return await trx.user.create({ data })
  }

  async isEmailRegistered(email: string, trx: RepoTrx = this.prisma): Promise<boolean> {
    // Existing profiles may have mixed-case email addresses and no password.
    const user = await trx.user.findFirst({
      where: { email: { equals: email.replace(/[\\%_]/g, '\\$&'), mode: 'insensitive' } },
      select: { id: true },
    })
    return user !== null
  }

  async createIfEmailAvailable(
    data: Pick<User, 'email' | 'firstName'>,
    trx: RepoTrx = this.prisma,
  ): Promise<User | null> {
    const [user] = await trx.user.createManyAndReturn({ data, skipDuplicates: true })
    return user ?? null
  }

  async findById(id: number, trx: RepoTrx = this.prisma): Promise<User | null> {
    return await trx.user.findUnique({ where: { id } })
  }

  async findByEmail(email: string, trx: RepoTrx = this.prisma): Promise<User | null> {
    return await trx.user.findUnique({ where: { email } })
  }

  async findMany(options: UserListOptions = {}, trx: RepoTrx = this.prisma): Promise<User[]> {
    return await trx.user.findMany(options)
  }

  async update(
    id: number,
    data: Prisma.UserUpdateInput,
    trx: RepoTrx = this.prisma,
  ): Promise<User> {
    return await trx.user.update({ where: { id }, data })
  }

  async delete(id: number, trx: RepoTrx = this.prisma): Promise<User> {
    return await trx.user.delete({ where: { id } })
  }
}
