import { createTransport } from 'nodemailer'

export type Mail = {
  from?: string
  to: string | string[]
  subject: string
} & ({ text: string; html?: string } | { text?: string; html: string })

export function createMailer(env: NodeJS.ProcessEnv = process.env) {
  function required(name: string) {
    const value = env[name]

    if (!value?.trim()) {
      throw new Error(`Missing ${name}`)
    }

    return value
  }

  const port = Number(required('SMTP_PORT'))

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Invalid SMTP_PORT')
  }

  const defaultFrom = required('SMTP_FROM')
  const domain = required('SMTP_DOMAIN')

  if (!/^[a-z0-9.-]+$/i.test(domain)) {
    throw new Error('Invalid SMTP_DOMAIN')
  }

  const transport = createTransport({
    host: required('SMTP_HOST'),
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    auth: {
      user: required('SMTP_USER'),
      pass: required('SMTP_PASSWORD'),
    },
    disableFileAccess: true,
    disableUrlAccess: true,
  })

  return {
    sendMail({ from = defaultFrom, to, subject, text, html }: Mail) {
      if (!/^[^\s@,;<>":()\\[\]]+$/.test(from)) {
        throw new Error('Expected an email username without @ in from')
      }

      return transport.sendMail({ from: `${from}@${domain}`, to, subject, text, html })
    },
  }
}
