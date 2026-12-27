import './ProfilePage.css'

import { type FormEvent, useEffect, useState } from 'react'

import lib from '@ft/lib/browser'

import { AccountHeader } from './AccountNavigation'
import { AuthDialog, PendingEmail } from './AuthDialog'
import { useAuthSession } from './useAuthSession'
import {
  authError,
  getPendingEmail,
  getToken,
  type ProfileFields,
  updateProfile,
  type User,
} from './userApi'

const genderLabels = { female: 'Женский', male: 'Мужской' }

const fields = [
  { key: 'firstName', title: 'Имя', autoComplete: 'given-name' },
  { key: 'lastName', title: 'Фамилия', autoComplete: 'family-name' },
  { key: 'middleName', title: 'Отчество', autoComplete: 'additional-name' },
  { key: 'birthDate', title: 'Дата рождения', autoComplete: 'bday' },
  { key: 'gender', title: 'Пол', autoComplete: 'sex' },
  { key: 'phone', title: 'Телефон', autoComplete: 'tel' },
  { key: 'height', title: 'Рост, см', autoComplete: 'off' },
] as const

function formatField({ user, key }: { user: User; key: keyof ProfileFields }) {
  if (key === 'birthDate' && user.birthDate) {
    return lib.date.formatDate({ date: new Date(user.birthDate), format: 'DD.MM.YYYY' })
  }

  if (key === 'gender' && user.gender) {
    return genderLabels[user.gender]
  }

  return user[key] || '—'
}

type ProfileProps = { user: User; token: string; session: ReturnType<typeof useAuthSession> }

function PersonalDetails({ user, token, session }: ProfileProps) {
  const [draft, setDraft] = useState<User | null>(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  function toggleEdit() {
    setMessage('')
    setError('')
    setDraft(draft ? null : user)
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!draft || saving || getToken() !== token) {
      return
    }

    const data = new FormData(event.currentTarget)
    const changes: Partial<ProfileFields> = {}

    for (const { key } of fields) {
      const raw = String(data.get(key)).trim()
      const value = key === 'height' && raw ? Number(raw) : raw || null

      if (value !== draft[key]) {
        Object.assign(changes, { [key]: value })
      }
    }

    if (!Object.keys(changes).length) {
      toggleEdit()
      return
    }

    setSaving(true)
    setError('')

    try {
      const profile = await updateProfile({ token, changes })

      if (getToken() === token) {
        session.signIn({ token, user: profile })
        setDraft(null)
        setMessage('Изменения сохранены')
      }
    } catch (error) {
      if (error instanceof Response && error.status === 401) {
        session.signOut()
        return
      }

      setError(authError(error))
    } finally {
      setSaving(false)
    }
  }

  const weight = user.weight?.toLocaleString('ru-RU') ?? '—'

  return (
    <section className="profile-details" aria-labelledby="personal-title">
      <div className="profile-details__heading">
        <h2 id="personal-title">Личные данные</h2>
        {!draft && (
          <button className="text-link" type="button" onClick={toggleEdit}>
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m4 16 12-12a2.83 2.83 0 0 1 4 4L8 20l-5 1zM14 6l4 4" />
            </svg>
            Редактировать
          </button>
        )}
      </div>
      {draft ? (
        <form method="post" onSubmit={save}>
          <fieldset className="profile-grid" disabled={saving}>
            {fields.map(({ key, title, autoComplete }) => (
              <label key={key}>
                {title}
                {key === 'gender' ? (
                  <select name={key} defaultValue={draft.gender ?? ''} required>
                    <option value="" disabled>
                      Выберите пол
                    </option>
                    <option value="female">Женский</option>
                    <option value="male">Мужской</option>
                  </select>
                ) : key === 'height' ? (
                  <input
                    type="number"
                    name={key}
                    min="1"
                    max="300"
                    defaultValue={draft.height ?? ''}
                  />
                ) : key === 'birthDate' ? (
                  <input
                    type="date"
                    name={key}
                    autoComplete={autoComplete}
                    defaultValue={draft[key] ?? ''}
                    min="0001-01-01"
                    max={lib.date.formatDate({ format: 'YYYY-MM-DD' })}
                  />
                ) : (
                  <input
                    name={key}
                    autoFocus={key === 'firstName'}
                    autoComplete={autoComplete}
                    type={key === 'phone' ? 'tel' : 'text'}
                    maxLength={key === 'phone' ? 32 : 100}
                    required={key === 'firstName'}
                    pattern={key === 'firstName' ? '.*\\S.*' : undefined}
                    defaultValue={draft[key] ?? ''}
                  />
                )}
              </label>
            ))}
            <label>
              Вес, кг
              <input disabled value={weight} />
            </label>
          </fieldset>
          {error && <p role="alert">{error}</p>}
          <div className="profile-actions">
            <button type="submit" className="button button--primary" disabled={saving}>
              {saving ? 'Сохраняем…' : 'Сохранить'}
            </button>
            <button
              type="button"
              className="button button--secondary"
              onClick={toggleEdit}
              disabled={saving}
            >
              Отмена
            </button>
          </div>
        </form>
      ) : (
        <dl className="profile-grid">
          {fields.map(({ key, title }) => (
            <div key={key}>
              <dt>{title}</dt>
              <dd>{formatField({ user, key })}</dd>
            </div>
          ))}
          <div>
            <dt>Вес, кг</dt>
            <dd>{weight}</dd>
          </div>
        </dl>
      )}
      <p role="status">{message}</p>
    </section>
  )
}

