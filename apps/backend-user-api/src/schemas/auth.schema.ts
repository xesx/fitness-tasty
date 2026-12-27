import { z } from 'zod'

import { UserGender } from '@ft/repo'

const email = z.string().trim().toLowerCase().max(254).pipe(z.email()).meta({ format: 'email' })

const username = z
  .string()
  .trim()
  .toLowerCase()
  .min(3)
  .max(32)
  .regex(/^[a-z0-9._-]+$/)

const credentials = { password: z.string().min(1).max(128), rememberMe: z.boolean().optional() }

export const loginSchema = z.union([
  z.strictObject({ username, ...credentials }),
  z.strictObject({ email, ...credentials }),
])

const newPassword = z.string().min(6).max(128)
const token = z.string().regex(/^[A-Za-z0-9_-]{43}$/)

export const registrationSchema = z.strictObject({
  username,
  email,
  password: newPassword,
  firstName: z.string().trim().min(1).max(100),
  gender: z.enum(UserGender).nullish(),
  phone: z.string().trim().max(32).optional(),
  agreeToProcPersonalData: z.literal(true),
  agreeToReceivePromo: z.boolean().optional(),
})

export type LoginDto = z.infer<typeof loginSchema>
export type RegistrationDto = z.infer<typeof registrationSchema>

export const confirmEmailSchema = z.strictObject({ token })
export type ConfirmEmailDto = z.infer<typeof confirmEmailSchema>

export const forgotPasswordSchema = z.strictObject({ email })
export type ForgotPasswordDto = z.infer<typeof forgotPasswordSchema>

export const resetPasswordSchema = z.strictObject({ token, password: newPassword })
export type ResetPasswordDto = z.infer<typeof resetPasswordSchema>
