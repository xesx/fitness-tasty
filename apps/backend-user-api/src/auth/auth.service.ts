import { createHash, randomBytes } from 'node:crypto'

import { AuthRepo, RepoTransaction, type UserProfile, UserRepo } from '@ft/repo'
import {
  ConflictException,
  Injectable,
  type OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common'
import { Algorithm, hash, verify } from '@node-rs/argon2'

import type { LoginDto, RegisterDto } from './auth.dto'

const passwordOptions = {
  algorithm: Algorithm.Argon2id,
  memoryCost: 19 * 1024,
  timeCost: 2,
  parallelism: 1,
}
const sessionLifetime = 7 * 24 * 60 * 60 * 1000

export type AuthSession = { tokenHash: string; user: UserProfile }

function toUserProfile({ id, email, firstName }: UserProfile): UserProfile {
  return { id, email, firstName }
}

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

function generateSession() {
  const token = randomBytes(32).toString('base64url')
  const expiresAt = new Date(Date.now() + sessionLifetime)
  return { token, session: { tokenHash: hashToken(token), expiresAt } }
}

@Injectable()
export class AuthService implements OnModuleInit {
  private dummyPasswordHash = ''

  constructor(
    private readonly authRepo: AuthRepo,
    private readonly userRepo: UserRepo,
    private readonly transaction: RepoTransaction,
  ) {}

  async onModuleInit() {
    this.dummyPasswordHash = await hash(randomBytes(32), passwordOptions)
  }

  async register({ email, password, firstName }: RegisterDto) {
    if (await this.userRepo.isEmailRegistered(email)) {
      throw new ConflictException('Email is already registered')
    }

    const passwordHash = await hash(password, passwordOptions)
    const { token, session } = generateSession()
    const user = await this.transaction.run(async (trx) => {
      const created = await this.userRepo.createIfEmailAvailable({ email, firstName }, trx)

      if (!created) {
        return null
      }

      await this.authRepo.createPassword(created.id, passwordHash, trx)
      await this.authRepo.createSession(created.id, session, trx)
      return created
    })

    if (!user) {
      throw new ConflictException('Email is already registered')
    }

    return { user: toUserProfile(user), token, expiresAt: session.expiresAt }
  }

  async login({ email, password }: LoginDto) {
    const user = await this.userRepo.findByEmail(email)
    const passwordHash = user ? await this.authRepo.findPasswordHash(user.id) : null
    const valid = await verify(passwordHash ?? this.dummyPasswordHash, password)

    if (!user || !passwordHash || !valid) {
      throw new UnauthorizedException('Invalid email or password')
    }

    const { token, session } = generateSession()
    await this.transaction.run(async (trx) => {
      await this.authRepo.deleteExpiredSessions(user.id, trx)
      await this.authRepo.createSession(user.id, session, trx)
    })
    return {
      user: toUserProfile(user),
      token,
      expiresAt: session.expiresAt,
    }
  }

  async authenticate(token: string): Promise<AuthSession | null> {
    const session = await this.authRepo.findActiveSession(hashToken(token))

    if (!session) {
      return null
    }

    const user = await this.userRepo.findById(session.userId)
    return user ? { tokenHash: session.tokenHash, user: toUserProfile(user) } : null
  }

  logout(tokenHash: string) {
    return this.authRepo.deleteSession(tokenHash)
  }
}
