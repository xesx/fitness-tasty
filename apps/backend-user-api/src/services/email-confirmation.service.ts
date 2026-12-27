import { createHash, randomBytes } from 'node:crypto'

import { BadRequestException, ConflictException, Injectable, Logger } from '@nestjs/common'

import lib from '@ft/lib'
import { AuthRepo, RepoTransaction, UserAttributeKey, UserAttributeRepo, UserRepo } from '@ft/repo'

const pendingKey = UserAttributeKey.not_comfirmed_email
const lifetimeMs = 24 * 60 * 60 * 1000

function hashConfirmation(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

@Injectable()
export class EmailConfirmationService {
  constructor(
    private readonly authRepo: AuthRepo,
    private readonly attributes: UserAttributeRepo,
    private readonly users: UserRepo,
    private readonly transaction: RepoTransaction,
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
    const data = { recipient: email, confirmationUrl: link.href }

    const [html, text] = await Promise.all([
      lib.templater.renderTemplate({ name: 'confirm-email.html', data }),
      lib.templater.renderTemplate({ name: 'confirm-email.txt', data }),
    ])
    const mailer = lib.mailer.createMailer({
      host: lib.env.required('SMTP_HOST'),
      port: Number(lib.env.required('SMTP_PORT')),
      user: lib.env.required('SMTP_USER'),
      password: lib.env.required('SMTP_PASSWORD'),
      from: lib.env.required('SMTP_FROM'),
      domain: lib.env.required('SMTP_DOMAIN'),
    })

    await this.authRepo.upsertEmailConfirmation({
      userId,
      tokenHash: hashConfirmation(token),
      expiresAt,
    })

    const _awaitedDelivery = await mailer.sendMail({
      to: email,
      subject: 'Anna Alekhina — подтверждение почты',
      html,
      text,
    })
    return true
  }

  async confirm(token: string) {
    const tokenHash = hashConfirmation(token)

    try {
      await this.transaction.run(async (trx) => {
        const confirmation = await this.authRepo.deleteEmailConfirmation({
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

        const _awaitedUser = await this.users.update({ id: userId, email, trx })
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
