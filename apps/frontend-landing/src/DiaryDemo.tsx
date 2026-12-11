import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { DiaryFoodField } from './DiaryFoodField'
import './DiaryDemo.css'

const entryKinds = [
  { value: 'meal', label: 'Приём пищи' },
  { value: 'hunger', label: 'Уровень голода' },
  { value: 'thought', label: 'Мысли и эмоции' },
] as const

const todayTimes = [
  { value: 'now', label: 'Только что' },
  { value: 'under-hour', label: 'Меньше часа назад' },
  { value: 'one-two-hours', label: '1–2 часа назад' },
  { value: 'three-four-hours', label: '3–4 часа назад' },
  { value: 'morning', label: 'Утром' },
  { value: 'afternoon', label: 'Днём' },
  { value: 'evening', label: 'Вечером' },
  { value: 'night', label: 'Ночью' },
] as const

const yesterdayTimes = [
  { value: 'morning', label: 'Утро' },
  { value: 'afternoon', label: 'День' },
  { value: 'evening', label: 'Вечер' },
  { value: 'night', label: 'Ночь' },
] as const

const mealTypes = ['Завтрак', 'Обед', 'Ужин', 'Перекус']
const mealContexts = [
  'Спокойно',
  'В спешке',
  'На ходу',
  'Перед экраном (телефон, ТВ)',
  'За разговором',
]
const hungerKinds = [
  'Физический голод',
  'Тяга к сладкому',
  'Усталость или скука',
  'Долгий перерыв без еды',
]
const moods = [
  'Спокойствие',
  'Усталость',
  'Тревога или стресс',
  'Чувство вины',
  'Поддержка и гордость',
]
const emptyRatings: Record<'beforeMeal' | 'afterMeal' | 'hunger', number | null> = {
  beforeMeal: null,
  afterMeal: null,
  hunger: null,
}

type EntryKind = (typeof entryKinds)[number]['value']
type DiaryEntry = {
  time: string
  exact?: boolean
  title: string
  body: string
  detail?: string
  note?: string
}

const exampleEntries: DiaryEntry[] = [
  { time: '08:30', exact: true, title: 'Завтрак', body: 'Кофе', detail: 'Голод 3/10' },
  { time: '15:40', exact: true, title: 'Обед', body: 'Шаурма у офиса', detail: 'Голод 9/10' },
  {
    time: '21:00',
    exact: true,
    title: 'Ужин',
    body: 'Макароны с сыром, печенье',
    detail: 'Насыщение: «переела»',
  },
]

function getDefaultMeal(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Завтрак'
  if (hour < 17) return 'Обед'
  if (hour >= 18 && hour < 22) return 'Ужин'
  return 'Перекус'
}

