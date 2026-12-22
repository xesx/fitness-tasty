import './App.css'

import { useRef, useState } from 'react'

import { About } from './About'
import { BookingDialog, type BookingTopic, ContactSection, SiteFooter } from './Contact'
import { consultationDurationMinutes, navigation, services } from './content'
import { SystemSection, WorkSection } from './Method'
import { ReviewsSection } from './Reviews'

function Header({ onBook }: { onBook: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const bookingButton = (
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
          {bookingButton}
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
        <div className="site-header__desktop">{bookingButton}</div>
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
      <Header onBook={openBooking} />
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
      <BookingDialog dialogRef={bookingDialog} topic={bookingTopic} />
    </div>
  )
}

export default App
