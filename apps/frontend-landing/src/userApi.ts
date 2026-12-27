const apiUrl = (
  import.meta.env.VITE_LANDING_USER_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:3000' : '/api')
).replace(/\/$/, '')
const sessionKey = 'ft.user.token'

export type User = { id: number; firstName: string; email: string | null }
export type Session = { user: User; token: string; expiresAt: string; confirmationSent?: boolean }

type RequestOptions = { path: string; body?: object; token?: string; signal?: AbortSignal }

async function post({ path, body, token, signal }: RequestOptions) {
  const headers = new Headers()

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  if (body) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${apiUrl}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    signal,
    redirect: 'error',
  })

  if (!response.ok) {
    throw response
  }

  return response
}

export function authError(error: unknown) {
  if (error instanceof Response) {
    switch (error.status) {
      case 400:
        return 'Проверьте правильность заполнения полей.'
      case 401:
        return 'Неверная электронная почта или пароль.'
      case 409:
        return 'Эта почта уже зарегистрирована. Войдите в кабинет.'
      case 429:
        return 'Слишком много попыток. Попробуйте позже.'
    }
  }

  return 'Не удалось связаться с сервером. Попробуйте ещё раз.'
}

export function getToken() {
  try {
    return sessionStorage.getItem(sessionKey) ?? localStorage.getItem(sessionKey)
  } catch {
    return null
  }
}

export function clearSession(token: string) {
  for (const storage of [sessionStorage, localStorage]) {
    if (storage.getItem(sessionKey) === token) {
      storage.removeItem(sessionKey)
    }
  }
}

export async function authenticate(data: FormData) {
  const email = String(data.get('email')).trim()
  const password = data.get('password')
  const registering = data.has('firstName')
  const body = registering
    ? {
        email,
        password,
        firstName: String(data.get('firstName')).trim(),
        phone: String(data.get('phone')).trim(),
        agreeToProcPersonalData: data.has('agreeToProcPersonalData'),
        agreeToReceivePromo: data.has('agreeToReceivePromo'),
      }
    : { email, password, rememberMe: data.has('rememberMe') }

  const response = await post({ path: registering ? '/registration' : '/auth/login', body })
  const session: Session = await response.json()

  if (!session.token || !session.user?.id || !(Date.parse(session.expiresAt) > Date.now())) {
    throw new Error('Invalid session')
  }

  const storage = data.has('rememberMe') ? localStorage : sessionStorage
  storage.setItem(sessionKey, session.token)
  return session
}

type ProfileRequest = { token: string; signal: AbortSignal }

export async function getProfile({ token, signal }: ProfileRequest): Promise<User> {
  const response = await post({ path: '/user/me', token, signal })
  const profile: User = await response.json()

  if (!profile?.id) {
    throw new Error('Invalid profile')
  }

  return profile
}

export async function logout(token: string) {
  return await post({ path: '/auth/logout', token })
}

export async function confirmEmail(token: string) {
  const response = await post({ path: '/registration/confirm-email', body: { token } })
  const result: { confirmed: boolean } = await response.json()
  return result.confirmed
}

export async function resendConfirmation(token: string) {
  const response = await post({ path: '/registration/resend-email', token })
  const result: { sent: boolean } = await response.json()
  return result.sent
}
