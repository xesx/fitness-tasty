import { createHash, randomBytes } from 'node:crypto'

import lib from '@ft/lib'

export function hashConfirmation(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

export function createConfirmationLink(path: string) {
  const token = randomBytes(32).toString('base64url')
  const origin = process.env.USER_API_LANDING_ORIGIN || lib.env.required('VITE_LANDING_SITE_ORIGIN')

  // Node читает .env буквально, а Vite подставляет домен в общий адрес сайта.
  const base = origin.replace('${VITE_LANDING_SITE_HOST}', () =>
    lib.env.required('VITE_LANDING_SITE_HOST'),
  )
  const link = new URL(path, base)

  if (!['http:', 'https:'].includes(link.protocol) || !link.hostname) {
    throw new Error('Invalid landing origin')
  }

  link.hash = token
  return { url: link.href, tokenHash: hashConfirmation(token) }
}
