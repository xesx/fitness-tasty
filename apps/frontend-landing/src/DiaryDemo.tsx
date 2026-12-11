import { useState, type SubmitEvent } from 'react'

const exampleEntries = [
  { id: 1, time: '08:30', meal: 'Кофе', note: 'Голод 3/10.' },
  { id: 2, time: '15:40', meal: 'Шаурма у офиса', note: 'Голод 9/10.' },
  { id: 3, time: '21:00', meal: 'Макароны с сыром, печенье', note: 'Насыщение: «переела».' },
]

export function DiaryDemo() {
  const [entries, setEntries] = useState(exampleEntries)
  const [formOpen, setFormOpen] = useState(false)
  const [status, setStatus] = useState('')

  function addEntry(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const time = String(data.get('time') ?? '')
    const meal = String(data.get('meal') ?? '').trim()
    const note = String(data.get('note') ?? '').trim()

    setEntries((current) =>
      [...current, { id: current.length + 1, time, meal, note }].sort((a, b) =>
        a.time.localeCompare(b.time),
      ),
    )
    form.reset()
    setStatus(`Запись на ${time} добавлена.`)
  }

  return (
    <figure className="method-system__diary">
      <figcaption>
        <strong>Пример: такой дневник вы ведёте на первом этапе</strong>
        <span>Вымышленные данные</span>
      </figcaption>
      <ul className="method-system__diary-entries" aria-label="Записи за один день" role="list">
        {entries.map(({ id, time, meal, note }) => (
          <li key={id}>
            <time dateTime={time}>{time}</time>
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
        onClick={() => setFormOpen(!formOpen)}
      >
        {formOpen ? 'Свернуть форму' : 'Попробовать дневник'}
      </button>
      <div id="diary-demo-entry" hidden={!formOpen}>
        {formOpen && (
          <form className="method-system__diary-form" onSubmit={addEntry}>
            <label>
              Время
              <input type="time" name="time" required />
            </label>
            <label>
              Что ели или пили
              <input name="meal" maxLength={120} pattern=".*\S.*" required />
            </label>
            <label className="method-system__diary-note">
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
