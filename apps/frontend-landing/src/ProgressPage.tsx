import './ProgressPage.css'

import { type FormEvent, useEffect, useRef, useState } from 'react'

import lib from '@ft/lib/browser'

import { AccountHeader } from './AccountNavigation'
import { AuthDialog } from './AuthDialog'
import { EntryActions } from './EntryActions'
import { localDate } from './localDate'
import { useAuthSession } from './useAuthSession'
import { authError, getToken, invalidateProfile, post } from './userApi'

const metrics = [
  { key: 'weight', label: 'Вес', unit: 'кг' },
  { key: 'waist', label: 'Талия', unit: 'см' },
  { key: 'hips', label: 'Бёдра', unit: 'см' },
  { key: 'chest', label: 'Грудь', unit: 'см' },
] as const

const periods = [
  { key: 'month', label: 'Месяц' },
  { key: 'year', label: 'Год' },
  { key: 'all', label: 'Всё время' },
] as const

type Period = (typeof periods)[number]['key']
type Metric = (typeof metrics)[number]
type Day = { date: string } & Partial<Record<Metric['key'], number>>
type MeasurementPage = {
  measurements: Day[]
  nextCursor: string | null
  minMeasurementDate: string | null
}
type Point = { date: string; value: number }
type Editor = { mode: 'create'; day?: never } | { mode: 'update' | 'delete'; day: Day }
type ProgressProps = { token: string; signOut: () => void }

const numberFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 3 })

function formatDate(date: string) {
  return lib.date.formatDate({ date: new Date(date), format: 'DD.MM.YYYY' })
}

function periodStart({ period, today }: { period: Period; today: string }) {
  if (period === 'all') {
    return ''
  }

  const start = new Date(today)

  const months = { month: 1, year: 12 }
  const day = start.getUTCDate()
  // Отсчёт со следующего дня после границы периода с учётом длины месяца.
  start.setUTCMonth(start.getUTCMonth() - months[period] + 1, 0)
  start.setUTCDate(Math.min(day, start.getUTCDate()) + 1)

  return lib.date.formatDate({ date: start, format: 'YYYY-MM-DD' })
}

