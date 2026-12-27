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
    email,
    password,
    firstName,
    phone,
    agreeToProcPersonalData,
    agreeToReceivePromo,
  }: RegistrationDto) {
    const existing = await this.userRepo.findByEmail({ email, ignoreCase: true })

    const pending = await this.userAttributeRepo.findByKeyAndValue({
      key: UserAttributeKey.not_comfirmed_email,
      value: email,
    })

    if (existing || pending) {
      throw new ConflictException('Email is already registered')
    }

    const passwordHash = await this.auth.hashPassword(password)
    const { token, tokenHash, expiresAt } = this.auth.generateSession()

    const user = await this.transaction.run(async (trx) => {
      const created = await this.userRepo.create({ firstName, phone: phone || null, trx })

      const reserved = await this.userAttributeRepo.createIfAbsent({
        userId: created.id,
        key: UserAttributeKey.not_comfirmed_email,
        value: email,
        trx,
      })

      // Пока ждали уникальный индекс, другой пользователь мог подтвердить адрес.
      const confirmed = await this.userRepo.findByEmail({ email, trx })

      if (!reserved || confirmed) {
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
      await this.authRepo.createSession({ userId: created.id, tokenHash, expiresAt, trx })
      return created
    })

    const confirmationSent = await this.confirmation.send(user.id)
    return { user: userProfileSchema.parse(user), token, expiresAt, confirmationSent }
  }
}
