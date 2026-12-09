import { programStages } from './content'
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

export function SystemSection({ onBook }: { onBook: (topic: 'program') => void }) {
  return (
    <section className="method-system" id="system" aria-labelledby="system-heading">
      <div className="container method-system__inner">
        <div className="method-system__intro">
          <h2 className="section-heading" id="system-heading">
            Программа «Система веса»
          </h2>
          <p>
            Подходит тем, кому нужна регулярная поддержка врача для снижения веса и сохранения
            результата. В программу можно войти после первичной консультации.
          </p>
        </div>

        <ol className="method-system__stages" role="list">
          {programStages.map(({ title, duration, schedule, description }, index) => (
            <li className="method-stage" key={title}>
              <div className="method-stage__header">
                <span aria-hidden="true" className="method-stage__number">
                  {index + 1}
                </span>
                <div>
                  <p className="method-stage__timing">
                    {index === 0 ? schedule : `${duration} · ${schedule.toLowerCase()}`}
                  </p>
                  <h3>{title}</h3>
                </div>
              </div>
              <p>{description}</p>
            </li>
          ))}
        </ol>

        <button
          className="button button--secondary method-system__action"
          type="button"
          aria-haspopup="dialog"
          onClick={() => onBook('program')}
        >
          Узнать условия программы
        </button>

        <figure className="method-system__diary">
          <figcaption>
            <strong>Пример дневника питания</strong>
            <span>Вымышленные данные</span>
          </figcaption>
          <p>
            <time dateTime="08:30">08:30</time> — омлет с томатами, цельнозерновой хлеб, кофе. Голод
            6/10, насыщение комфортное.
          </p>
          <p>
            <time dateTime="13:15">13:15</time> — запечённая рыба, киноа, салат с оливковым маслом.
          </p>
        </figure>

        <details className="method-system__details">
          <summary>Почему после диет вес возвращается</summary>
          <p>
            При жёсткой диете вес может временно снижаться и снова расти после возвращения к прежним
            привычкам. Работа с привычками и причинами набора веса помогает сохранить результат.
          </p>
        </details>
      </div>
    </section>
  )
}
