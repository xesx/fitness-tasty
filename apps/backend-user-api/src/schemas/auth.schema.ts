import { z } from 'zod'

const email = z.string().trim().toLowerCase().max(254).pipe(z.email()).meta({ format: 'email' })

const username = z.string().trim().toLowerCase().min(3).max(32).regex(/^[a-z0-9._-]+$/)

const credentials = { password: z.string().min(1).max(128), rememberMe: z.boolean().optional() }

export const loginSchema = z.union([
  z.strictObject({ username, ...credentials }),
  z.strictObject({ email, ...credentials }),
])

export const registrationSchema = z.strictObject({
  username,
  email,
  password: z.string().min(6).max(128),
  firstName: z.string().trim().min(1).max(100),
  phone: z.string().trim().max(32).optional(),
  agreeToProcPersonalData: z.literal(true),
  agreeToReceivePromo: z.boolean().optional(),
})

export type LoginDto = z.infer<typeof loginSchema>
export type RegistrationDto = z.infer<typeof registrationSchema>

export const confirmEmailSchema = z.strictObject({ token: z.string().regex(/^[A-Za-z0-9_-]{43}$/) })
export type ConfirmEmailDto = z.infer<typeof confirmEmailSchema>
