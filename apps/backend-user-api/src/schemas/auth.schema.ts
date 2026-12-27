import { z } from 'zod'

const email = z.string().trim().toLowerCase().max(254).pipe(z.email()).meta({ format: 'email' })

export const loginSchema = z.strictObject({
  email,
  password: z.string().min(1).max(128),
  rememberMe: z.boolean().optional(),
})

export const registrationSchema = z.strictObject({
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
