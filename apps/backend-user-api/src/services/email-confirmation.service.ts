import { createHash, randomBytes } from 'node:crypto'

import { BadRequestException, ConflictException, Injectable, Logger } from '@nestjs/common'

import lib from '@ft/lib'
import * as repo from '@ft/repo'

import { MailerService } from './mailer.service'

const pendingKey = repo.UserAttributeKey.not_comfirmed_email
const lifetimeMs = 24 * 60 * 60 * 1000

function hashConfirmation(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

@Injectable()
export class EmailConfirmationService {
  constructor(
    private readonly mailer: MailerService,
    private readonly confirmations: repo.UserConfirmationRepo,
    private readonly attributes: repo.UserAttributeRepo,
    private readonly users: repo.UserRepo,
    private readonly transaction: repo.RepoTransaction,
  ) {}

  async send(userId: number): Promise<boolean> {
    try {
      return await this.sendPending(userId)
    } catch (error) {
      const reason = error instanceof Error ? error.name : 'UnknownError'
      Logger.error(
        `Could not send confirmation email for user ${userId} (${reason})`,
        EmailConfirmationService.name,
      )
      return false
    }
  }

  private async sendPending(userId: number) {
    const pending = await this.attributes.findByKey({ userId, key: pendingKey })

    if (typeof pending?.value !== 'string') {
      return false
    }

    const email = pending.value
    const token = randomBytes(32).toString('base64url')
    const expiresAt = new Date(Date.now() + lifetimeMs)

    const origin =
      process.env.USER_API_LANDING_ORIGIN || lib.env.required('VITE_LANDING_SITE_ORIGIN')

    // Node читает .env буквально, а Vite подставляет домен в общий адрес сайта.
    const base = origin.replace('${VITE_LANDING_SITE_HOST}', () =>
      lib.env.required('VITE_LANDING_SITE_HOST'),
    )
    const link = new URL('/confirm-email/', base)

    if (!['http:', 'https:'].includes(link.protocol) || !link.hostname) {
      throw new Error('Invalid landing origin')
    }

    link.hash = token

    await this.confirmations.upsert({
      type: repo.UserConfirmationType.email,
      userId,
      tokenHash: hashConfirmation(token),
      expiresAt,
    })

    await this.mailer.send({
      to: email,
      subject: 'Anna Alekhina — подтверждение почты',
      template: 'confirm-email',
      data: { recipient: email, confirmationUrl: link.href },
    })
    return true
  }

  async confirm(token: string) {
    const tokenHash = hashConfirmation(token)

    try {
      await this.transaction.run(async (trx) => {
        const confirmation = await this.confirmations.delete({
          type: repo.UserConfirmationType.email,
          tokenHash,
          expiresAtGt: new Date(),
          trx,
        })

        if (!confirmation) {
          throw new BadRequestException('Invalid or expired confirmation link')
        }

        const { userId } = confirmation
        const { value: email } = await this.attributes.delete({ userId, key: pendingKey, trx })

        if (typeof email !== 'string') {
          throw new BadRequestException('Invalid pending email')
        }

        await this.users.update({ id: userId, email, trx })
      })
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'P2002') {
        throw new ConflictException('Email is already registered')
      }

      throw error
    }

    return { confirmed: true }
  }
}
