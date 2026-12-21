import type { Prisma, PrismaClient, User } from '@fitness-tasty/prisma'

export type UserListOptions = Pick<
  Prisma.UserFindManyArgs,
  'where' | 'orderBy' | 'cursor' | 'skip' | 'take'
>

export class UserRepository {
  constructor(private readonly prisma: Pick<PrismaClient, 'user'>) {}

  create(data: Prisma.UserCreateInput): Promise<User> {
    return this.prisma.user.create({ data })
  }

  findById(id: number): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } })
  }

  findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } })
  }

  findMany(options: UserListOptions = {}): Promise<User[]> {
    return this.prisma.user.findMany(options)
  }

  update(id: number, data: Prisma.UserUpdateInput): Promise<User> {
    return this.prisma.user.update({ where: { id }, data })
  }

  delete(id: number): Promise<User> {
    return this.prisma.user.delete({ where: { id } })
  }
}
