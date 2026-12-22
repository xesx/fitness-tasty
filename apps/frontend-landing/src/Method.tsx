import './Method.css'

import {
  activeStageFirstMonthBalance,
  activeStageMonthlyConsultations,
  activeStageMonthlyPrice,
  activeStagePackageBalance,
  activeStagePackagePrice,
  activeStagePackageSavings,
  consultationPrice,
  programStages,
} from './content'
import { LandingDiary } from './LandingDiary'

const requests = [
  { title: 'Вес возвращается после диет', icon: '↻' },
  { title: 'Вес не снижается', icon: '→' },
  { title: 'Вечером бывает трудно остановиться', icon: '☾' },
  { title: 'Сложно встроить питание в рабочий день' },
]

const workSteps = [
  {
    title: 'На первой встрече',
    description: 'Разбираем историю веса, текущее питание, состояние здоровья и режим дня.',
  },
  {
    title: 'Что пробуем дальше',
    description: 'Подбираем посильные изменения в питании и движении и проверяем, что приживается.',
  },
  {
    title: 'Обратная связь',
    description: 'В сопровождении разбираем дневник питания и сложные ситуации между встречами.',
  },
]

export function WorkSection() {
  return (
    <section className="method-work" id="how-we-work" aria-labelledby="work-heading">
      <div className="container method-work__inner">
        <div className="method-work__requests">
          <h2 className="section-heading" id="work-heading">
            С чем ко мне обращаются
          </h2>
          <p className="method-work__intro">
            Подбираем решения под ваш ритм жизни, привычки и предпочтения в еде.
          </p>
          <ul className="method-work__request-list" role="list">
            {requests.map(({ title, icon }) => (
              <li key={title}>
                <span
                  aria-hidden="true"
                  className={icon ? 'method-work__icon' : 'method-work__icon method-work__clock'}
                >
                  {icon}
                </span>
                {title}
              </li>
            ))}
          </ul>
        </div>

        <div className="method-work__process">
          <div className="method-work__photo">
            <img
              className="method-work__photo--desktop"
              src={`${import.meta.env.BASE_URL}images/table.webp`}
              width="850"
              height="1134"
              alt="Помидоры и хлеб на столе"
              loading="lazy"
            />
            <img
              className="method-work__photo--mobile"
              src={`${import.meta.env.BASE_URL}images/club.webp`}
              width="660"
              height="918"
              alt="Фрукты и зелень на кухонной доске"
              loading="lazy"
            />
          </div>
          <div className="method-work__steps">
            <h3>Как устроена работа</h3>
            <ul className="method-work__step-list" role="list">
              {workSteps.map(({ title, description }) => (
                <li key={title}>
                  <h4>{title}</h4>
                  <p>{description}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

export function SystemSection({ onBook, onAsk }: { onBook: () => void; onAsk: () => void }) {
  return (
    <section className="method-system" id="system" aria-labelledby="system-heading">
      <div className="container method-system__inner">
        <div className="method-system__intro">
          <h2 className="section-heading" id="system-heading">
            Программа «Система веса»
          </h2>
          <p>
            Большая часть программы посвящена не снижению веса, а его сохранению: полгода
            стабилизации и два года контрольных встреч. Подходит тем, кто уже снижал вес и набирал
            его снова. В программу можно войти после первичной консультации.
          </p>
        </div>

        <ol className="method-system__stages" role="list">
          {programStages.map(({ title, schedule, description }, index) => (
            <li className="method-stage" key={title}>
              <div className="method-stage__header">
                <span aria-hidden="true" className="method-stage__number">
                  {index + 1}
                </span>
                <div>
                  <p className="method-stage__timing">{schedule}</p>
                  <h3>{title}</h3>
                </div>
              </div>
              <p>{description}</p>
            </li>
          ))}
        </ol>

        <section className="method-system__payment" aria-labelledby="program-payment-heading">
          <h3 id="program-payment-heading">Как устроена оплата</h3>
          <p>
            Активный этап стоит {activeStageMonthlyPrice} в месяц. В оплату входят{' '}
            {activeStageMonthlyConsultations} и разбор дневника между ними.
          </p>
          <p>
            Три месяца активного этапа можно оплатить сразу за {activeStagePackagePrice}. Экономия
            по сравнению с тремя помесячными платежами: {activeStagePackageSavings}.
          </p>
          <p>
            Если вы начнёте программу в течение 10 дней после первичной консультации, её стоимость (
            {consultationPrice}) зачтём в любом варианте. Доплата составит{' '}
            {activeStageFirstMonthBalance} за первый месяц или {activeStagePackageBalance} за три
            месяца.
          </p>
          <p>На стабилизации и контрольном этапе вы оплачиваете каждую встречу отдельно.</p>
        </section>

        <div className="method-system__actions">
          <button
            className="button button--primary"
            type="button"
            aria-haspopup="dialog"
            onClick={onBook}
          >
            Записаться на первичную консультацию
          </button>
          <button className="text-link" type="button" aria-haspopup="dialog" onClick={onAsk}>
            Задать вопрос о программе
          </button>
        </div>

        <LandingDiary onBook={onBook} />
      </div>
    </section>
  )
}
