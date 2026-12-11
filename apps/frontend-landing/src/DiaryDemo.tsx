import { useState, type SubmitEvent } from 'react'

type DiaryEntry = {
  id: number
  timeLabel: string
  clockTime?: string
  sortMinutes: number
  meal: string
  note: string
}

const timeOptions = [
  { value: 'now', label: 'Только что', minutesAgo: 0 },
  { value: 'under-hour', label: 'Меньше часа назад', minutesAgo: 30 },
  { value: 'one-two-hours', label: '1–2 часа назад', minutesAgo: 90 },
  { value: 'three-four-hours', label: '3–4 часа назад', minutesAgo: 210 },
  { value: 'morning', label: 'Утром', hour: 8 },
  { value: 'afternoon', label: 'Днём', hour: 13 },
  { value: 'evening', label: 'Вечером', hour: 19 },
  { value: 'night', label: 'Ночью', hour: 2 },
] as const

const exampleEntries: DiaryEntry[] = [
  { id: 1, time: '08:30', meal: 'Кофе', note: 'Голод 3/10.' },
  { id: 2, time: '15:40', meal: 'Шаурма у офиса', note: 'Голод 9/10.' },
  { id: 3, time: '21:00', meal: 'Макароны с сыром, печенье', note: 'Насыщение: «переела».' },
].map(({ time, ...entry }) => {
  const [hours, minutes] = time.split(':').map(Number)
  return { ...entry, timeLabel: time, clockTime: time, sortMinutes: hours * 60 + minutes }
})

export function DiaryDemo() {
  const [entries, setEntries] = useState(exampleEntries)
  const [formOpen, setFormOpen] = useState(false)
  const [ate, setAte] = useState(true)
  const [status, setStatus] = useState('')

  function addEntry(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const option = timeOptions.find(({ value }) => value === data.get('when')) ?? timeOptions[0]
    const meal = ate ? String(data.get('meal') ?? '').trim() : 'Пропуск приёма пищи'
    const note = String(data.get('note') ?? '').trim()
    const now = new Date()
    const sortMinutes =
      'minutesAgo' in option
        ? now.getHours() * 60 + now.getMinutes() - option.minutesAgo
        : option.hour * 60

    setEntries((current) =>
      [
        ...current,
        { id: current.length + 1, timeLabel: option.label, sortMinutes, meal, note },
      ].sort((a, b) => a.sortMinutes - b.sortMinutes),
    )
    form.reset()
    setAte(true)
    setStatus(ate ? `Запись «${meal}» добавлена.` : 'Пропуск приёма пищи отмечен.')
  }

  return (
    <figure className="method-system__diary">
      <figcaption>
        <strong>Пример: такой дневник вы ведёте на первом этапе</strong>
        <span>Вымышленные данные</span>
      </figcaption>
      <ul className="method-system__diary-entries" aria-label="Записи дневника" role="list">
        {entries.map(({ id, timeLabel, clockTime, meal, note }) => (
          <li key={id}>
            <div className="method-system__diary-time">
              {clockTime ? <time dateTime={clockTime}>{timeLabel}</time> : timeLabel}
            </div>
            <p>
              {meal}
              {note && <span>{note}</span>}
            </p>
          </li>
        ))}
      </ul>
      <p className="method-system__diary-comment">
        <strong>Пример разбора на встрече</strong>
        Что помешало поесть до 15:40? Обсудим, какой вариант первого приёма пищи впишется в ваш
        рабочий день, и выберем одно изменение на неделю.
      </p>
      <button
        className="button button--secondary method-system__diary-toggle"
        type="button"
        aria-expanded={formOpen}
        aria-controls="diary-demo-entry"
        onClick={() => {
          setFormOpen(!formOpen)
          setAte(true)
          setStatus('')
        }}
      >
        {formOpen ? 'Свернуть форму' : 'Попробовать дневник'}
      </button>
      <div id="diary-demo-entry" hidden={!formOpen}>
        {formOpen && (
          <form
            className="method-system__diary-form"
            onSubmit={addEntry}
            onInput={() => setStatus('')}
          >
            <div className="method-system__diary-time-fields">
              <label className="method-system__diary-field">
                Время
                <select name="when" defaultValue={timeOptions[0].value}>
                  {timeOptions.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="method-system__diary-checkbox">
                <input
                  type="checkbox"
                  checked={ate}
                  onChange={(event) => setAte(event.currentTarget.checked)}
                />
                Поели?
              </label>
            </div>
            <label className="method-system__diary-field" hidden={!ate}>
              Что ели или пили
              <input name="meal" maxLength={120} pattern=".*\S.*" disabled={!ate} required={ate} />
            </label>
            <label className="method-system__diary-field">
              Голод или насыщение (необязательно)
              <input name="note" maxLength={160} />
            </label>
            <p className="method-system__diary-help">Записи хранятся до обновления страницы.</p>
            <div className="method-system__diary-submit">
              <button className="button button--primary" type="submit">
                Добавить запись
              </button>
              <p role="status">{status}</p>
            </div>
          </form>
        )}
      </div>
    </figure>
  )
}
