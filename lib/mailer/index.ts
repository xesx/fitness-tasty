import { createTransport } from 'nodemailer'

export type Mail = {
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

  const from = required('SMTP_FROM')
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
    sendMail({ to, subject, text, html }: Mail) {
      return transport.sendMail({ from, to, subject, text, html })
    },
  }
}
