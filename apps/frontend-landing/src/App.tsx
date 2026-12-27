import './App.css'

import { useEffect, useId, useRef, useState } from 'react'

import { About } from './About'
import { AuthDialog } from './AuthDialog'
import { BookingDialog, type BookingTopic, ContactSection, SiteFooter } from './Contact'
import { consultationDurationMinutes, navigation, services } from './content'
import { SystemSection, WorkSection } from './Method'
import { ReviewsSection } from './Reviews'
import { useAuthSession } from './useAuthSession'

type AccountMenuProps = { firstName: string; onOpen: () => void }

function AccountMenu({ firstName, onOpen }: AccountMenuProps) {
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
          onOpen()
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
        <li>
          <a href={`${import.meta.env.BASE_URL}profile/`} onClick={() => setOpen(false)}>
            Профайл
          </a>
        </li>
        <li>
          <a href={`${import.meta.env.BASE_URL}diary/`} onClick={() => setOpen(false)}>
            Дневник
          </a>
        </li>
        <li>
          <button type="button" disabled>
            Прогресс
          </button>
        </li>
      </ul>
    </div>
  )
}

type HeaderProps = { onBook: () => void; onAccount: () => void; firstName?: string }

function Header({ onBook, onAccount, firstName }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const headerActions = (
    <>
      {firstName ? (
        <AccountMenu firstName={firstName} onOpen={() => setMenuOpen(false)} />
      ) : (
        <button
          type="button"
          className="button account-button"
          aria-haspopup="dialog"
          onClick={() => {
            setMenuOpen(false)
            onAccount()
          }}
          aria-label="Личный кабинет"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21a8 7 0 0 1 16 0" />
          </svg>
          <span className="account-button__label">Личный кабинет</span>
        </button>
      )}
      <button
        className="button button--inverted"
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setMenuOpen(false)
          onBook()
        }}
      >
        Записаться
      </button>
    </>
  )

  return (
    <header
      className="site-header"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && menuOpen) {
          setMenuOpen(false)
          menuButton.current?.focus()
        }
      }}
    >
      <div className="container site-header__inner">
        <a href="#top" className="wordmark" onClick={() => setMenuOpen(false)}>
          Анна Алехина
        </a>
        <div className="site-header__mobile">
          {headerActions}
          <button
            className="menu-toggle"
            type="button"
            ref={menuButton}
            aria-controls="main-navigation"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span aria-hidden="true" />
          </button>
        </div>
        <nav
          id="main-navigation"
          className="site-nav"
          data-open={menuOpen}
          aria-label="Основная навигация"
        >
          <ul>
            {navigation.map(([label, target]) => (
              <li key={target}>
                <a href={target} onClick={() => setMenuOpen(false)}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="site-header__desktop">{headerActions}</div>
      </div>
    </header>
  )
}

function Hero({ onBook }: { onBook: () => void }) {
  const imageBase = `${import.meta.env.BASE_URL}images/`
  const price = services.find((service) => service.kind === 'consultation')?.price

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero__inner">
        <div className="hero__content">
          <div className="hero__heading">
            <p className="hero__credentials">Анна Алехина · врач-эндокринолог и диетолог</p>
            <h1 id="hero-title">Вес не снижается или возвращается после диет?</h1>
          </div>
          <p className="hero__intro">
            На онлайн-консультации разберём, как менялся ваш вес, как вы питаетесь и что уже
            пробовали. Вместе определим, с чего начать и какие изменения подойдут вашему распорядку
            дня.
          </p>
          <p className="hero__details">
            До {consultationDurationMinutes} минут · МТС Линк ·{' '}
            {price ?? 'стоимость уточняется при записи'}
          </p>
          <div className="hero__booking">
            <div className="hero__actions">
              <button
                className="button button--primary"
                type="button"
                aria-haspopup="dialog"
                onClick={onBook}
              >
                Записаться на консультацию
              </button>
              <a className="text-link" href="#system">
                Как устроена программа «Система веса»
              </a>
            </div>
            <p className="hero__booking-note">
              Можно прийти на одну встречу. Продолжать в программе необязательно.
            </p>
          </div>
        </div>
        <div className="hero__portrait">
          <img
            src={`${imageBase}portrait.webp`}
            srcSet={`${imageBase}portrait-small.webp 650w, ${imageBase}portrait.webp 1000w`}
            sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1200px) 39vw, 453px"
            width="1000"
            height="1070"
            fetchPriority="high"
            alt="Анна Алехина, врач-эндокринолог и диетолог"
          />
        </div>
      </div>
    </section>
  )
}

function Formats({ onBook }: { onBook: () => void }) {
  return (
    <section className="formats" id="formats" aria-labelledby="formats-title">
      <div className="container formats__inner">
        <div className="formats__heading">
          <h2 className="section-heading" id="formats-title">
            Консультация и программа
          </h2>
          <p>
            Начните с одной встречи, чтобы оценить ситуацию и составить план, или выберите
            длительную системную работу.
          </p>
        </div>
        <div className="formats__grid">
          {services.map((service) => (
            <article className={`format-card format-card--${service.kind}`} key={service.kind}>
              <header className="format-card__heading">
                <p>{service.format}</p>
                <h3>{service.title}</h3>
              </header>
              <p className="format-card__intro">{service.intro}</p>
              <ul className="format-card__highlights">
                {service.points.map((point) => (
                  <li key={point}>
                    <span aria-hidden="true">✓</span>
                    {point}
                  </li>
                ))}
              </ul>
              <footer className="format-card__footer">
                <p className="format-card__price">
                  <span>{service.kind === 'consultation' ? 'Стоимость' : 'Активный этап'}</span>
                  <strong>{service.price ?? service.priceNote}</strong>
                </p>
                <div className="format-card__actions">
                  {service.kind === 'program' && (
                    <a className="text-link" href="#system">
                      Этапы программы
                    </a>
                  )}
                  <button
                    className={`button ${service.kind === 'consultation' ? 'button--primary' : 'button--secondary'}`}
                    type="button"
                    aria-haspopup="dialog"
                    onClick={onBook}
                  >
                    Записаться на консультацию
                  </button>
                </div>
              </footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function App() {
  const session = useAuthSession()
  const [authOpen, setAuthOpen] = useState(false)
  const bookingDialog = useRef<HTMLDialogElement>(null)
  const [bookingTopic, setBookingTopic] = useState<BookingTopic>('consultation')

  function openDialog(topic: BookingTopic) {
    setBookingTopic(topic)
    bookingDialog.current?.showModal()
  }

  function openBooking() {
    openDialog('consultation')
  }

  return (
    <div id="top">
      <a className="skip-link" href="#main">
        К содержанию
      </a>
      <Header
        firstName={session.user?.firstName}
        onBook={openBooking}
        onAccount={() => setAuthOpen(true)}
      />
      <main id="main" tabIndex={-1}>
        <Hero onBook={openBooking} />
        <div id="services" />
        <Formats onBook={openBooking} />
        <div id="approach" />
        <WorkSection />
        <div id="program" />
        <SystemSection onBook={openBooking} onAsk={() => openDialog('program')} />
        <About />
        <ContactSection onBook={openBooking} />
        <ReviewsSection />
      </main>
      <SiteFooter />
      {authOpen && <AuthDialog session={session} onClose={() => setAuthOpen(false)} />}
      <BookingDialog dialogRef={bookingDialog} topic={bookingTopic} />
    </div>
  )
}

export default App
