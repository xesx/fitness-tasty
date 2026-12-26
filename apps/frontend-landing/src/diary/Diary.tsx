import './Diary.css'

import { type ReactNode, type SubmitEvent, useEffect, useId, useRef, useState } from 'react'

import { DiaryFoodField } from './DiaryFoodField'
import { type DiaryEntries, type DiaryEntry, useDiaryEntries } from './useDiaryEntries'

const entryKinds = [
  { value: 'meal', label: 'Приём пищи' },
  { value: 'hunger', label: 'Уровень голода' },
  { value: 'thought', label: 'Мысли и эмоции' },
] as const

const relativeTimes = [
  { value: 'now', label: 'Только что', minutesAgo: 0 },
  { value: 'under-hour', label: 'Меньше часа назад', minutesAgo: 30 },
  { value: 'hour-ago', label: 'Час назад', minutesAgo: 60 },
  { value: 'one-two-hours', label: '1–2 часа назад', minutesAgo: 90 },
  { value: 'three-four-hours', label: '3–4 часа назад', minutesAgo: 210 },
] as const

const eveningTime = {
  value: 'evening',
  label: 'Вечером',
  yesterdayLabel: 'Вечер',
  time: '18:00',
} as const

const dayTimes = [
  { value: 'morning', label: 'Утром', yesterdayLabel: 'Утро', time: '09:00' },
  { value: 'afternoon', label: 'Днём', yesterdayLabel: 'День', time: '13:00' },
  eveningTime,
  { value: 'night', label: 'Ночью', yesterdayLabel: 'Ночь', time: '03:00' },
] as const

const mealTypes = ['Завтрак', 'Обед', 'Ужин', 'Перекус']
const mealContexts = [
  'Спокойно',
  'В спешке',
  'На ходу',
  'Перед экраном (телефон, ТВ)',
  'За разговором',
]
const hungerKinds = ['Тяга к сладкому', 'Усталость', 'Скука', 'Долгий перерыв без еды']
const moods = [
  'Спокойствие',
  'Усталость',
  'Тревога или стресс',
  'Чувство вины',
  'Поддержка и гордость',
]
const hungerLabels = ['Слегка голоден', 'Умеренно голоден', 'Очень голоден', 'Умираю от голода']
const fullnessLabels = ['Слегка сыт', 'Умеренно сыт', 'Сыт с верхом', 'Объелся']
const emptyRatings: Record<'beforeMeal' | 'afterMeal' | 'hunger', number | null> = {
  beforeMeal: null,
  afterMeal: null,
  hunger: null,
}
const cardHeadings = { h1: 'h2', h2: 'h3', h3: 'h4' } as const

type EntryKind = (typeof entryKinds)[number]['value']
type TimePreset = (typeof relativeTimes)[number]['value'] | (typeof dayTimes)[number]['value']

function getDefaultMeal(): string {
  const hour = new Date().getHours()

  if (hour < 12) {
    return 'Завтрак'
  }

  if (hour < 17) {
    return 'Обед'
  }

  if (hour >= 18 && hour < 22) {
    return 'Ужин'
  }

  return 'Перекус'
}

function formatTime(date = new Date()): string {
  return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
}

type ChoicesProps = {
  title: string
  name: string
  options: string[]
  multiple?: boolean
  value?: string
  onChange?: (value: string) => void
}

function DiaryChoices({ title, name, options, multiple = false, value, onChange }: ChoicesProps) {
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

type DiaryRatingProps = {
  title: string
  name: string
  labels: string[]
  value: number | null
  onChange: (value: number) => void
}

function DiaryRating({ title, name, labels, value, onChange }: DiaryRatingProps) {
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

type DiaryPhotoProps = { file: File; alt: string; onLoad?: () => void; onError?: () => void }

function DiaryPhoto({ file, alt, onLoad, onError }: DiaryPhotoProps) {
  const imageRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const url = URL.createObjectURL(file)

    if (imageRef.current) {
      imageRef.current.src = url
    }

    return () => URL.revokeObjectURL(url)
  }, [file])

  return (
    <img className="diary-demo__photo" ref={imageRef} alt={alt} onLoad={onLoad} onError={onError} />
  )
}

type DiaryProps = {
  id?: string
  title?: string
  headingAs?: 'h1' | 'h2' | 'h3'
  description?: ReactNode
  actions?: ReactNode
  sidebar?: ReactNode
  showForm?: boolean
  journal?: DiaryEntries
}

