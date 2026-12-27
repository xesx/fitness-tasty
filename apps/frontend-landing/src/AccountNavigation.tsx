import './AccountNavigation.css'

import { useEffect, useId, useRef, useState } from 'react'

import { BookingDialog } from './Contact'

const home = import.meta.env.BASE_URL
const sections = [
  { path: 'profile', label: 'Профайл' },
  { path: 'diary', label: 'Дневник' },
  { path: 'progress', label: 'Прогресс' },
] as const

type Section = (typeof sections)[number]['path']
type AccountLinksProps = { current?: Section; onNavigate?: () => void }

function AccountLinks({ current, onNavigate }: AccountLinksProps) {
  return (
    <>
      {sections.map(({ path, label }) => (
        <li key={path}>
          <a
            href={`${home}${path}/`}
            aria-current={current === path ? 'page' : undefined}
            onClick={onNavigate}
          >
            {label}
          </a>
        </li>
      ))}
    </>
  )
}

type AccountMenuProps = { firstName: string; onOpen?: () => void; current?: Section }

export function AccountMenu({ firstName, onOpen, current }: AccountMenuProps) {
  const [open, setOpen] = useState(false)
  const container = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const listId = useId()

  useEffect(() => {
    if (!open) {
      return
    }

    function closeOutside(event: Event) {
      if (event.target instanceof Node && !container.current?.contains(event.target)) {
        setOpen(false)
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }

    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  return (
    <div className="account-menu" ref={container}>
      <button
        type="button"
        className="button account-button account-button--signed-in"
        ref={trigger}
        aria-label={`Меню пользователя: ${firstName}`}
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => {
          onOpen?.()
          setOpen(!open)
        }}
      >
        <span className="account-button__avatar" aria-hidden="true">
          {Array.from(firstName)[0].toUpperCase()}
        </span>
        <span className="account-button__label">{firstName}</span>
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="m3 6 5 5 5-5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <ul className="account-menu__list" id={listId} hidden={!open}>
        <AccountLinks current={current} onNavigate={() => setOpen(false)} />
      </ul>
    </div>
  )
}

type AccountHeaderProps = { current: Section; firstName?: string }

export function AccountHeader({ current, firstName }: AccountHeaderProps) {
  const bookingDialog = useRef<HTMLDialogElement>(null)

  return (
    <header className={`account-header account-header--${current}`}>
      <div className="container">
        <a className="button account-button" href={home} aria-label="На главную">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M20 12H4m7-7-7 7 7 7"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>На главную</span>
        </a>
        <nav aria-label="Личный кабинет">
          <ul>
            <AccountLinks current={current} />
          </ul>
        </nav>
        <div className="account-header__actions">
          {firstName && <AccountMenu firstName={firstName} current={current} />}
          <button
            className="button button--inverted"
            type="button"
            aria-haspopup="dialog"
            onClick={() => bookingDialog.current?.showModal()}
          >
            Записаться
          </button>
        </div>
      </div>
      <BookingDialog dialogRef={bookingDialog} topic="consultation" />
    </header>
  )
}