function Chart({ points, metric, period }: { points: Point[]; metric: Metric; period: Period }) {
  if (!points.length) {
    return (
      <p className="progress-empty">
        {period === 'all'
          ? 'Пока нет измерений. Нажмите «Добавить», чтобы записать первый замер.'
          : 'За выбранный период нет измерений. Выберите другой период или добавьте замер.'}
      </p>
    )
  }

  const first = points[0]
  const last = points[points.length - 1]

  if (points.length === 1) {
    return (
      <p className="progress-empty">
        {formatDate(first.date)} — {numberFormat.format(first.value)} {metric.unit}. Добавьте
        измерение за другую дату, чтобы увидеть график.
      </p>
    )
  }

  const start = Date.parse(first.date)
  const duration = Date.parse(last.date) - start
  const values = points.map((point) => point.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const padding = Math.max((max - min) / 8, 0.1)
  const low = Math.max(0, min - padding)
  const high = max + padding
  const change = last.value - first.value

  const coordinates = points.map(({ date, value }) => ({
    x: ((Date.parse(date) - start) / duration) * 100,
    y: ((high - value) / (high - low)) * 100,
    date,
    value,
  }))

  return (
    <figure className="progress-chart">
      <figcaption>
        {metric.label} за период с {formatDate(first.date)} по {formatDate(last.date)}
        <strong>
          {change > 0 ? '+' : ''}
          {numberFormat.format(change)} {metric.unit}
        </strong>
      </figcaption>
      <div className="progress-plot">
        {[0, 25, 50, 75, 100].map((tick) => (
          <div key={tick} className="progress-gridline" style={{ top: `${tick}%` }}>
            <span>{numberFormat.format(high - ((high - low) * tick) / 100)}</span>
          </div>
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polyline
            points={coordinates.map(({ x, y }) => `${x},${y}`).join(' ')}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {coordinates.map(({ x, y, date, value }) => (
          <span
            key={date}
            className="progress-point"
            style={{ left: `${x}%`, top: `${y}%` }}
            title={`${formatDate(date)} · ${numberFormat.format(value)} ${metric.unit}`}
          />
        ))}
        <div className="progress-axis">
          <span>{formatDate(first.date)}</span>
          <span>{formatDate(last.date)}</span>
        </div>
      </div>
    </figure>
  )
}

function MeasurementFields({ day, minDate }: { day?: Day; minDate: string | null }) {
  // При исправлении старых значений исходную дату можно оставить.
  const earliest = minDate && day && day.date < minDate ? day.date : minDate

  return (
    <>
      <label>
        Дата
        <input
          type="date"
          name="date"
          required
          min={earliest ?? '0001-01-01'}
          max={localDate()}
          defaultValue={day?.date ?? localDate()}
        />
      </label>
      {metrics.map(({ key, label, unit }) => (
        <label key={key}>
          {label}, {unit}
          <input
            type="number"
            name={key}
            defaultValue={day?.[key] ?? ''}
            step="any"
            min="0.001"
            inputMode="decimal"
            placeholder="—"
          />
        </label>
      ))}
    </>
  )
}

function mergeDays({ current, incoming }: { current: Day[]; incoming: Day[] }) {
  const history = new Map(current.map((day) => [day.date, day]))

  for (const day of incoming) {
    history.set(day.date, { ...history.get(day.date), ...day })
  }

  const dates = Array.from(history.keys()).sort().reverse()
  return dates.map((date) => history.get(date)!)
}

function latestWeight(days: Day[]) {
  return days.find((day) => day.weight !== undefined)?.weight
}

function Progress({ token, signOut }: ProgressProps) {
  const [days, setDays] = useState<Day[]>([])
  const [period, setPeriod] = useState<Period>('all')
  const [metric, setMetric] = useState<Metric>(metrics[0])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState<{ cursor: string | null }>({ cursor: null })
  const [minDate, setMinDate] = useState<string | null>(null)
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [loadError, setLoadError] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const [editor, setEditor] = useState<Editor | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function load() {
      try {
        const response = await post({ path: '/user/progress/list', body: page, token, signal })
        const { measurements, nextCursor, minMeasurementDate }: MeasurementPage =
          await response.json()

        if (signal.aborted) {
          return
        }

        if (page.cursor) {
          setDays((current) => mergeDays({ current, incoming: measurements }))
        } else {
          setDays(measurements)
          setMetric(
            metrics.find(({ key }) => measurements.some((day) => day[key] !== undefined)) ??
              metrics[0],
          )
        }

        setMinDate(minMeasurementDate)
        setNextCursor(nextCursor)
        setLoading(false)
      } catch (error) {
        if (signal.aborted) {
          return
        }

        if (error instanceof Response && error.status === 401) {
          signOut()
          return
        }

        setLoadError(authError(error))
        setLoading(false)
      }
    }

    queueMicrotask(() => {
      if (!signal.aborted) {
        void load()
      }
    })
    return () => controller.abort()
  }, [token, signOut, page])

  useEffect(() => {
    if (editor) {
      dialog.current?.showModal()
    } else {
      dialog.current?.close()
    }
  }, [editor])

  function openEditor(next: Editor) {
    setMessage('')
    setError('')
    setEditor(next)
  }

  function closeEditor() {
    setEditor(null)
    setError('')
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!editor || saving || getToken() !== token) {
      return
    }

    const data = new FormData(event.currentTarget)
    const removing = editor.mode === 'delete'
    const body: Day = { date: String(data.get('date')) }

    for (const { key } of metrics) {
      const raw = data.get(key)

      if (raw) {
        body[key] = Number(raw)
      }
    }

    const selected = metrics.find(({ key }) => body[key] !== undefined)

    if (!removing && !selected) {
      setError('Укажите хотя бы один показатель.')
      return
    }

    if (
      editor.mode === 'update' &&
      body.date !== editor.day.date &&
      days.some((day) => day.date === body.date)
    ) {
      setError('За эту дату уже есть измерения. Выберите другую дату.')
      return
    }

    setSaving(true)
    setError('')

    try {
      const path = `/user/progress/${editor.mode}`
      const payload = removing
        ? editor.day
        : editor.mode === 'update'
          ? { original: editor.day, measurement: body }
          : body
      const response = await post({ path, body: payload, token })
      const saved: Day = await response.json()

      if (getToken() !== token) {
        return
      }

      closeEditor()

      const current = days.filter((day) => day.date !== editor.day?.date)
      const updated = removing ? current : mergeDays({ current, incoming: [saved] })

      if (latestWeight(updated) !== latestWeight(days)) {
        invalidateProfile()
      }

      setDays(updated)

      if (selected && saved[metric.key] === undefined) {
        setMetric(selected)
      } else if (!updated.some((day) => day[metric.key] !== undefined)) {
        setMetric(
          metrics.find(({ key }) => updated.some((day) => day[key] !== undefined)) ?? metrics[0],
        )
      }

      const result = removing ? 'удалены' : 'сохранены'
      setMessage(`Измерения за ${formatDate(saved.date)} ${result}`)
    } catch (error) {
      if (error instanceof Response && error.status === 401) {
        signOut()
        return
      }

      if (error instanceof Response && (error.status === 409 || error.status === 404)) {
        setError('История изменилась. Обновите страницу и повторите попытку.')
        return
      }

      if (error instanceof Response && error.status === 403) {
        const details = await error.json().catch(() => null)

        if (details?.code === 'MEASUREMENT_DATE_LIMIT') {
          setMinDate(details.minMeasurementDate)
          setError(details.message)
          return
        }
      }

      setError(authError(error))
    } finally {
      setSaving(false)
    }
  }

  if (!page.cursor && (loading || loadError)) {
    return loadError ? (
      <div role="alert">
        <h1>Прогресс</h1>
        <p>{loadError}</p>
        <button className="button button--primary" onClick={() => location.reload()}>
          Повторить
        </button>
      </div>
    ) : (
      <>
        <h1>Прогресс</h1>
        <p role="status">Загружаем измерения…</p>
      </>
    )
  }

  const today = localDate()
  const start = periodStart({ period, today })
  const partial = nextCursor !== null && start < nextCursor
  const points: Point[] = []

  for (const day of days) {
    const value = day[metric.key]

    if (value !== undefined && (period === 'all' || (day.date >= start && day.date <= today))) {
      points.push({ date: day.date, value })
    }
  }

  return (
    <>
      <header className="progress-heading">
        <h1>Прогресс</h1>
        <button
          type="button"
          className="button button--primary"
          aria-haspopup="dialog"
          disabled={loading}
          onClick={() => openEditor({ mode: 'create' })}
        >
          <span aria-hidden="true">＋</span> Добавить
        </button>
      </header>
      {message && <p role="status">{message}</p>}

      <section className="progress-card">
        <div className="progress-chart-heading">
          <h2>Динамика измерений</h2>
          <div className="progress-periods" role="group" aria-label="Период графика">
            {periods.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                aria-pressed={period === key}
                onClick={() => setPeriod(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="progress-metrics">
          {metrics.map((item) => {
            const latest = days.find((day) => day[item.key] !== undefined)
            const value = latest?.[item.key]

            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={metric.key === item.key}
                onClick={() => setMetric(item)}
              >
                {item.label}
                <strong>
                  {value === undefined ? '—' : numberFormat.format(value)} {item.unit}
                </strong>
                <span>
                  {latest
                    ? formatDate(latest.date)
                    : nextCursor
                      ? 'Нет в загруженных данных'
                      : 'Нет данных'}
                </span>
              </button>
            )
          })}
        </div>
        {partial && (
          <p className="progress-hint">
            Загружены измерения с {formatDate(nextCursor)}. Чтобы увидеть более ранние данные,
            нажмите «Показать ещё» в истории.
          </p>
        )}
        {partial && !points.length ? (
          <p className="progress-empty">
            Среди загруженных измерений за этот период нет выбранного показателя.
          </p>
        ) : (
          <Chart points={points.reverse()} metric={metric} period={period} />
        )}
      </section>

      {(days.length > 0 || nextCursor) && (
        <section className="progress-card">
          <h2>История измерений</h2>
          <div className="progress-history">
            <table>
              <thead>
                <tr>
                  <th scope="col">Дата</th>
                  {metrics.map(({ key, label, unit }) => (
                    <th key={key} scope="col">
                      {label}, {unit}
                    </th>
                  ))}
                  <th scope="col">Действия</th>
                </tr>
              </thead>
              <tbody>
                {days.map((day) => (
                  <tr key={day.date}>
                    <th scope="row">{formatDate(day.date)}</th>
                    {metrics.map(({ key, label, unit }) => {
                      const value = day[key]
                      return (
                        <td key={key} data-label={`${label}, ${unit}`}>
                          {value === undefined ? '—' : numberFormat.format(value)}
                        </td>
                      )
                    })}
                    <td className="progress-actions">
                      <EntryActions
                        disabled={saving || loading}
                        editLabel={`Изменить измерения за ${formatDate(day.date)}`}
                        deleteLabel={`Удалить измерения за ${formatDate(day.date)}`}
                        onEdit={() => openEditor({ mode: 'update', day })}
                        onDelete={() => openEditor({ mode: 'delete', day })}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {nextCursor && (
            <div className="progress-more">
              {loadError && <p role="alert">{loadError}</p>}
              <button
                type="button"
                className="button button--secondary"
                disabled={loading || saving}
                onClick={() => {
                  setLoadError('')
                  setLoading(true)
                  setPage({ cursor: nextCursor })
                }}
              >
                {loading ? 'Загружаем…' : loadError ? 'Повторить' : 'Показать ещё'}
              </button>
            </div>
          )}
        </section>
      )}

      <dialog
        className="site-dialog progress-card progress-editor"
        ref={dialog}
        aria-labelledby="progress-action"
        onCancel={(event) => {
          if (saving) {
            event.preventDefault()
          } else {
            closeEditor()
          }
        }}
      >
        {editor && (
          <form onSubmit={save} onChange={() => setError('')}>
            <h2 id="progress-action">
              {editor.mode === 'delete'
                ? `Удалить измерения за ${formatDate(editor.day.date)}?`
                : editor.mode === 'create'
                  ? 'Добавить измерения'
                  : 'Изменить измерения'}
            </h2>
            {editor.mode === 'delete' ? (
              <p>Все замеры за этот день будут удалены. Отменить удаление нельзя.</p>
            ) : (
              <>
                <fieldset disabled={saving}>
                  <MeasurementFields day={editor.day} minDate={minDate} />
                </fieldset>
                {minDate && (
                  <p className="progress-hint">
                    Новые измерения можно добавлять с {formatDate(minDate)} включительно. Для более
                    ранних дат нужна платная подписка.
                  </p>
                )}
                <p className="progress-hint">
                  {editor.mode === 'create'
                    ? 'Можно заполнить одно поле или несколько. За одну дату показываем последнее значение каждого показателя.'
                    : 'Очистите поле, чтобы удалить этот показатель за выбранный день.'}
                </p>
              </>
            )}
            {error && <p role="alert">{error}</p>}
            <div className="progress-editor__actions">
              <button
                type="button"
                className="button button--secondary"
                disabled={saving}
                onClick={closeEditor}
              >
                Отмена
              </button>
              {editor.mode === 'delete' ? (
                <button className="button progress-remove" type="submit" disabled={saving}>
                  {saving ? 'Удаляем…' : 'Удалить'}
                </button>
              ) : (
                <button className="button button--primary" type="submit" disabled={saving}>
                  {saving ? 'Сохраняем…' : 'Сохранить'}
                </button>
              )}
            </div>
          </form>
        )}
      </dialog>
    </>
  )
}

export function ProgressPage() {
  const session = useAuthSession()
  const { token, user, signOut, error } = session
  const [loginOpen, setLoginOpen] = useState(false)

  return (
    <>
      <AccountHeader current="progress" firstName={user?.firstName} />
      <main className="container progress-page">
        {(!token || !user) && <h1>Прогресс</h1>}
        {error && <p role="alert">{error}</p>}
        {token && user ? (
          <Progress key={token} token={token} signOut={signOut} />
        ) : token ? (
          error ? (
            <button className="button button--primary" onClick={() => location.reload()}>
              Повторить
            </button>
          ) : (
            <p role="status">Загружаем профиль…</p>
          )
        ) : (
          <div>
            <p>Войдите, чтобы записывать измерения и смотреть графики.</p>
            <button className="button button--primary" onClick={() => setLoginOpen(true)}>
              Войти
            </button>
            {loginOpen && <AuthDialog session={session} onClose={() => setLoginOpen(false)} />}
          </div>
        )}
      </main>
    </>
  )
}
