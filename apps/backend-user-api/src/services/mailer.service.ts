import { Injectable } from '@nestjs/common'

import lib, { type Mail } from '@ft/lib'

type SendParams = Pick<Mail, 'from' | 'to' | 'subject'> & {
  template: string
  data?: Record<string, unknown>
}

@Injectable()
export class MailerService {
  private readonly mailer: ReturnType<typeof lib.mailer.createMailer>

  constructor() {
    this.mailer = lib.mailer.createMailer({
      host: lib.env.required('SMTP_HOST'),
      port: Number(lib.env.required('SMTP_PORT')),
      user: lib.env.required('SMTP_USER'),
      password: lib.env.required('SMTP_PASSWORD'),
      from: lib.env.required('SMTP_FROM'),
      domain: lib.env.required('SMTP_DOMAIN'),
    })
  }

  async send({ from, to, subject, template, data }: SendParams): Promise<void> {
    const [html, text] = await Promise.all([
      lib.templater.renderTemplate({ name: `${template}.html`, data }),
      lib.templater.renderTemplate({ name: `${template}.txt`, data }),
    ])

    await this.mailer.sendMail({ from, to, subject, html, text })
  }
}
