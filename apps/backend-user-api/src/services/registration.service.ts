import { ConflictException, Injectable } from '@nestjs/common'

import { AuthRepo, RepoTransaction, UserRepo } from '@ft/repo'

import { type RegistrationDto, userProfileSchema } from '../schemas'
import { AuthService } from './auth.service'

@Injectable()
export class RegistrationService {
  constructor(
    private readonly auth: AuthService,
    private readonly authRepo: AuthRepo,
    private readonly userRepo: UserRepo,
    private readonly transaction: RepoTransaction,
  ) {}

  async registration({ email, password, firstName }: RegistrationDto) {
    const isEmailRegistered = await this.userRepo.isEmailRegistered({ email })

    if (isEmailRegistered) {
      throw new ConflictException('Email is already registered')
    }

    const passwordHash = await this.auth.hashPassword(password)
    const { token, session } = this.auth.generateSession()

    const user = await this.transaction.run(async (trx) => {
      const created = await this.userRepo.createIfEmailAvailable({
        data: { email, firstName },
        trx,
      })

      if (!created) {
        return null
      }

      await this.authRepo.createPassword({ userId: created.id, passwordHash, trx })
      await this.authRepo.createSession({ userId: created.id, session, trx })
      return created
    })

    if (!user) {
      throw new ConflictException('Email is already registered')
    }

    return { user: userProfileSchema.parse(user), token, expiresAt: session.expiresAt }
  }
}