function AccountEmail({ token }: { token: string }) {
  const [address, setAddress] = useState<string | null>(null)

  useEffect(() => {
    const request = new AbortController()

    async function loadAddress() {
      try {
        const email = await getPendingEmail({ token, signal: request.signal })

        if (!request.signal.aborted) {
          setAddress(email)
        }
      } catch {
        if (!request.signal.aborted) {
          setAddress('Не удалось загрузить адрес')
        }
      }
    }

    void loadAddress()
    return () => request.abort()
  }, [token])

  return (
    <>
      {address && (
        <span>
          {address}
          <br />
        </span>
      )}
      Не подтверждена
    </>
  )
}

function Guest({ session }: { session: ReturnType<typeof useAuthSession> }) {
  const [loginOpen, setLoginOpen] = useState(false)

  return (
    <div className="profile-guest">
      <p>Войдите в аккаунт, чтобы посмотреть и изменить свои данные.</p>
      <button type="button" className="button button--primary" onClick={() => setLoginOpen(true)}>
        Войти
      </button>
      {loginOpen && <AuthDialog session={session} onClose={() => setLoginOpen(false)} />}
    </div>
  )
}

export function ProfilePage() {
  const session = useAuthSession()
  const { token, user, error, pending, handleLogout } = session

  const initials = [user?.firstName, user?.lastName]
    .map((name) => name && Array.from(name)[0])
    .join('')
    .toUpperCase()

  return (
    <>
      <AccountHeader current="profile" firstName={user?.firstName} />
      <main className="container profile-page">
        <h1>Профайл</h1>
        {error && <p role="alert">{error}</p>}
        {token && user ? (
          <div className="profile-layout" key={token}>
            <section className="profile-account" aria-label="Аккаунт">
              <span className="profile-avatar" aria-hidden="true">
                {initials}
              </span>
              <h2>{[user.firstName, user.lastName].filter(Boolean).join(' ')}</h2>
              <dl>
                <dt>Логин</dt>
                <dd>{user.username}</dd>
                <dt>Электронная почта</dt>
                <dd>{user.email ?? <AccountEmail token={token} />}</dd>
              </dl>
              {!user.email && <PendingEmail token={token} />}
              <button className="text-link" type="button" disabled={pending} onClick={handleLogout}>
                {pending ? 'Выходим…' : 'Выйти из аккаунта'}
              </button>
            </section>
            <PersonalDetails user={user} token={token} session={session} />
          </div>
        ) : token ? (
          error ? (
            <button className="button button--primary" onClick={() => location.reload()}>
              Повторить
            </button>
          ) : (
            <p role="status">Загружаем профиль…</p>
          )
        ) : (
          <Guest session={session} />
        )}
      </main>
    </>
  )
}
