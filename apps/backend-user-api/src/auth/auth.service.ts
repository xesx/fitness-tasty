import { createHash, randomBytes } from 'node:crypto'
import { Prisma, type PrismaClient } from '@fitness-tasty/prisma'
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
  type OnModuleInit,
} from '@nestjs/common'
import { Algorithm, hash, verify } from '@node-rs/argon2'
import { PrismaService } from '../prisma.service'
import type { LoginDto, RegisterDto } from './auth.dto'

const userSelect = { id: true, email: true, firstName: true } satisfies Prisma.UserSelect
export type AuthUser = Prisma.UserGetPayload<{ select: typeof userSelect }>

const passwordOptions = {
  algorithm: Algorithm.Argon2id,
  memoryCost: 19 * 1024,
  timeCost: 2,
  parallelism: 1,
}
const sessionLifetime = 7 * 24 * 60 * 60 * 1000

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

function createSession() {
  const token = randomBytes(32).toString('base64url')
  const expiresAt = new Date(Date.now() + sessionLifetime)
  return { token, data: { tokenHash: hashToken(token), expiresAt } }
}

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly prisma: PrismaClient
  private dummyPasswordHash = ''

  constructor(database: PrismaService) {
    this.prisma = database.client
  }

  async onModuleInit() {
    this.dummyPasswordHash = await hash(randomBytes(32), passwordOptions)
  }

  async register({ email, password, firstName }: RegisterDto) {
    // Existing profiles may have mixed-case email addresses and no password.
    const existingUser = await this.prisma.user.findFirst({
      where: { email: { equals: email.replace(/[\\%_]/g, '\\$&'), mode: 'insensitive' } },
      select: { id: true },
    })
    if (existingUser) {
      throw new ConflictException('Email is already registered')
    }

    const passwordHash = await hash(password, passwordOptions)
    const { token, data } = createSession()
    try {
      const user = await this.prisma.user.create({
        data: {
          email,
          firstName,
          credential: { create: { passwordHash } },
          sessions: { create: data },
        },
        select: userSelect,
      })
      return { user, token, expiresAt: data.expiresAt }
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Email is already registered')
      }
      throw error
    }
  }

  async login({ email, password }: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: { ...userSelect, credential: { select: { passwordHash: true } } },
    })
    const valid = await verify(user?.credential?.passwordHash ?? this.dummyPasswordHash, password)
    if (!user?.credential || !valid) {
      throw new UnauthorizedException('Invalid email or password')
    }

    const { token, data } = createSession()
    await this.prisma.$transaction([
      this.prisma.userSession.deleteMany({
        where: { userId: user.id, expiresAt: { lte: new Date() } },
      }),
      this.prisma.userSession.create({ data: { ...data, userId: user.id } }),
    ])
    return {
      user: { id: user.id, email: user.email, firstName: user.firstName },
      token,
      expiresAt: data.expiresAt,
    }
  }

  async authenticate(token: string) {
    const tokenHash = hashToken(token)
    return this.prisma.userSession.findUnique({
      where: { tokenHash, expiresAt: { gt: new Date() } },
      select: { tokenHash: true, user: { select: userSelect } },
    })
  }

  async logout(tokenHash: string) {
    await this.prisma.userSession.deleteMany({ where: { tokenHash } })
  }
}
