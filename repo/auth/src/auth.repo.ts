import { Injectable } from '@nestjs/common'

import { PrismaLibService } from '@ft/prisma'

import type { RepoTrx } from '../../transaction/src/repo-transaction.js'

type SessionData = {
  tokenHash: string
  expiresAt: Date
}

@Injectable()
export class AuthRepo {
  constructor(private readonly prisma: PrismaLibService) {}

  async createPassword({
    userId,
    passwordHash,
    trx = this.prisma,
  }: {
    userId: number
    passwordHash: string
    trx?: RepoTrx
  }): Promise<void> {
    const _awaitedPassword = await trx.userPassword.create({ data: { userId, passwordHash } })
  }

  async findPasswordHash({
    userId,
    trx = this.prisma,
  }: {
    userId: number
    trx?: RepoTrx
  }): Promise<string | null> {
    const password = await trx.userPassword.findUnique({
      where: { userId },
      select: { passwordHash: true },
    })
    return password?.passwordHash ?? null
  }

  async createSession({
    userId,
    session,
    trx = this.prisma,
  }: {
    userId: number
    session: SessionData
    trx?: RepoTrx
  }): Promise<void> {
    const _awaitedSession = await trx.userAuthSession.create({ data: { ...session, userId } })
  }

  async deleteExpiredSessions({
    userId,
    trx = this.prisma,
  }: {
    userId: number
    trx?: RepoTrx
  }): Promise<void> {
    const _awaitedDeletion = await trx.userAuthSession.deleteMany({
      where: { userId, expiresAt: { lte: new Date() } },
    })
  }

  async findActiveSession({
    tokenHash,
    trx = this.prisma,
  }: {
    tokenHash: string
    trx?: RepoTrx
  }): Promise<{ tokenHash: string; userId: number } | null> {
    return await trx.userAuthSession.findUnique({
      where: { tokenHash, expiresAt: { gt: new Date() } },
      select: { tokenHash: true, userId: true },
    })
  }

  async deleteSession({
    tokenHash,
    trx = this.prisma,
  }: {
    tokenHash: string
    trx?: RepoTrx
  }): Promise<void> {
    const _awaitedDeletion = await trx.userAuthSession.deleteMany({ where: { tokenHash } })
  }
}
