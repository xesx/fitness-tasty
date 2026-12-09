import { useState, type RefObject } from 'react'
import { clubUrl, contact, documents, guides, services } from './content'
import './Contact.css'

export type BookingTopic = 'consultation' | 'program'

const hours = 'Часы работы 10:00–18:00 (мск)'
const bookingDetails = {
  consultation: {
    title: 'Запись на консультацию',
    description: 'Выберите, где вам удобно написать. Анна предложит ближайшее время встречи.',
    message:
      'Здравствуйте! Хочу записаться на первую онлайн-консультацию. Подскажите, пожалуйста, ближайшее время.',
  },
  program: {
    title: 'Условия программы «Система веса»',
    description: 'Выберите, где вам удобно написать. Анна расскажет о формате и ближайшем старте.',
    message: 'Здравствуйте! Хочу узнать условия участия в программе «Система веса».',
  },
}

const consultation = services.find((service) => service.kind === 'consultation')
const faq = [
  [
    'Сколько стоит первая консультация?',
    consultation?.price
      ? `Индивидуальная онлайн-консультация длится до 60 минут и стоит ${consultation.price}.`
      : 'Индивидуальная онлайн-консультация длится до 60 минут. Стоимость уточняется при записи.',
  ],
  [
    'Как проходит первая встреча?',
    'Встречаемся онлайн в МТС Линк. Обсуждаем, как менялся вес, разбираем привычный рацион, режим сна и активности и намечаем первые шаги.',
  ],
  [
    'Что подготовить к консультации?',
    'Специальные анализы заранее сдавать не нужно. Если есть недавние обследования и список принимаемых препаратов, их можно показать на встрече.',
  ],
  [
    'Можно ли прийти только на одну встречу?',
    'Да, разовая консультация — самостоятельный формат. Продолжать работу в программе «Система веса» можно по вашему желанию.',
  ],
  [
    'Как оплатить и перенести запись?',
    'После согласования времени в Telegram или MAX Анна пришлёт способ оплаты и условия переноса встречи.',
  ],
  [
    'Можно ли обсудить питание на фоне терапии аГПП-1?',
    'Да, на консультации можно обсудить питание на фоне назначенной врачом терапии и подобрать рацион с учётом переносимости и ваших потребностей.',
  ],
]

const contactIcons = {
  phone:
    'M6.5 3.5H4.4c-.5 0-.9.4-.9.9 0 8.9 7.2 16.1 16.1 16.1.5 0 .9-.4.9-.9v-2.1a1 1 0 0 0-.8-1l-3.5-.7a1 1 0 0 0-.9.3l-1.6 1.6a13 13 0 0 1-7.4-7.4l1.6-1.6a1 1 0 0 0 .3-.9l-.7-3.5a1 1 0 0 0-1-.8Z',
  email: 'M3 5.5h18v13H3z M3 6l9 7 9-7',
  hours: 'M12 7v5l3 2 M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0Z',
}

function ContactIcon({ name }: { name: keyof typeof contactIcons }) {
  return (
    <svg
      className="contact-icon"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={contactIcons[name]} />
    </svg>
  )
}

export function ContactSection({ onBook }: { onBook: (topic: BookingTopic) => void }) {
  return (
    <section className="contact-section" id="contacts" aria-labelledby="faq-title">
      <div className="container contact-section__inner">
        <div className="contact-section__grid">
          <div className="contact-faq">
            <h2 className="section-heading" id="faq-title">
              Частые вопросы
            </h2>
            <div className="contact-faq__items">
              {faq.map(([question, answer]) => (
                <details key={question}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>

          <div className="contact-card">
            <div className="contact-card__intro">
              <h2>Записаться на консультацию</h2>
              <p>Выберите удобный мессенджер или свяжитесь напрямую по телефону и почте.</p>
            </div>
            <button
              className="button button--primary"
              type="button"
              aria-haspopup="dialog"
              onClick={() => onBook('consultation')}
            >
              Записаться на консультацию
            </button>
            <address className="contact-card__details">
              <a href={contact.phoneHref}>
                <ContactIcon name="phone" />
                {contact.phone}
              </a>
              <a href={`mailto:${contact.email}`}>
                <ContactIcon name="email" />
                {contact.email}
              </a>
              <p>
                <ContactIcon name="hours" />
                {hours}
              </p>
            </address>
          </div>
        </div>

        <div className="contact-resources">
          <p>Бесплатные материалы и рецепты</p>
          <ul aria-label="Гайды и кулинарный клуб">
            {guides.map(({ title, url }) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noopener noreferrer">
                  {title}
                </a>
              </li>
            ))}
            <li>
              <a href={clubUrl} target="_blank" rel="noopener noreferrer">
                Открыть кулинарный клуб
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  )
}

export function SiteFooter() {
  return (
    <footer className="contact-footer">
      <div className="container contact-footer__inner">
        <div className="contact-footer__business">
          <p className="contact-footer__name">ИП Алехина Анна Исаевна</p>
          <p>ИНН 772473498100 · ОГРНИП 321774600548918</p>
        </div>
        <div className="contact-footer__links">
          <ul className="contact-footer__documents" aria-label="Документы">
            {documents.map(([label, url]) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noopener noreferrer">
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <ul aria-label="Каналы Анны Алехиной">
            <li>
              <a href={contact.telegramChannel} target="_blank" rel="noopener noreferrer">
                Telegram
              </a>
            </li>
            <li>
              <a href={contact.maxChannel} target="_blank" rel="noopener noreferrer">
                MAX
              </a>
            </li>
            <li>
              <a href={contact.youtube} target="_blank" rel="noopener noreferrer">
                YouTube
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}

export function BookingDialog({
  dialogRef,
  topic,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>
  topic: BookingTopic
}) {
  const { title, description, message } = bookingDetails[topic]
  const [copyStatus, setCopyStatus] = useState('')

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message)
      setCopyStatus('Текст скопирован')
    } catch {
      setCopyStatus('Выделите и скопируйте текст вручную')
    }
  }

  return (
    <dialog
      className="booking-dialog"
      id="booking-modal"
      ref={dialogRef}
      aria-labelledby="booking-title"
      aria-describedby="booking-description"
      onClose={() => setCopyStatus('')}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
    >
      <div className="booking-dialog__content">
        <header className="booking-dialog__header">
          <div>
            <h2 id="booking-title">{title}</h2>
            <p id="booking-description">{description}</p>
          </div>
          <form method="dialog">
            <button
              className="booking-dialog__close"
              type="submit"
              aria-label="Закрыть окно записи"
            >
              <span aria-hidden="true">×</span>
            </button>
          </form>
        </header>
        <div className="booking-dialog__channels">
          <a
            className="button button--primary"
            href={contact.telegram}
            target="_blank"
            rel="noopener noreferrer"
          >
            Написать в Telegram
          </a>
          <a
            className="button button--secondary"
            href={contact.max}
            target="_blank"
            rel="noopener noreferrer"
          >
            Написать в MAX
          </a>
        </div>
        <div className="booking-dialog__template">
          <div className="booking-dialog__template-heading">
            <p>Текст для копирования</p>
            <button type="button" onClick={copyMessage}>
              Скопировать
            </button>
          </div>
          <p>{message}</p>
          <p className="booking-dialog__copy-status" role="status">
            {copyStatus}
          </p>
        </div>
        <footer className="booking-dialog__footer">
          <p>{hours}</p>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
        </footer>
      </div>
    </dialog>
  )
}
