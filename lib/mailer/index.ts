import { createTransport } from 'nodemailer'

export type Mail = { from?: string; to: string | string[]; subject: string } & (
  { text: string; html?: string } | { text?: string; html: string }
)

export type MailerConfig = {
  host: string
  port: number
  user: string
  password: string
  /** Default sender username, without the @ and domain. */
  from: string
  domain: string
}

export function createMailer({
  host,
  port,
  user,
  password,
  from: defaultFrom,
  domain,
}: MailerConfig) {
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Invalid SMTP port')
  }

  if (!/^[a-z0-9.-]+$/i.test(domain)) {
    throw new Error('Invalid sender domain')
  }

  const transport = createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    auth: { user, pass: password },
    disableFileAccess: true,
    disableUrlAccess: true,
  })

  return {
    async sendMail({ from = defaultFrom, to, subject, text, html }: Mail) {
      if (!/^[^\s@,;<>":()\\[\]]+$/.test(from)) {
        throw new Error('Expected an email username without @ in from')
      }

      return await transport.sendMail({ from: `${from}@${domain}`, to, subject, text, html })
    },
  }
}
