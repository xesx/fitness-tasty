import { ConflictException, Injectable } from '@nestjs/common'

import { AuthRepo, RepoTransaction, UserAttributeKey, UserAttributeRepo, UserRepo } from '@ft/repo'

import type { RegistrationDto } from '../schemas'
import { userProfileSchema } from '../schemas'
import { AuthService } from './auth.service'
import { EmailConfirmationService } from './email-confirmation.service'

@Injectable()
export class RegistrationService {
  constructor(
    private readonly auth: AuthService,
    private readonly confirmation: EmailConfirmationService,
    private readonly authRepo: AuthRepo,
    private readonly userRepo: UserRepo,
    private readonly userAttributeRepo: UserAttributeRepo,
    private readonly transaction: RepoTransaction,
  ) {}

  async registration({
    username,
    email,
    password,
    firstName,
    phone,
    agreeToProcPersonalData,
    agreeToReceivePromo,
  }: RegistrationDto) {
    const existing = await this.userRepo.findByEmail({ email, ignoreCase: true })

    if (existing) {
      throw new ConflictException('Email is already registered')
    }

    const passwordHash = await this.auth.hashPassword(password)
    const { token, tokenHash, expiresAt } = this.auth.generateSession()

    let user

    try {
      user = await this.transaction.run(async (trx) => {
        const created = await this.userRepo.create({ username, firstName, phone: phone || null, trx })

        const _awaitedEmail = await this.userAttributeRepo.upsert({
          userId: created.id,
          key: UserAttributeKey.not_comfirmed_email,
          value: email,
          trx,
        })

        const _awaitedConsent = await this.userAttributeRepo.upsert({
          userId: created.id,
          key: UserAttributeKey.agree_to_proc_personal_data,
          value: agreeToProcPersonalData,
          trx,
        })

        if (agreeToReceivePromo !== undefined) {
          const _awaitedPromo = await this.userAttributeRepo.upsert({
            userId: created.id,
            key: UserAttributeKey.agree_to_receive_promo,
            value: agreeToReceivePromo,
            trx,
          })
        }

        await this.authRepo.createPassword({ userId: created.id, passwordHash, trx })
        await this.authRepo.createSession({ userId: created.id, tokenHash, expiresAt, trx })
        return created
      })
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'P2002') {
        throw new ConflictException('Username is already registered')
      }

      throw error
    }

    const confirmationSent = await this.confirmation.send(user.id)
    return { user: userProfileSchema.parse(user), token, expiresAt, confirmationSent }
  }
}
