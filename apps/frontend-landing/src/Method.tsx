import { activeStageMonthlyPrice, consultationPrice, programStages } from './content'
import './Method.css'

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
            Активный этап стоит {activeStageMonthlyPrice} в месяц. В оплату входят еженедельные
            встречи и разбор дневника между ними.
          </p>
          <p>На стабилизации и контрольном этапе вы оплачиваете каждую встречу отдельно.</p>
          <p>Продолжать или нет, вы решаете в конце каждого месяца и после каждого этапа.</p>
          <p>
            Если вы начнёте «Систему веса» в течение 10 дней после первичной консультации,{' '}
            {consultationPrice} за неё засчитываются в оплату первого месяца.
          </p>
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

        <figure className="method-system__diary">
          <figcaption>
            <strong>Пример: такой дневник вы ведёте на первом этапе</strong>
            <span>Вымышленные данные</span>
          </figcaption>
          <p>
            <time dateTime="08:30">08:30</time> — кофе. Голод 3/10.
          </p>
          <p>
            <time dateTime="15:40">15:40</time> — шаурма у офиса. Голод 9/10.
          </p>
          <p>
            <time dateTime="21:00">21:00</time> — макароны с сыром, печенье. Насыщение: «переела».
          </p>
          <p className="method-system__diary-comment">
            <strong>Пример разбора на встрече</strong>
            Что помешало поесть до 15:40? Обсудим, какой вариант первого приёма пищи впишется в ваш
            рабочий день, и выберем одно изменение на неделю.
          </p>
        </figure>
      </div>
    </section>
  )
}
