import { createHash, randomBytes } from 'node:crypto'

import type { OnModuleInit } from '@nestjs/common'
import { Injectable, UnauthorizedException } from '@nestjs/common'
import { Algorithm, hash, verify } from '@node-rs/argon2'

import lib from '@ft/lib'
import type { UserProfile } from '@ft/repo'
import { AuthRepo, RepoTransaction } from '@ft/repo'

import type { LoginDto } from '../schemas'
import { UserService } from './user.service'

const passwordOptions = {
  algorithm: Algorithm.Argon2id,
  memoryCost: 19 * 1024,
  timeCost: 2,
  parallelism: 1,
}
const hourMs = 60 * 60 * 1000

export type AuthSession = { tokenHash: string; user: UserProfile }

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

@Injectable()
export class AuthService implements OnModuleInit {
  private dummyPasswordHash = ''

  constructor(
    private readonly authRepo: AuthRepo,
    private readonly users: UserService,
    private readonly transaction: RepoTransaction,
  ) {}

  async onModuleInit() {
    const dummyPasswordHash = await hash(randomBytes(32), passwordOptions)
    this.dummyPasswordHash = dummyPasswordHash
  }

  async hashPassword(password: string) {
    return await hash(password, passwordOptions)
  }

  generateSession(rememberMe = false) {
    const token = randomBytes(32).toString('base64url')
    const lifetimeHours = rememberMe ? 30 * 24 : 12
    const expiresAt = new Date(Date.now() + lifetimeHours * hourMs)
    return { token, tokenHash: hashToken(token), expiresAt }
  }

  async login(credentials: LoginDto) {
    const { password, rememberMe } = credentials
    const user = await this.users.findForLogin(credentials)
    let passwordHash: string | null = null

    if (user) {
      passwordHash = await this.authRepo.findPasswordHash({ userId: user.id })
    }

    const valid = await verify(passwordHash ?? this.dummyPasswordHash, password)

    if (!user || !passwordHash || !valid) {
      throw new UnauthorizedException('Invalid login or password')
    }

    const { token, tokenHash, expiresAt } = this.generateSession(rememberMe)

    await this.transaction.run(async (trx) => {
      // Смена пароля могла начаться, пока проверялся старый пароль.
      const currentHash = await this.authRepo.lockPassword({ userId: user.id, trx })

      if (currentHash !== passwordHash) {
        throw new UnauthorizedException('Invalid login or password')
      }

      await this.authRepo.deleteSessions({ userId: user.id, expiresAtLte: new Date(), trx })
      await this.authRepo.createSession({ userId: user.id, tokenHash, expiresAt, trx })
    })

    lib.als.set({ key: 'userId', value: user.id })
    return { user: await this.users.withWeight(user), token, expiresAt }
  }

  async authenticate(token: string): Promise<AuthSession | null> {
    const session = await this.authRepo.findSessionByTokenHash({ tokenHash: hashToken(token) })

    if (!session || session.expiresAt <= new Date()) {
      return null
    }

    const user = await this.users.findById(session.userId)
    return user ? { tokenHash: session.tokenHash, user } : null
  }

  async logout(tokenHash: string) {
    return await this.authRepo.deleteSessions({ tokenHash })
  }
}
