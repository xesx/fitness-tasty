import { BadRequestException, Injectable, Logger } from '@nestjs/common'

import {
  AuthRepo,
  RepoTransaction,
  UserConfirmationRepo,
  UserConfirmationType,
  UserRepo,
} from '@ft/repo'

import type { ResetPasswordDto } from '../schemas'
import { AuthService } from './auth.service'
import { createConfirmationLink, hashConfirmation } from './confirmation-link'
import { MailerService } from './mailer.service'

const lifetimeMs = 30 * 60 * 1000
const type = UserConfirmationType.password_reset

@Injectable()
export class PasswordResetService {
  constructor(
    private readonly users: UserRepo,
    private readonly confirmations: UserConfirmationRepo,
    private readonly mailer: MailerService,
    private readonly auth: AuthService,
    private readonly authRepo: AuthRepo,
    private readonly transaction: RepoTransaction,
  ) {}

  async request(email: string) {
    const user = await this.users.findByEmail({ email, ignoreCase: true })

    if (user?.email) {
      void this.sendLink({ userId: user.id, email: user.email })
    }

    return { accepted: true }
  }

  private async sendLink({ userId, email }: { userId: number; email: string }) {
    try {
      const { url, tokenHash } = createConfirmationLink('/reset-password/')
      const expiresAt = new Date(Date.now() + lifetimeMs)

      await this.confirmations.upsert({ userId, type, tokenHash, expiresAt })

      await this.mailer.send({
        to: email,
        subject: 'Восстановление пароля',
        template: 'reset-password',
        data: { resetUrl: url },
      })
    } catch (error) {
      const reason = error instanceof Error ? error.name : 'UnknownError'
      Logger.error(
        `Could not send password reset email for user ${userId} (${reason})`,
        PasswordResetService.name,
      )
    }
  }

  async reset({ token, password }: ResetPasswordDto) {
    const tokenHash = hashConfirmation(token)

    await this.transaction.run(async (trx) => {
      const confirmation = await this.confirmations.delete({
        type,
        tokenHash,
        expiresAtGt: new Date(),
        trx,
      })

      if (!confirmation) {
        throw new BadRequestException('Invalid or expired password reset link')
      }

      const { userId } = confirmation
      const passwordHash = await this.auth.hashPassword(password)
      await this.authRepo.updatePassword({ userId, passwordHash, trx })
      await this.authRepo.deleteAllSessions({ userId, trx })
    })

    return { reset: true }
  }
}
