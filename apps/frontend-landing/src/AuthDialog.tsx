import './AuthDialog.css'

import { type FormEvent, useLayoutEffect, useRef, useState } from 'react'

import type { useAuthSession } from './useAuthSession'
import {
  authenticate,
  authError,
  requestPasswordReset,
  resendConfirmation,
  type Session,
} from './userApi'

const home = import.meta.env.BASE_URL
const minPasswordLength = 6

const forms = {
  login: {
    title: 'Войти в личный кабинет',
    description: 'Чтобы продолжить вести дневник питания и просматривать рекомендации врача.',
    submit: 'Войти',
  },
  registration: {
    title: 'Создать личный кабинет',
    description:
      'Чтобы вести дневник питания, сохранять наблюдения и готовиться к консультациям без спешки.',
    submit: 'Создать аккаунт',
  },
  recovery: {
    title: 'Забыли пароль?',
    description: 'Введите подтверждённый адрес электронной почты вашего аккаунта.',
    submit: 'Отправить ссылку',
  },
}

type AuthMode = keyof typeof forms

type AuthDialogProps = { onClose: () => void; session: ReturnType<typeof useAuthSession> }

export function AuthDialog({ onClose, session }: AuthDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [mode, setMode] = useState<AuthMode>('login')
  const { token, user, error, pending, signIn, handleLogout } = session

  const [delivery, setDelivery] = useState<boolean>()

  useLayoutEffect(() => {
    const dialog = dialogRef.current

    if (dialog && !dialog.open) {
      dialog.showModal()
    }

    dialog?.scrollTo(0, 0)
    dialog?.querySelector('h2')?.focus()
  }, [mode, token])

  return (
    <dialog
      ref={dialogRef}
      className="site-dialog auth-dialog"
      aria-labelledby="auth-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          event.currentTarget.close()
        }
      }}
    >
      {token ? (
        <div className="auth-card">
          <AuthHeading title="Личный кабинет" onDismiss={() => dialogRef.current?.close()} />
          {user && (
            <div className="auth-profile">
              <p>{user.firstName}</p>
              <p>Логин: {user.username}</p>
              {user.email && <p>{user.email}</p>}
              {user.gender && <p>Пол: {user.gender === 'male' ? 'Мужской' : 'Женский'}</p>}
            </div>
          )}
          {user && user.email === null && <PendingEmail token={token} delivery={delivery} />}
          {error && <p role="alert">{error}</p>}
          {user || error ? (
            <button
              className="button button--primary"
              type="button"
              disabled={pending}
              onClick={handleLogout}
            >
              {pending ? 'Выходим…' : 'Выйти'}
            </button>
          ) : (
            <p role="status">Загружаем профиль…</p>
          )}
        </div>
      ) : (
        <AuthForm
          key={mode}
          mode={mode}
          onDismiss={() => dialogRef.current?.close()}
          onSwitch={setMode}
          onSuccess={(session) => {
            setDelivery(session.confirmationSent)
            signIn(session)
          }}
        />
      )}
    </dialog>
  )
}

export function PendingEmail({ token, delivery }: { token: string; delivery?: boolean }) {
  const [sent, setSent] = useState(delivery)
  const [sending, setSending] = useState(false)

  async function resend() {
    setSending(true)

    try {
      const delivered = await resendConfirmation(token)
      setSent(delivered)
    } catch {
      setSent(false)
    } finally {
      setSending(false)
    }
  }

  return (
    <div>
      <p role="status">
        {sent === false
          ? 'Не удалось отправить письмо. Попробуйте ещё раз позже.'
          : sent
            ? 'Письмо отправлено. Ссылка действует 24 часа.'
            : 'Подтвердите почту по ссылке из письма. Ссылка действует 24 часа.'}
      </p>
      <button className="text-link" type="button" disabled={sending} onClick={resend}>
        {sending ? 'Отправляем…' : 'Отправить письмо повторно'}
      </button>
    </div>
  )
}

function AuthHeading({ title, onDismiss }: { title: string; onDismiss: () => void }) {
  return (
    <div className="auth-heading">
      <h2 id="auth-title" className="section-heading" tabIndex={-1}>
        {title}
      </h2>
      <button
        className="site-dialog__close"
        type="button"
        aria-label="Закрыть окно"
        onClick={onDismiss}
      >
        <span aria-hidden="true">×</span>
      </button>
    </div>
  )
}

type AuthFormProps = {
  mode: AuthMode
  onDismiss: () => void
  onSwitch: (mode: AuthMode) => void
  onSuccess: (session: Session) => void
}

