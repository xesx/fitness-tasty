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
const beforeMealLabels = [
  'Очень голоден',
  'Голоден',
  'Нейтрально',
  'Немного сыт',
  'Совсем не голоден',
]
const afterMealLabels = [
  'Всё ещё очень голоден',
  'Слегка голоден',
  'Нейтрально',
  'Сыт, в самый раз',
  'Очень плотно',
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
  photo?: File
}

const exampleEntries: DiaryEntry[] = [
  { time: '08:30', exact: true, title: 'Завтрак', body: 'Кофе', detail: 'До еды — Голоден' },
  {
    time: '15:40',
    exact: true,
    title: 'Обед',
    body: 'Шаурма у офиса',
    detail: 'До еды — Очень голоден',
  },
  {
    time: '21:00',
    exact: true,
    title: 'Ужин',
    body: 'Макароны с сыром, печенье',
    detail: 'После еды — Очень плотно',
  },
]

function getDefaultMeal(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Завтрак'
  if (hour < 17) return 'Обед'
  if (hour >= 18 && hour < 22) return 'Ужин'
  return 'Перекус'
}

function getCurrentTime(): string {
  return new Date().toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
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

function DiaryMealRating({
  title,
  name,
  labels,
  value,
  onChange,
}: {
  title: string
  name: string
  labels: string[]
  value: number | null
  onChange: (value: number) => void
}) {
  return (
    <fieldset className="diary-demo__choice-group">
      <legend>{title}</legend>
      <div className="diary-demo__rating-options">
        {labels.map((label, index) => {
          const rating = index + 1
          return (
            <label className="diary-demo__choice" key={rating}>
              <input
                type="radio"
                name={name}
                value={rating}
                aria-label={`${rating} — ${label}`}
                checked={value === rating}
                onChange={() => onChange(rating)}
              />
              <span>{rating}</span>
            </label>
          )
        })}
      </div>
      <p className="diary-demo__rating-description" aria-live="polite">
        {value === null ? 'Не выбрано' : labels[value - 1]}
      </p>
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

function DiaryPhoto({
  file,
  alt,
  onLoad,
  onError,
}: {
  file: File
  alt: string
  onLoad?: () => void
  onError?: () => void
}) {
  const imageRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const url = URL.createObjectURL(file)
    if (imageRef.current) imageRef.current.src = url
    return () => URL.revokeObjectURL(url)
  }, [file])

  return (
    <img className="diary-demo__photo" ref={imageRef} alt={alt} onLoad={onLoad} onError={onError} />
  )
}

export function DiaryDemo({ onBook }: { onBook: () => void }) {
  const formRef = useRef<HTMLFormElement>(null)
  const photoInputRef = useRef<HTMLInputElement>(null)
  const photoButtonRef = useRef<HTMLButtonElement>(null)
  const [entries, setEntries] = useState(exampleEntries)
  const [formOpen, setFormOpen] = useState(false)
  const [kind, setKind] = useState<EntryKind>('meal')
  const [day, setDay] = useState<'today' | 'yesterday'>('today')
  const [nowTime, setNowTime] = useState<string | null>(null)
  const [meal, setMeal] = useState(getDefaultMeal)
  const [ratings, setRatings] = useState(emptyRatings)
  const [status, setStatus] = useState('')
  const [photo, setPhoto] = useState<File>()
  const [photoReady, setPhotoReady] = useState(false)
  const [photoError, setPhotoError] = useState('')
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
    if (kind === 'meal' && photo && !photoReady) return

    const form = event.currentTarget
    const data = new FormData(form)
    const selectedTime = data.get('time') ?? defaultTime
    const option = timeOptions.find(({ value }) => value === selectedTime) ?? timeOptions[0]
    const exact = option.value === 'now'
    let time: string = option.label
    if (exact) {
      time = nowTime ?? getCurrentTime()
    } else if (day === 'yesterday') {
      time = `Вчера · ${option.label.toLowerCase()}`
    }
    const entryTime = { time, exact }
    const note = String(data.get('diaryNote') ?? '').trim()
    const textField = kind === 'thought' ? 'diaryObservation' : 'search'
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
          ratings.beforeMeal !== null && `До еды — ${beforeMealLabels[ratings.beforeMeal - 1]}`,
          ratings.afterMeal !== null && `После еды — ${afterMealLabels[ratings.afterMeal - 1]}`,
        ]
          .filter(Boolean)
          .join(' → ')
        entry = {
          ...entryTime,
          title: meal,
          body: text,
          detail: [ratingSummary, ...data.getAll('context')].filter(Boolean).join(' · '),
          note,
          photo,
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
          ...entryTime,
          title: `Уровень голода · ${ratings.hunger}/10`,
          body: String(data.get('hungerKind') ?? ''),
          note,
        }
        break
      case 'thought': {
        const mood = data.get('mood')
        entry = { ...entryTime, title: mood ? `Мысли · ${mood}` : 'Мысли', body: text }
        break
      }
    }

    setEntries((current) => [...current, entry])
    form.reset()
    setDay('today')
    setNowTime(getCurrentTime())
    setMeal(getDefaultMeal())
    setRatings(emptyRatings)
    setPhoto(undefined)
    setPhotoError('')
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
          className="button diary-demo__toggle"
          type="button"
          aria-expanded={formOpen}
          aria-controls="diary-demo-entry"
          onClick={() => {
            setFormOpen(!formOpen)
            setKind('meal')
            setDay('today')
            setNowTime(formOpen ? null : getCurrentTime())
            setMeal(getDefaultMeal())
            setRatings(emptyRatings)
            setPhoto(undefined)
            setPhotoError('')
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
                      onChange={(event) => {
                        const nextDay =
                          event.currentTarget.value === 'yesterday' ? 'yesterday' : 'today'
                        setDay(nextDay)
                        setNowTime(nextDay === 'today' ? getCurrentTime() : null)
                      }}
                    >
                      <option value="today">Сегодня</option>
                      <option value="yesterday">Вчера</option>
                    </select>
                  </label>
                  <label className="diary-demo__field">
                    Время
                    <select
                      key={day}
                      name="time"
                      defaultValue={defaultTime}
                      onChange={(event) =>
                        setNowTime(event.currentTarget.value === 'now' ? getCurrentTime() : null)
                      }
                    >
                      {timeOptions.map(({ value, label }) => (
                        <option key={value} value={value}>
                          {value === 'now' && nowTime ? `${label} · ${nowTime}` : label}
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
                  <div className="diary-demo__photo-field">
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(event) => {
                        const file = event.currentTarget.files?.[0]
                        event.currentTarget.value = ''
                        if (!file) return

                        setPhotoReady(false)
                        setPhotoError('')
                        setPhoto(file)
                      }}
                    />
                    <div className="diary-demo__photo-actions">
                      <button
                        ref={photoButtonRef}
                        className="button button--secondary"
                        type="button"
                        onClick={() => photoInputRef.current?.click()}
                      >
                        {photo ? 'Заменить фото' : 'Добавить фото'}
                      </button>
                      {photo && (
                        <button
                          className="text-link"
                          type="button"
                          onClick={() => {
                            setPhoto(undefined)
                            photoButtonRef.current?.focus()
                          }}
                        >
                          Убрать фото
                        </button>
                      )}
                    </div>
                    {photo && (
                      <DiaryPhoto
                        file={photo}
                        alt="Предпросмотр фото еды"
                        onLoad={() => setPhotoReady(true)}
                        onError={() => {
                          setPhoto(undefined)
                          setPhotoError('Не удалось открыть фото. Выберите другое изображение.')
                        }}
                      />
                    )}
                    {photoError && <p role="alert">{photoError}</p>}
                  </div>
                  <DiaryMealRating
                    title="Голод перед едой"
                    name="beforeMeal"
                    labels={beforeMealLabels}
                    value={ratings.beforeMeal}
                    onChange={(value) =>
                      setRatings((current) => ({ ...current, beforeMeal: value }))
                    }
                  />
                  <DiaryMealRating
                    title="Сытость после еды"
                    name="afterMeal"
                    labels={afterMealLabels}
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
                  <button
                    className="button button--primary"
                    type="submit"
                    disabled={kind === 'meal' && !!photo && !photoReady}
                  >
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
              {entries.map(({ time, exact, title, body, detail, note, photo }, index) => (
                <li key={index}>
                  <div className="diary-demo__entry-heading">
                    <strong>{title}</strong>
                    {exact ? <time dateTime={time}>{time}</time> : <span>{time}</span>}
                  </div>
                  {body && <p>{body}</p>}
                  {detail && <p className="diary-demo__hint">{detail}</p>}
                  {note && <p className="diary-demo__hint">{note}</p>}
                  {photo && <DiaryPhoto file={photo} alt={`Фото еды · ${title}`} />}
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
