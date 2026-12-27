import { Inject, Injectable } from '@nestjs/common'

import { PrismaLibService } from '@ft/prisma'
import type { RepoTrx } from '@ft/repo'

type Client = Pick<RepoTrx, 'userPassword' | 'userAuthSession'>

type TokenData = { tokenHash: string; expiresAt: Date }

type PasswordParams = UserParams & { passwordHash: string }
type UserParams = { userId: number; trx?: Client }
type TokenWriteParams = UserParams & TokenData
type TokenParams = { tokenHash: string; trx?: Client }
type DeleteSessionsParams = { trx?: Client } & (
  | { tokenHash: string; userId?: never; expiresAtLte?: never }
  | { tokenHash?: never; userId: number; expiresAtLte: Date }
)

@Injectable()
export class AuthRepo {
  constructor(@Inject(PrismaLibService) private readonly prisma: Client) {}

  async createPassword({ userId, passwordHash, trx = this.prisma }: PasswordParams): Promise<void> {
    await trx.userPassword.create({ data: { userId, passwordHash } })
  }

  async findPasswordHash({ userId, trx = this.prisma }: UserParams): Promise<string | null> {
    const password = await trx.userPassword.findUnique({
      where: { userId },
      select: { passwordHash: true },
    })
    return password?.passwordHash ?? null
  }

  async createSession({
    userId,
    tokenHash,
    expiresAt,
    trx = this.prisma,
  }: TokenWriteParams): Promise<void> {
    await trx.userAuthSession.create({ data: { userId, tokenHash, expiresAt } })
  }

  async findSessionByTokenHash({ tokenHash, trx = this.prisma }: TokenParams) {
    return await trx.userAuthSession.findUnique({ where: { tokenHash } })
  }

  async deleteSessions({
    tokenHash,
    userId,
    expiresAtLte,
    trx = this.prisma,
  }: DeleteSessionsParams): Promise<void> {
    if (tokenHash === undefined && (userId === undefined || expiresAtLte === undefined)) {
      throw new TypeError('Expected tokenHash or both userId and expiresAtLte')
    }

    const where =
      tokenHash !== undefined ? { tokenHash } : { userId, expiresAt: { lte: expiresAtLte } }
    await trx.userAuthSession.deleteMany({ where })
  }
}
