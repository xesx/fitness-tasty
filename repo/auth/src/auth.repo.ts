import { Injectable } from '@nestjs/common'

import { PrismaLibService } from '@ft/prisma'

import type { RepoTrx } from '../../transaction/src/repo-transaction.js'

type SessionData = { tokenHash: string; expiresAt: Date }

type PasswordParams = UserParams & { passwordHash: string }
type UserParams = { userId: number; trx?: RepoTrx }
type SessionParams = UserParams & { session: SessionData }
type TokenParams = { tokenHash: string; trx?: RepoTrx }
type Session = { tokenHash: string; userId: number }

@Injectable()
export class AuthRepo {
  constructor(private readonly prisma: PrismaLibService) {}

  async createPassword({ userId, passwordHash, trx = this.prisma }: PasswordParams): Promise<void> {
    const _awaitedPassword = await trx.userPassword.create({ data: { userId, passwordHash } })
  }

  async findPasswordHash({ userId, trx = this.prisma }: UserParams): Promise<string | null> {
    const password = await trx.userPassword.findUnique({
      where: { userId },
      select: { passwordHash: true },
    })
    return password?.passwordHash ?? null
  }

  async saveEmailConfirmation({
    userId,
    tokenHash,
    expiresAt,
    trx = this.prisma,
  }: UserParams & SessionData): Promise<void> {
    const _awaitedConfirmation = await trx.userEmailConfirmation.upsert({
      where: { userId },
      create: { userId, tokenHash, expiresAt },
      update: { tokenHash, expiresAt },
    })
  }

  async consumeEmailConfirmation({ tokenHash, trx }: { tokenHash: string; trx: RepoTrx }) {
    const [confirmation] = await trx.$queryRaw<{ userId: number }[]>`
      DELETE FROM "user_email_confirmations"
      WHERE "token_hash" = ${tokenHash} AND "expires_at" > CURRENT_TIMESTAMP
      RETURNING "user_id" AS "userId"
    `
    return confirmation?.userId ?? null
  }

  async createSession({ userId, session, trx = this.prisma }: SessionParams): Promise<void> {
    const _awaitedSession = await trx.userAuthSession.create({ data: { ...session, userId } })
  }

  async deleteExpiredSessions({ userId, trx = this.prisma }: UserParams): Promise<void> {
    const _awaitedDeletion = await trx.userAuthSession.deleteMany({
      where: { userId, expiresAt: { lte: new Date() } },
    })
  }

  async findActiveSession({ tokenHash, trx = this.prisma }: TokenParams): Promise<Session | null> {
    return await trx.userAuthSession.findUnique({
      where: { tokenHash, expiresAt: { gt: new Date() } },
      select: { tokenHash: true, userId: true },
    })
  }

  async deleteSession({ tokenHash, trx = this.prisma }: TokenParams): Promise<void> {
    const _awaitedDeletion = await trx.userAuthSession.deleteMany({ where: { tokenHash } })
  }
}