function DiaryChoices({
  title,
  name,
  options,
  multiple = false,
  value,
  onChange,
}: {
  title: string
  name: string
  options: string[]
  multiple?: boolean
  value?: string
  onChange?: (value: string) => void
}) {
  return (
    <fieldset className="diary-demo__choice-group">
      <legend>{title}</legend>
      <div className="diary-demo__chips">
        {options.map((option) => (
          <label className="diary-demo__choice" key={option}>
            <input
              type={multiple ? 'checkbox' : 'radio'}
              name={name}
              value={option}
              checked={value === undefined ? undefined : value === option}
              onChange={onChange && (() => onChange(option))}
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function DiaryRating({
  title,
  name,
  value,
  onChange,
}: {
  title: string
  name: string
  value: number | null
  onChange: (value: number | null) => void
}) {
  return (
    <label className="diary-demo__rating">
      <span className="diary-demo__rating-heading">
        {title}
        <span className="diary-demo__rating-value" aria-hidden="true">
          {value ?? '—'}
        </span>
      </span>
      <input
        type="range"
        name={name}
        min={0}
        max={10}
        value={value ?? 0}
        aria-valuetext={value === null ? 'Не выбрано, шкала от 1 до 10' : String(value)}
        onChange={(event) => onChange(event.currentTarget.valueAsNumber || null)}
      />
    </label>
  )
}

export function DiaryDemo({ onBook }: { onBook: () => void }) {
  const formRef = useRef<HTMLFormElement>(null)
  const [entries, setEntries] = useState(exampleEntries)
  const [formOpen, setFormOpen] = useState(false)
  const [kind, setKind] = useState<EntryKind>('meal')
  const [day, setDay] = useState<'today' | 'yesterday'>('today')
  const [meal, setMeal] = useState(getDefaultMeal)
  const [ratings, setRatings] = useState(emptyRatings)
  const [status, setStatus] = useState('')
  const timeOptions = day === 'today' ? todayTimes : yesterdayTimes
  const defaultTime = day === 'today' ? 'now' : 'evening'

  useEffect(() => {
    const form = formRef.current
    if (!formOpen || !form) return

    const mobile = window.matchMedia('(max-width: 839px), (pointer: coarse)')
    const viewport = window.visualViewport
    const header = document.querySelector('.site-header')
    let field: HTMLInputElement | HTMLTextAreaElement | null = null
    let scrollTimer: number | undefined
    let keyboardOpeningUntil = 0

    function cancelScroll() {
      window.clearTimeout(scrollTimer)
      field = null
    }

    function scheduleScroll(delay: number) {
      window.clearTimeout(scrollTimer)
      scrollTimer = window.setTimeout(() => {
        if (!mobile.matches || !field || document.activeElement !== field) return

        const viewportTop = viewport?.offsetTop ?? 0
        const headerBottom = header?.getBoundingClientRect().bottom ?? 0
        const top = field.getBoundingClientRect().top - Math.max(viewportTop, headerBottom) - 12
        if (Math.abs(top) > 1) window.scrollBy({ top, behavior: 'instant' })
      }, delay)
    }

    function handleFocus(event: FocusEvent) {
      const target = event.target
      const isTextField =
        target instanceof HTMLTextAreaElement ||
        (target instanceof HTMLInputElement && target.type === 'text')
      if (!mobile.matches || !isTextField) return

      field = target
      keyboardOpeningUntil = performance.now() + 900
      // Safari may report the new viewport only after the keyboard has animated in.
      scheduleScroll(350)
    }

    function handleViewportResize() {
      if (field && performance.now() < keyboardOpeningUntil) scheduleScroll(100)
    }

    form.addEventListener('focusin', handleFocus)
    form.addEventListener('focusout', cancelScroll)
    viewport?.addEventListener('resize', handleViewportResize)
    return () => {
      cancelScroll()
      form.removeEventListener('focusin', handleFocus)
      form.removeEventListener('focusout', cancelScroll)
      viewport?.removeEventListener('resize', handleViewportResize)
    }
  }, [formOpen])

  function addEntry(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const selectedTime = data.get('time') ?? defaultTime
    const option = timeOptions.find(({ value }) => value === selectedTime) ?? timeOptions[0]
    const time = day === 'today' ? option.label : `Вчера · ${option.label.toLowerCase()}`
    const note = String(data.get('diaryNote') ?? '').trim()
    const textField = kind === 'thought' ? 'diaryObservation' : 'mealDescription'
    const input = String(data.get(textField) ?? '').trim()
    const text = kind === 'meal' ? input.replace(/,$/, '').trimEnd() : input

    if (kind !== 'hunger' && !text) {
      setStatus(
        kind === 'thought' ? 'Добавьте мысль или наблюдение.' : 'Укажите, что вы съели или выпили.',
      )
      form.querySelector<HTMLTextAreaElement>('textarea:enabled')?.focus()
      return
    }

    let entry: DiaryEntry
    switch (kind) {
      case 'meal': {
        const ratingSummary = [
          ratings.beforeMeal !== null && `Голод ${ratings.beforeMeal}/10`,
          ratings.afterMeal !== null && `Сытость ${ratings.afterMeal}/10`,
        ]
          .filter(Boolean)
          .join(' → ')
        entry = {
          time,
          title: meal,
          body: text,
          detail: [ratingSummary, ...data.getAll('context')].filter(Boolean).join(' · '),
          note,
        }
        break
      }
      case 'hunger':
        if (ratings.hunger === null) {
          setStatus('Укажите уровень голода от 1 до 10.')
          form.querySelector<HTMLInputElement>('input[name="hunger"]')?.focus()
          return
        }
        entry = {
          time,
          title: `Уровень голода · ${ratings.hunger}/10`,
          body: String(data.get('hungerKind') ?? ''),
          note,
        }
        break
      case 'thought': {
        const mood = data.get('mood')
        entry = { time, title: mood ? `Мысли · ${mood}` : 'Мысли', body: text }
        break
      }
    }

    setEntries((current) => [...current, entry])
    form.reset()
    setDay('today')
    setMeal(getDefaultMeal())
    setRatings(emptyRatings)
    setStatus('Запись добавлена в ленту.')
  }

  return (
    <section className="diary-demo" id="diary-demo" aria-labelledby="diary-demo-title">
      <header className="diary-demo__heading">
        <p>Демо · вымышленные данные</p>
        <h3 className="section-heading" id="diary-demo-title">
          Запись в дневник питания
        </h3>
        <p>Попробуйте заполнить дневник, который участники «Системы веса» ведут на первом этапе.</p>
        <button
          className="button button--secondary"
          type="button"
          aria-expanded={formOpen}
          aria-controls="diary-demo-entry"
          onClick={() => {
            setFormOpen(!formOpen)
            setKind('meal')
            setDay('today')
            setMeal(getDefaultMeal())
            setRatings(emptyRatings)
            setStatus('')
          }}
        >
          {formOpen ? 'Свернуть форму' : 'Попробовать дневник'}
        </button>
      </header>

      <div className="diary-demo__workspace" data-open={formOpen}>
        <div id="diary-demo-entry" hidden={!formOpen}>
          {formOpen && (
            <section className="diary-demo__card" aria-labelledby="diary-demo-form-title">
              <h4 id="diary-demo-form-title">Новая запись</h4>
              <form
                ref={formRef}
                className="diary-demo__form"
                autoComplete="off"
                onSubmit={addEntry}
                onInput={() => setStatus('')}
              >
                <fieldset className="diary-demo__kinds" aria-label="Тип записи">
                  {entryKinds.map(({ value, label }) => (
                    <label className="diary-demo__choice" key={value}>
                      <input
                        type="radio"
                        name="kind"
                        value={value}
                        checked={value === kind}
                        onChange={() => setKind(value)}
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </fieldset>

                <div className="diary-demo__time-fields">
                  <label className="diary-demo__field">
                    День
                    <select
                      name="day"
                      value={day}
                      onChange={(event) =>
                        setDay(event.currentTarget.value === 'yesterday' ? 'yesterday' : 'today')
                      }
                    >
                      <option value="today">Сегодня</option>
                      <option value="yesterday">Вчера</option>
                    </select>
                  </label>
                  <label className="diary-demo__field">
                    Время
                    <select key={day} name="time" defaultValue={defaultTime}>
                      {timeOptions.map(({ value, label }) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <fieldset
                  className="diary-demo__fields"
                  disabled={kind !== 'meal'}
                  hidden={kind !== 'meal'}
                >
                  <DiaryChoices
                    title="Вид приёма пищи"
                    name="meal"
                    options={mealTypes}
                    value={meal}
                    onChange={setMeal}
                  />
                  <DiaryFoodField />
                  <DiaryRating
                    title="Голод перед едой"
                    name="beforeMeal"
                    value={ratings.beforeMeal}
                    onChange={(value) =>
                      setRatings((current) => ({ ...current, beforeMeal: value }))
                    }
                  />
                  <DiaryRating
                    title="Сытость после еды"
                    name="afterMeal"
                    value={ratings.afterMeal}
                    onChange={(value) =>
                      setRatings((current) => ({ ...current, afterMeal: value }))
                    }
                  />
                  <DiaryChoices
                    title="Как проходил приём пищи"
                    name="context"
                    options={mealContexts}
                    multiple
                  />
                  <label className="diary-demo__field">
                    Комментарий (необязательно)
                    <input name="diaryNote" autoComplete="off" maxLength={160} />
                  </label>
                </fieldset>

                <fieldset
                  className="diary-demo__fields"
                  disabled={kind !== 'hunger'}
                  hidden={kind !== 'hunger'}
                >
                  <DiaryRating
                    title="Уровень голода сейчас"
                    name="hunger"
                    value={ratings.hunger}
                    onChange={(value) => setRatings((current) => ({ ...current, hunger: value }))}
                  />
                  <DiaryChoices
                    title="На что это больше похоже"
                    name="hungerKind"
                    options={hungerKinds}
                  />
                  <label className="diary-demo__field">
                    Комментарий (необязательно)
                    <input name="diaryNote" autoComplete="off" maxLength={160} />
                  </label>
                </fieldset>

                <fieldset
                  className="diary-demo__fields"
                  disabled={kind !== 'thought'}
                  hidden={kind !== 'thought'}
                >
                  <DiaryChoices title="Состояние и эмоции" name="mood" options={moods} />
                  <label className="diary-demo__field">
                    Мысли и наблюдения
                    <textarea
                      name="diaryObservation"
                      autoComplete="off"
                      rows={4}
                      maxLength={400}
                      required
                    />
                  </label>
                </fieldset>

                <p className="diary-demo__hint">Записи хранятся до обновления страницы.</p>
                <div className="diary-demo__submit">
                  <button className="button button--primary" type="submit">
                    Сохранить запись
                  </button>
                  <p role="status">{status}</p>
                </div>
              </form>
            </section>
          )}
        </div>

        <aside className="diary-demo__sidebar" aria-label="Лента дневника">
          <section className="diary-demo__card" aria-labelledby="diary-demo-feed-title">
            <div className="diary-demo__feed-heading">
              <h4 id="diary-demo-feed-title">Записи дневника</h4>
              <span aria-label={`Всего записей — ${entries.length}`}>{entries.length}</span>
            </div>
            <ul className="diary-demo__entries" aria-labelledby="diary-demo-feed-title" role="list">
              {entries.map(({ time, exact, title, body, detail, note }, index) => (
                <li key={index}>
                  <div className="diary-demo__entry-heading">
                    <strong>{title}</strong>
                    {exact ? <time dateTime={time}>{time}</time> : <span>{time}</span>}
                  </div>
                  {body && <p>{body}</p>}
                  {detail && <p className="diary-demo__hint">{detail}</p>}
                  {note && <p className="diary-demo__hint">{note}</p>}
                </li>
              ))}
            </ul>
          </section>
          <section
            className="diary-demo__card diary-demo__tip"
            aria-labelledby="diary-demo-tip-title"
          >
            <h4 id="diary-demo-tip-title">Пример разбора на встрече</h4>
            <p>
              Что помешало поесть до 15:40? Обсудим, какой вариант первого приёма пищи впишется в
              ваш рабочий день, и выберем одно изменение на неделю.
            </p>
            {formOpen && (
              <button
                className="button button--secondary"
                type="button"
                aria-haspopup="dialog"
                onClick={onBook}
              >
                Записаться на консультацию
              </button>
            )}
          </section>
        </aside>
      </div>
    </section>
  )
}
