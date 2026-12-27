import { ConflictException, Injectable } from '@nestjs/common'

import { AuthRepo, RepoTransaction, UserAttributeKey, UserAttributeRepo, UserRepo } from '@ft/repo'

import { type RegistrationDto, userProfileSchema } from '../schemas'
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
    email,
    password,
    firstName,
    phone,
    agreeToProcPersonalData,
    agreeToReceivePromo,
  }: RegistrationDto) {
    const isEmailRegistered = await this.userRepo.isEmailRegistered({ email })

    if (isEmailRegistered) {
      throw new ConflictException('Email is already registered')
    }

    const passwordHash = await this.auth.hashPassword(password)
    const { token, session } = this.auth.generateSession()

    const user = await this.transaction.run(async (trx) => {
      const created = await this.userRepo.createIfEmailAvailable({
        data: { email, firstName, phone: phone || null },
        trx,
      })

      if (!created) {
        throw new ConflictException('Email is already registered')
      }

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
      await this.authRepo.createSession({ userId: created.id, session, trx })
      return created
    })

    const confirmationSent = await this.confirmation.send(user.id)
    return {
      user: userProfileSchema.parse(user),
      token,
      expiresAt: session.expiresAt,
      confirmationSent,
    }
  }
}
