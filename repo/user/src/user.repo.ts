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

  async create({
    data,
    trx = this.prisma,
  }: {
    data: Prisma.UserCreateInput
    trx?: RepoTrx
  }): Promise<User> {
    return await trx.user.create({ data })
  }

  async isEmailRegistered({
    email,
    trx = this.prisma,
  }: {
    email: string
    trx?: RepoTrx
  }): Promise<boolean> {
    // Existing profiles may have mixed-case email addresses and no password.
    const user = await trx.user.findFirst({
      where: { email: { equals: email.replace(/[\\%_]/g, '\\$&'), mode: 'insensitive' } },
      select: { id: true },
    })
    return user !== null
  }

  async createIfEmailAvailable({
    data,
    trx = this.prisma,
  }: {
    data: Pick<User, 'email' | 'firstName'>
    trx?: RepoTrx
  }): Promise<User | null> {
    const [user] = await trx.user.createManyAndReturn({ data, skipDuplicates: true })
    return user ?? null
  }

  async findById({ id, trx = this.prisma }: { id: number; trx?: RepoTrx }): Promise<User | null> {
    return await trx.user.findUnique({ where: { id } })
  }

  async findByEmail({
    email,
    trx = this.prisma,
  }: {
    email: string
    trx?: RepoTrx
  }): Promise<User | null> {
    return await trx.user.findUnique({ where: { email } })
  }

  async findMany({
    options = {},
    trx = this.prisma,
  }: { options?: UserListOptions; trx?: RepoTrx } = {}): Promise<User[]> {
    return await trx.user.findMany(options)
  }

  async update({
    id,
    data,
    trx = this.prisma,
  }: {
    id: number
    data: Prisma.UserUpdateInput
    trx?: RepoTrx
  }): Promise<User> {
    return await trx.user.update({ where: { id }, data })
  }

  async delete({ id, trx = this.prisma }: { id: number; trx?: RepoTrx }): Promise<User> {
    return await trx.user.delete({ where: { id } })
  }
}