export function Diary({
  id,
  title = 'Запись в дневник питания',
  headingAs: Heading = 'h2',
  description,
  actions,
  sidebar,
  showForm = true,
  journal,
}: DiaryProps) {
  const instanceId = useId()
  const titleId = `${instanceId}-title`
  const formTitleId = `${instanceId}-form-title`
  const feedTitleId = `${instanceId}-feed-title`
  const CardHeading = cardHeadings[Heading]
  const ownJournal = useDiaryEntries()
  const { entries, addEntry } = journal ?? ownJournal
  const formRef = useRef<HTMLFormElement>(null)
  const photoInputRef = useRef<HTMLInputElement>(null)
  const photoButtonRef = useRef<HTMLButtonElement>(null)
  const [kind, setKind] = useState<EntryKind>('meal')
  const [day, setDay] = useState<'today' | 'yesterday'>('today')
  const [timePreset, setTimePreset] = useState<TimePreset>('now')
  const [exactTime, setExactTime] = useState(formatTime)
  const [meal, setMeal] = useState(getDefaultMeal)
  const [ratings, setRatings] = useState(emptyRatings)
  const [status, setStatus] = useState('')
  const [photo, setPhoto] = useState<File>()
  const [photoReady, setPhotoReady] = useState(false)
  const [photoError, setPhotoError] = useState('')
  const timeOptions = [
    ...(day === 'today' || relativeTimes.some(({ value }) => value === timePreset)
      ? relativeTimes
      : []),
    ...dayTimes,
  ]

  useEffect(() => {
    const form = formRef.current

    if (!form) {
      return
    }

    const mobile = window.matchMedia('(max-width: 839px), (pointer: coarse)')
    const viewport = window.visualViewport
    const dialog = form.closest('dialog')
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
        if (!mobile.matches || !field || document.activeElement !== field) {
          return
        }

        const viewportTop = viewport?.offsetTop ?? 0
        const scrollOffset =
          Number.parseFloat(getComputedStyle(field).getPropertyValue('--diary-scroll-offset')) || 0
        const scrollTop = dialog?.getBoundingClientRect().top ?? scrollOffset
        const top = field.getBoundingClientRect().top - Math.max(viewportTop, scrollTop) - 12

        if (Math.abs(top) > 1) {
          ;(dialog ?? window).scrollBy({ top, behavior: 'instant' })
        }
      }, delay)
    }

    function handleFocus(event: FocusEvent) {
      const target = event.target
      const isTextField =
        target instanceof HTMLTextAreaElement ||
        (target instanceof HTMLInputElement && target.type === 'text')

      if (!mobile.matches || !isTextField) {
        return
      }

      field = target
      keyboardOpeningUntil = performance.now() + 900
      // Safari may report the new viewport only after the keyboard has animated in.
      scheduleScroll(350)
    }

    function handleViewportResize() {
      if (field && performance.now() < keyboardOpeningUntil) {
        scheduleScroll(100)
      }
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
  }, [showForm])

  function changeDay(nextDay: 'today' | 'yesterday') {
    setDay(nextDay)
    setTimePreset(nextDay === 'today' ? 'now' : eveningTime.value)
    setExactTime(nextDay === 'today' ? formatTime() : eveningTime.time)
  }

  function changeTimePreset(value: string) {
    const option = timeOptions.find((option) => option.value === value)

    if (!option) {
      return
    }

    setTimePreset(option.value)

    if ('minutesAgo' in option) {
      const now = new Date()
      const time = new Date(now.getTime() - option.minutesAgo * 60_000)
      setDay(time.toDateString() === now.toDateString() ? 'today' : 'yesterday')
      setExactTime(formatTime(time))
    } else {
      setExactTime(option.time)
    }
  }

  function submitEntry(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    if (kind === 'meal' && photo && !photoReady) {
      return
    }

    const form = event.currentTarget
    const data = new FormData(form)
    const entryTime = { time: exactTime, exact: true, day }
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
          ratings.beforeMeal !== null && `До еды — ${hungerLabels[ratings.beforeMeal - 1]}`,
          ratings.afterMeal !== null && `После еды — ${fullnessLabels[ratings.afterMeal - 1]}`,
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
          setStatus(`Выберите уровень голода от 1 до ${hungerLabels.length}.`)
          form.querySelector<HTMLInputElement>('input[name="hunger"]')?.focus()
          return
        }

        entry = {
          ...entryTime,
          title: `Уровень голода · ${ratings.hunger}/${hungerLabels.length}`,
          body: String(data.get('hungerKind') ?? ''),
          detail: hungerLabels[ratings.hunger - 1],
          note,
        }
        break

      case 'thought': {
        const mood = data.get('mood')
        entry = { ...entryTime, title: mood ? `Мысли · ${mood}` : 'Мысли', body: text }
        break
      }
    }

    addEntry(entry)
    form.reset()
    changeDay('today')
    setMeal(getDefaultMeal())
    setRatings(emptyRatings)
    setPhoto(undefined)
    setPhotoError('')
    setStatus('Запись добавлена в ленту.')
  }

  return (
    <section className="diary-demo" id={id} aria-labelledby={titleId}>
      <header className="diary-demo__heading">
        <p>Демо · вымышленные данные</p>
        <Heading className="diary-demo__title" id={titleId}>
          {title}
        </Heading>
        {description && <p className="diary-demo__description">{description}</p>}
        {actions}
      </header>

      <div
        className="diary-demo__workspace ym-hide-content ym-disable-clickmap"
        data-show-form={showForm}
      >
        <div hidden={!showForm}>
          {showForm && (
            <section className="diary-demo__card" aria-labelledby={formTitleId}>
              <CardHeading className="diary-demo__card-title" id={formTitleId}>
                Новая запись
              </CardHeading>
              <form
                ref={formRef}
                className="diary-demo__form ym-disable-submit"
                autoComplete="off"
                onSubmit={submitEntry}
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
                  <label className="diary-demo__field diary-demo__select-field">
                    День
                    <select
                      name="day"
                      value={day}
                      onChange={(event) =>
                        changeDay(event.currentTarget.value === 'yesterday' ? 'yesterday' : 'today')
                      }
                    >
                      <option value="today">Сегодня</option>
                      <option value="yesterday">Вчера</option>
                    </select>
                  </label>
                  <fieldset className="diary-demo__time-group">
                    <legend>Время</legend>
                    <div className="diary-demo__time-inputs">
                      <div className="diary-demo__field diary-demo__select-field">
                        <select
                          name="time"
                          aria-label="Относительное время"
                          value={timePreset}
                          onChange={(event) => changeTimePreset(event.currentTarget.value)}
                        >
                          {timeOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {day === 'yesterday' && 'yesterdayLabel' in option
                                ? option.yesterdayLabel
                                : option.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="diary-demo__field diary-demo__exact-time">
                        <input
                          type="time"
                          name="exactTime"
                          aria-label="Точное время"
                          required
                          value={exactTime}
                          onChange={(event) => setExactTime(event.currentTarget.value)}
                        />
                      </div>
                    </div>
                  </fieldset>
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

                        if (!file) {
                          return
                        }

                        setPhotoReady(false)
                        setPhotoError('')
                        setPhoto(file)
                      }}
                    />
                    <div className="diary-demo__photo-actions">
                      <button
                        ref={photoButtonRef}
                        className="diary-demo__button diary-demo__button--secondary"
                        type="button"
                        onClick={() => photoInputRef.current?.click()}
                      >
                        {photo ? 'Заменить фото' : 'Добавить фото'}
                      </button>
                      {photo && (
                        <button
                          className="diary-demo__text-button"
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
                  <DiaryRating
                    title="Голод перед едой"
                    name="beforeMeal"
                    labels={hungerLabels}
                    value={ratings.beforeMeal}
                    onChange={(value) =>
                      setRatings((current) => ({ ...current, beforeMeal: value }))
                    }
                  />
                  <DiaryRating
                    title="Сытость после еды"
                    name="afterMeal"
                    labels={fullnessLabels}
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
                    labels={hungerLabels}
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
                    className="diary-demo__button diary-demo__button--primary"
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
          <section className="diary-demo__card" aria-labelledby={feedTitleId}>
            <div className="diary-demo__feed-heading">
              <CardHeading className="diary-demo__card-title" id={feedTitleId}>
                Записи дневника
              </CardHeading>
              <span aria-label={`Всего записей — ${entries.length}`}>{entries.length}</span>
            </div>
            <ul className="diary-demo__entries" aria-labelledby={feedTitleId} role="list">
              {entries.map(({ time, exact, day, title, body, detail, note, photo }, index) => (
                <li key={index}>
                  <div className="diary-demo__entry-heading">
                    <strong>{title}</strong>
                    {exact ? (
                      <time dateTime={time}>
                        {day === 'yesterday' && 'Вчера · '}
                        {time}
                      </time>
                    ) : (
                      <span>{time}</span>
                    )}
                  </div>
                  {body && <p>{body}</p>}
                  {detail && <p className="diary-demo__hint">{detail}</p>}
                  {note && <p className="diary-demo__hint">{note}</p>}
                  {photo && <DiaryPhoto file={photo} alt={`Фото еды · ${title}`} />}
                </li>
              ))}
            </ul>
          </section>
          {sidebar}
        </aside>
      </div>
    </section>
  )
}
