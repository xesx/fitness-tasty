const baseUrl = (
  import.meta.env.VITE_LANDING_USER_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:3000' : '/api')
).replace(/\/$/, '')
const apiUrl = baseUrl.endsWith('/api') ? baseUrl : `${baseUrl}/api`
const sessionKey = 'ft.user.token'
const expiresKey = 'ft.user.expiresAt'
const profileKey = 'ft.user.profile'
const profileVersionKey = 'ft.user.profileVersion'

export type User = {
  username: string
  firstName: string
  lastName: string | null
  middleName: string | null
  birthDate: string | null
  height: number | null
  weight: number | null
  phone: string | null
  email: string | null
  gender: 'male' | 'female' | null
}
export type Session = { user: User; token: string; expiresAt: string; confirmationSent?: boolean }

type RequestOptions = { path: string; body?: object; token?: string; signal?: AbortSignal }

export async function post({ path, body, token, signal }: RequestOptions) {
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
        return 'Проверьте логин или почту и пароль.'
      case 409:
        return 'Логин или почта уже заняты.'
      case 429:
        return 'Слишком много попыток. Попробуйте позже.'
    }
  }

  return 'Не удалось связаться с сервером. Попробуйте ещё раз.'
}

export function getToken() {
  try {
    const token = localStorage.getItem(sessionKey)
    const expiresAt = localStorage.getItem(expiresKey)

    if (token && expiresAt && Date.parse(expiresAt) <= Date.now()) {
      clearSession(token)
      return null
    }

    return token
  } catch {
    return null
  }
}

export function clearSession(token: string) {
  if (localStorage.getItem(sessionKey) === token) {
    localStorage.removeItem(sessionKey)
    localStorage.removeItem(expiresKey)
    localStorage.removeItem(profileVersionKey)
    clearProfileCache()
  }
}

export function clearProfileCache() {
  try {
    sessionStorage.removeItem(profileKey)
  } catch {
    // Хранилище вкладки может быть недоступно.
  }
}

export function getProfileVersion() {
  try {
    return localStorage.getItem(profileVersionKey)
  } catch {
    return null
  }
}

export function invalidateProfile() {
  try {
    localStorage.setItem(profileVersionKey, String(Date.now()))
  } catch {
    // Без доступа к localStorage синхронизация между вкладками недоступна.
  }
}

export function readProfile(token: string | null): User | null {
  if (!token) {
    return null
  }

  try {
    const cached = JSON.parse(sessionStorage.getItem(profileKey) ?? 'null')

    if (cached?.token === token && cached.version === getProfileVersion()) {
      return cached.user
    }
  } catch {
    return null
  }

  return null
}

export function cacheProfile({ token, user }: { token: string; user: User }) {
  try {
    const version = getProfileVersion()
    sessionStorage.setItem(profileKey, JSON.stringify({ token, user, version }))
  } catch {
    // При недоступном хранилище профиль останется в памяти страницы.
  }
}

export async function authenticate(data: FormData) {
  const username = String(data.get('username')).trim()
  const identifier = username.includes('@') ? { email: username } : { username }
  const password = data.get('password')
  const registering = data.has('firstName')
  const body = registering
    ? {
        username,
        email: String(data.get('email')).trim(),
        password,
        firstName: String(data.get('firstName')).trim(),
        gender: data.get('gender'),
        phone: String(data.get('phone')).trim(),
        agreeToProcPersonalData: data.has('agreeToProcPersonalData'),
        agreeToReceivePromo: data.has('agreeToReceivePromo'),
      }
    : { ...identifier, password, rememberMe: data.has('rememberMe') }

  const response = await post({ path: registering ? '/registration' : '/auth/login', body })
  const session: Session | Omit<Session, 'user'> = await response.json()

  if (!session.token || !(Date.parse(session.expiresAt) > Date.now())) {
    throw new Error('Invalid session')
  }

  const user = 'user' in session ? session.user : await getProfile({ token: session.token })

  if (!user?.username) {
    throw new Error('Invalid profile')
  }

  localStorage.setItem(expiresKey, session.expiresAt)
  localStorage.setItem(sessionKey, session.token)
  return { ...session, user }
}

type ProfileRequest = { token: string; signal?: AbortSignal }

export async function getProfile({ token, signal }: ProfileRequest): Promise<User> {
  const response = await post({ path: '/user/me', token, signal })
  const profile: User = await response.json()

  if (!profile?.username) {
    throw new Error('Invalid profile')
  }

  return profile
}

export type ProfileFields = Pick<
  User,
  'firstName' | 'lastName' | 'middleName' | 'gender' | 'phone' | 'birthDate' | 'height'
>

type UpdateProfileParams = { token: string; changes: Partial<ProfileFields> }

export async function updateProfile({ token, changes }: UpdateProfileParams): Promise<User> {
  const response = await post({ path: '/user/update', body: changes, token })
  return await response.json()
}

export async function logout(token: string) {
  return await post({ path: '/auth/logout', token })
}

export async function confirmEmail(token: string) {
  const response = await post({ path: '/registration/confirm-email', body: { token } })
  const result: { confirmed: boolean } = await response.json()

  if (result.confirmed) {
    invalidateProfile()
  }

  return result.confirmed
}

export async function getPendingEmail({ token, signal }: ProfileRequest): Promise<string | null> {
  const response = await post({ path: '/user/attributes', token, signal })
  const attributes: { key: string; value: string | boolean | null }[] = await response.json()
  const pending = attributes.find(({ key }) => key === 'not_comfirmed_email')
  return typeof pending?.value === 'string' ? pending.value : null
}

export async function resendConfirmation(token: string) {
  const response = await post({ path: '/registration/resend-email', token })
  const result: { sent: boolean } = await response.json()
  return result.sent
}

export async function requestPasswordReset(email: string): Promise<void> {
  await post({ path: '/auth/forgot-password', body: { email } })
}

type ResetPasswordParams = { token: string; password: string }

export async function resetPassword({ token, password }: ResetPasswordParams): Promise<void> {
  await post({ path: '/auth/reset-password', body: { token, password } })
}