function AuthForm({ mode, onDismiss, onSwitch, onSuccess }: AuthFormProps) {
  const registering = mode === 'registration'
  const { title, description, submit } = forms[mode]
  const [visible, setVisible] = useState(false)
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (pending) {
      return
    }

    setMessage('')
    setPending(true)

    try {
      const data = new FormData(event.currentTarget)

      if (mode === 'recovery') {
        await requestPasswordReset(String(data.get('email')).trim())
        setMessage(
          'Если адрес подтверждён, на него придёт письмо со ссылкой. Она действует 30 минут.',
        )
        return
      }

      const session = await authenticate(data)
      onSuccess(session)
    } catch (error) {
      setMessage(authError(error))
    } finally {
      setPending(false)
    }
  }

  return (
    <form
      method="post"
      className="auth-card ym-disable-record-keys"
      onChange={() => setMessage('')}
      onSubmit={handleSubmit}
    >
      <div>
        <AuthHeading title={title} onDismiss={onDismiss} />
        <p>{description}</p>
      </div>
      <div className="auth-fields">
        {registering && (
          <label>
            Имя
            <input
              name="firstName"
              autoComplete="given-name"
              placeholder="Например, Мария"
              required
              maxLength={100}
              pattern=".*\S.*"
            />
          </label>
        )}
        {registering && (
          <label>
            Пол
            <select name="gender" defaultValue="" required>
              <option value="" disabled>
                Выберите пол
              </option>
              <option value="female">Женский</option>
              <option value="male">Мужской</option>
            </select>
          </label>
        )}
        {mode !== 'recovery' && (
          <label>
            {registering ? 'Логин' : 'Логин или электронная почта'}
            <input
              name="username"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              placeholder={registering ? 'maria.ivanova' : 'maria.ivanova или maria@example.ru'}
              required
              minLength={registering ? 3 : 1}
              maxLength={registering ? 32 : 254}
              pattern={registering ? '[a-zA-Z0-9._\\-]+' : undefined}
              title={
                registering
                  ? 'От 3 до 32 символов: латинские буквы, цифры, точка, дефис и подчёркивание'
                  : undefined
              }
            />
          </label>
        )}
        {mode !== 'login' && (
          <label>
            Электронная почта
            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="maria.ivanova@yandex.ru"
              required
              maxLength={254}
            />
          </label>
        )}
        {registering && (
          <label>
            <span className="auth-row">
              Телефон <span>Необязательно</span>
            </span>
            <input
              type="tel"
              name="phone"
              maxLength={32}
              autoComplete="tel"
              placeholder="+7 (999) 000-00-00"
            />
          </label>
        )}
        {mode !== 'recovery' && (
          <div className="auth-password">
            <label htmlFor="password">Пароль</label>
            <input
              id="password"
              name="password"
              type={visible ? 'text' : 'password'}
              autoComplete={registering ? 'new-password' : 'current-password'}
              placeholder={registering ? `Минимум ${minPasswordLength} символов` : 'Введите пароль'}
              minLength={registering ? minPasswordLength : 1}
              maxLength={128}
              required
            />
            <button
              type="button"
              aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'}
              onClick={() => setVisible(!visible)}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
                fill="none"
                aria-hidden="true"
              >
                <path d="M2 12Q12 -1 22 12Q12 25 2 12Z" />
                <circle cx="12" cy="12" r="3" />
                {visible && <path d="M3 3L21 21" />}
              </svg>
            </button>
          </div>
        )}
        {registering && <p>От {minPasswordLength} до 128 символов.</p>}
      </div>
      {registering && (
        <>
          <label className="auth-check">
            <input type="checkbox" name="agreeToProcPersonalData" required />
            <span>
              Я принимаю{' '}
              <a href={`${home}privacy/`} target="_blank" rel="noopener">
                Политику конфиденциальности
              </a>{' '}
              и даю{' '}
              <a href={`${home}consents/personal-data/`} target="_blank" rel="noopener">
                Согласие на обработку персональных данных
              </a>
              .
            </span>
          </label>
          <label className="auth-check">
            <input type="checkbox" name="agreeToReceivePromo" />Я даю согласие на получение рассылки
            с полезными материалами и новостями по электронной почте
          </label>
        </>
      )}
      {mode === 'login' && (
        <div className="auth-row">
          <label className="auth-check">
            <input type="checkbox" name="rememberMe" />
            Запомнить меня
          </label>
          <button
            className="text-link"
            disabled={pending}
            type="button"
            onClick={() => onSwitch('recovery')}
          >
            Забыли пароль?
          </button>
        </div>
      )}
      <button className="button button--primary" type="submit" disabled={pending}>
        {pending ? 'Подождите…' : submit}
      </button>
      {message && <p role={mode === 'recovery' ? 'status' : 'alert'}>{message}</p>}
      <div className="auth-row auth-switch">
        {mode === 'recovery' ? (
          <button
            className="text-link"
            disabled={pending}
            type="button"
            onClick={() => onSwitch('login')}
          >
            Вернуться ко входу
          </button>
        ) : (
          <>
            {registering ? 'Уже есть аккаунт?' : 'Ещё нет аккаунта?'}
            <button
              className="text-link"
              disabled={pending}
              type="button"
              onClick={() => onSwitch(mode === 'login' ? 'registration' : 'login')}
            >
              {registering ? 'Войти в кабинет' : 'Создать аккаунт'}
            </button>
          </>
        )}
      </div>
    </form>
  )
}
