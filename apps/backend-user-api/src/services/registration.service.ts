import { ConflictException, Injectable } from '@nestjs/common'

import lib from '@ft/lib'
import { AuthRepo, RepoTransaction, UserAttributeKey, UserAttributeRepo, UserRepo } from '@ft/repo'

import type { RegistrationDto } from '../schemas'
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
    gender,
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

    let userId

    try {
      userId = await this.transaction.run(async (trx) => {
        const newUser = await this.userRepo.create({
          username,
          firstName,
          gender,
          phone: phone || null,
          trx,
        })

        const userId = newUser.id

        await this.userAttributeRepo.upsert({
          userId,
          key: UserAttributeKey.not_comfirmed_email,
          value: email,
          trx,
        })

        await this.userAttributeRepo.upsert({
          userId,
          key: UserAttributeKey.agree_to_proc_personal_data,
          value: agreeToProcPersonalData,
          trx,
        })

        if (agreeToReceivePromo !== undefined) {
          await this.userAttributeRepo.upsert({
            userId,
            key: UserAttributeKey.agree_to_receive_promo,
            value: agreeToReceivePromo,
            trx,
          })
        }

        await this.authRepo.createPassword({ userId, passwordHash, trx })
        await this.authRepo.createSession({ userId, tokenHash, expiresAt, trx })

        return userId
      })
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'P2002') {
        throw new ConflictException('Username is already registered')
      }

      throw error
    }

    lib.als.set({ key: 'userId', value: userId })
    const confirmationSent = await this.confirmation.send(userId)
    return { token, expiresAt, confirmationSent }
  }
}
