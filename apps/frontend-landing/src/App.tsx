import { useRef, useState } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import {
  approach,
  clubUrl,
  contact,
  diplomas,
  documents,
  guides,
  navigation,
  programStages,
  publications,
  qualifications,
  requestGroups,
  services,
  workDetails,
} from './content'
import ProgramCharts from './ProgramCharts'
import './App.css'

function imagePath(file: string) {
  return `${import.meta.env.BASE_URL}images/${file}`
}

type ExternalLinkProps = {
  href: string
  children: ReactNode
  className?: string
}

function ExternalLink({ href, children, className }: ExternalLinkProps) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}

function Arrow({ direction = 'external' }: { direction?: 'external' | 'down' | 'right' }) {
  const symbols = { external: '↗', down: '↓', right: '→' }

  return (
    <span className="arrow" aria-hidden="true">
      {symbols[direction]}
    </span>
  )
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)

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
      <div className="site-header__inner container">
        <a href="#top" className="wordmark" onClick={() => setMenuOpen(false)}>
          Анна Алехина
        </a>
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
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </button>
        <nav
          id="main-navigation"
          className="site-nav"
          data-open={menuOpen}
          aria-label="Основная навигация"
        >
          <ul className="site-nav__links">
            {navigation.map(([label, target]) => (
              <li key={target}>
                <a href={target} onClick={() => setMenuOpen(false)}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <a
            className="button button--cream site-nav__booking"
            href="#services"
            onClick={() => setMenuOpen(false)}
          >
            Записаться <Arrow direction="right" />
          </a>
        </nav>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section className="hero tone-dark" aria-labelledby="hero-title">
      <div className="hero__grid container">
        <div className="hero__copy">
          <p className="eyebrow hero__credentials">Врач-эндокринолог · врач-диетолог</p>
          <h1 id="hero-title">
            Снижать вес — <em>не значит</em> всю жизнь сидеть на диете
          </h1>
          <p className="hero__intro">
            Помогаю понять, что влияет на вес, и наладить питание с учётом здоровья и вашего ритма
            жизни.
          </p>
          <div className="hero__action">
            <a className="button button--cream" href="#services">
              Записаться на консультацию <Arrow direction="down" />
            </a>
            <span>Онлайн · до 60 минут</span>
          </div>
        </div>
        <figure className="hero__portrait">
          <img
            src={imagePath('portrait.webp')}
            srcSet={`${imagePath('portrait-small.webp')} 650w, ${imagePath('portrait.webp')} 1000w`}
            sizes="(max-width: 740px) calc(100vw - max(40px, 10vw)), (max-width: 1280px) 39vw, 490px"
            width="1000"
            height="1069"
            fetchPriority="high"
            alt="Анна Алехина, врач-эндокринолог и диетолог"
          />
          <figcaption>
            <span>Анна Алехина</span>
            <span>Питание и пищевое поведение</span>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

function Requests() {
  return (
    <section className="section section--requests" aria-labelledby="requests-title">
      <div className="container">
        <h2 className="section-title" id="requests-title">
          С какими запросами ко мне обращаются
        </h2>
        <div className="request-grid">
          {requestGroups.map(({ title, items }) => (
            <div key={title} className="request-group">
              <h3>{title}</h3>
              <ul className="check-list">
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Services({ onBook }: { onBook: (topic: string) => void }) {
  return (
    <section id="services" className="section section--services" aria-labelledby="services-title">
      <div className="container">
        <div className="section-head">
          <h2 className="section-title" id="services-title">
            Форматы работы
          </h2>
          <p>Начните с одной встречи или выберите регулярную поддержку.</p>
        </div>
        <div className="service-grid">
          {services.map((service) => (
            <article className={`service-card service-card--${service.kind}`} key={service.kind}>
              <p className="eyebrow">{service.format}</p>
              <h3>{service.title}</h3>
              <p>{service.intro}</p>
              <ul className="check-list">
                {service.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <div className="service-card__bottom">
                <p className="service-card__takeaway">{service.takeaway}</p>
                <p className="service-card__price">{service.price ?? service.priceNote}</p>
                <button
                  className={`button ${service.kind === 'consultation' ? 'button--navy' : 'button--light-outline'}`}
                  type="button"
                  onClick={() => onBook(service.title)}
                >
                  {service.action} <Arrow direction="right" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function About() {
  return (
    <section id="about" className="section section--about" aria-labelledby="about-title">
      <div className="container about-grid">
        <img
          className="about-photo"
          src={imagePath('about.webp')}
          width="780"
          height="780"
          alt="Анна Алехина со стетоскопом"
          loading="lazy"
        />
        <div>
          <p className="eyebrow">Обо мне</p>
          <h2 className="section-title" id="about-title">
            Анна Алехина
          </h2>
          <p className="intro">
            Я врач-эндокринолог, диетолог и консультант по пищевому поведению. Соединяю медицинский
            подход с работой над привычками и отношениями с едой.
          </p>
          <p>
            Также работаю со спортсменами и активными любителями спорта, которые хотят выстроить
            питание для набора мышечной массы.
          </p>
          <details className="disclosure about-credentials">
            <summary>Образование и дипломы</summary>
            <div className="disclosure__content">
              <ul className="check-list">
                {qualifications.map((qualification) => (
                  <li key={qualification}>{qualification}</li>
                ))}
              </ul>
              <details className="disclosure diploma-disclosure">
                <summary>Посмотреть дипломы и сертификаты</summary>
                <ul className="diploma-grid">
                  {diplomas.map((diploma, index) => (
                    <li key={diploma.url}>
                      <ExternalLink href={diploma.url} className="diploma-link">
                        <img
                          src={imagePath(diploma.image)}
                          width="360"
                          height="255"
                          alt={`Диплом или сертификат № ${index + 1}`}
                          loading="lazy"
                        />
                      </ExternalLink>
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          </details>
        </div>
      </div>
    </section>
  )
}

function Approach() {
  return (
    <section id="approach" className="section section--approach" aria-labelledby="approach-title">
      <div className="container">
        <div className="approach-grid">
          <div className="approach-visual">
            <img
              src={imagePath('table.webp')}
              width="850"
              height="1133"
              alt="Хлеб, овощи и сыр на столе для пикника"
              loading="lazy"
            />
          </div>
          <div>
            <p className="eyebrow">Мой подход</p>
            <h2 className="section-title" id="approach-title">
              Питание, которое вписывается в жизнь
            </h2>
            <ul className="approach-list">
              {approach.map(([title, description]) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="work-details">
          <h3>Как проходит работа</h3>
          <div>
            {workDetails.map(([title, description]) => (
              <details className="disclosure" key={title}>
                <summary>{title}</summary>
                <p className="disclosure__content">{description}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Program({ onBook }: { onBook: (topic: string) => void }) {
  return (
    <section
      id="program"
      className="section section--program tone-dark"
      aria-labelledby="program-title"
    >
      <div className="container">
        <div className="program-head">
          <div>
            <p className="eyebrow">Программа сопровождения</p>
            <h2 className="section-title" id="program-title">
              Система веса
            </h2>
            <p className="intro">
              Постепенно переходим от регулярной совместной работы к самостоятельному сохранению
              веса и профилактическим встречам.
            </p>
          </div>
          <button
            className="button button--cream"
            type="button"
            onClick={() => onBook('Программа «Система веса»')}
          >
            Обсудить участие <Arrow direction="right" />
          </button>
        </div>
        <ol className="program-stages">
          {programStages.map((stage, index) => (
            <li className="program-stage" key={stage.title}>
              <div className="program-stage__marker" aria-hidden="true">
                {index + 1}
              </div>
              <div>
                <p className="program-stage__duration">{stage.duration}</p>
                <h3>{stage.title}</h3>
                <p className="program-stage__schedule">{stage.schedule}</p>
                <p>{stage.description}</p>
              </div>
            </li>
          ))}
        </ol>
        <ProgramCharts />
        <details className="disclosure program-details">
          <summary>Зачем нужен этап стабилизации?</summary>
          <div className="disclosure__content">
            <p>
              После активного снижения веса важно понять, какие привычки получится сохранить в
              обычной жизни. На встречах мы разбираем ситуации, в которых возвращаются прежние
              трудности, и корректируем план.
            </p>
          </div>
        </details>
      </div>
    </section>
  )
}

function Resources() {
  return (
    <section className="section section--resources" aria-labelledby="resources-title">
      <div className="container">
        <div className="section-head">
          <h2 className="section-title" id="resources-title">
            Гайды и материалы
          </h2>
          <p>Бесплатные подборки по питанию в Telegram.</p>
        </div>
        <ul className="guide-grid">
          {guides.map((guide) => (
            <li key={guide.url}>
              <ExternalLink href={guide.url} className="guide-card">
                <img src={imagePath(guide.image)} alt="" width="620" height="420" loading="lazy" />
                <span>
                  {guide.title} <Arrow />
                </span>
              </ExternalLink>
            </li>
          ))}
        </ul>
        <article className="club">
          <img src={imagePath('club.webp')} alt="" width="660" height="917" loading="lazy" />
          <div>
            <h3>Кулинарный клуб</h3>
            <p>Сборник рецептов для завтраков, обедов, ужинов, перекусов и выпечки.</p>
            <ExternalLink href={clubUrl} className="text-link">
              Открыть сборник в Telegram <Arrow />
            </ExternalLink>
          </div>
        </article>
        <details className="disclosure media">
          <summary>Публикации, интервью и преподавание</summary>
          <ul className="media-list disclosure__content">
            {publications.map(([name, subject, url]) => (
              <li key={url}>
                <ExternalLink href={url} className="text-link">
                  {name} <Arrow />
                </ExternalLink>
                <span>{subject}</span>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer id="contacts" className="site-footer tone-dark" aria-labelledby="contacts-title">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h2 className="section-title" id="contacts-title">
              Контакты
            </h2>
            <p>Время работы 10:00–18:00 мск</p>
            <address className="footer-address">
              <a href={contact.phoneHref}>{contact.phone}</a>
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
            </address>
            <div className="footer-actions">
              <ExternalLink href={contact.telegram} className="button button--cream">
                Написать в Telegram <Arrow />
              </ExternalLink>
              <ExternalLink href={contact.max} className="button button--outline">
                Написать в MAX <Arrow />
              </ExternalLink>
            </div>
          </div>
          <div className="footer-links">
            <h3>Каналы</h3>
            <ul>
              <li>
                <ExternalLink href={contact.telegramChannel}>
                  Telegram <Arrow />
                </ExternalLink>
              </li>
              <li>
                <ExternalLink href={contact.maxChannel}>
                  MAX <Arrow />
                </ExternalLink>
              </li>
              <li>
                <ExternalLink href={contact.youtube}>
                  YouTube <Arrow />
                </ExternalLink>
              </li>
            </ul>
          </div>
          <div className="footer-links">
            <h3>Документы</h3>
            <ul>
              {documents.map(([label, url]) => (
                <li key={url}>
                  <ExternalLink href={url}>
                    {label} <Arrow />
                  </ExternalLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="footer-legal">
          <span>ИП Алехина Анна Исаевна</span>
          <span>ИНН 772473498100</span>
          <span>ОГРНИП 321774600548918</span>
        </div>
      </div>
    </footer>
  )
}

function App() {
  const bookingDialog = useRef<HTMLDialogElement>(null)
  const [bookingTopic, setBookingTopic] = useState('')

  function openBooking(topic: string) {
    setBookingTopic(topic)
    bookingDialog.current?.showModal()
  }

  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) {
      event.currentTarget.close()
    }
  }

  return (
    <div id="top">
      <a className="skip-link" href="#main">
        К содержанию
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Requests />
        <Services onBook={openBooking} />
        <About />
        <Approach />
        <Program onBook={openBooking} />
        <Resources />
      </main>
      <Footer />
      <dialog
        className="booking-dialog"
        ref={bookingDialog}
        aria-labelledby="booking-title"
        aria-describedby="booking-topic booking-instructions"
        onClick={closeOnBackdrop}
      >
        <div className="booking-dialog__panel">
          <form method="dialog">
            <button className="dialog-close" type="submit" aria-label="Закрыть окно записи">
              <span aria-hidden="true">×</span>
            </button>
          </form>
          <h2 id="booking-title">Связаться с Анной</h2>
          <p className="booking-dialog__topic" id="booking-topic">
            {bookingTopic}
          </p>
          <p id="booking-instructions">
            Выберите мессенджер, чтобы написать Анне и договориться о встрече.
          </p>
          <div className="booking-dialog__actions">
            <ExternalLink href={contact.telegram} className="button button--navy">
              Telegram <Arrow />
            </ExternalLink>
            <ExternalLink href={contact.max} className="button button--light-outline">
              MAX <Arrow />
            </ExternalLink>
          </div>
        </div>
      </dialog>
    </div>
  )
}

export default App
