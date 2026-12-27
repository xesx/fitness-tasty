import './DiaryPage.css'

import { useEffect, useRef, useState } from 'react'

import { AuthDialog } from './AuthDialog'
import { DiaryForm, EntryContent } from './diary/Diary'
import type { DiaryEntry } from './diary/useDiaryEntries'
import { useAuthSession } from './useAuthSession'
import { post } from './userApi'

function localDate(date = new Date()) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

function dayBoundary({ date, nextDay = false }: { date: string; nextDay?: boolean }) {
  const boundary = new Date(`${date}T00:00`)

  if (nextDay) {
    boundary.setDate(boundary.getDate() + 1)
  }

  return boundary.toISOString()
}

const emptyFilters = { from: '', to: '', type: '' }

async function encodePhoto(file: File) {
  const image = await createImageBitmap(file)

  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')

    if (context) {
      for (const size of [800, 600, 400, 300]) {
        const scale = Math.min(1, size / Math.max(image.width, image.height))
        canvas.width = Math.max(1, Math.round(image.width * scale))
        canvas.height = Math.max(1, Math.round(image.height * scale))
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        const photo = canvas.toDataURL('image/jpeg', 0.76)

        if (photo.length <= 80000) {
          return photo
        }
      }
    }
  } finally {
    image.close()
  }

  throw new Error('Image encoding failed')
}

type PersonalDiaryProps = { token: string; signOut: () => void }
type DiaryCursor = { id: number; datetime: string }
type StoredEntry = DiaryEntry & DiaryCursor
type DiaryPageResult = { entries: StoredEntry[]; nextCursor: DiaryCursor | null }

function isOlder({ entry, boundary }: { entry: DiaryCursor; boundary: DiaryCursor }) {
  return (
    entry.datetime < boundary.datetime ||
    (entry.datetime === boundary.datetime && entry.id < boundary.id)
  )
}

function PersonalDiary({ token, signOut }: PersonalDiaryProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [editor, setEditor] = useState<
    { mode: 'create' } | { mode: 'edit' | 'delete'; entry: StoredEntry }
  >()
  const [deleteError, setDeleteError] = useState('')
  const selected = editor && editor.mode !== 'create' ? editor.entry : undefined
  const [saving, setSaving] = useState(false)
  const [date, setDate] = useState(localDate)
  const [filters, setFilters] = useState(emptyFilters)
  const { from, to, type } = filters
  const filtered = Boolean(from || to || type)
  const invalidRange = Boolean(from && to && from > to)
  const [message, setMessage] = useState('')
  const [revision, setRevision] = useState(0)
  const [cursor, setCursor] = useState<DiaryCursor | null>(null)
  const [nextCursor, setNextCursor] = useState<DiaryCursor | null>(null)
  const [entries, setEntries] = useState<StoredEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const today = localDate()

  function reload() {
    setCursor(null)
    setRevision((value) => value + 1)
  }

  function changeFilters(next: typeof emptyFilters) {
    setCursor(null)
    setMessage('')
    setFilters(next)
  }

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function load() {
      try {
        const body = {
          cursor,
          from: from ? dayBoundary({ date: from }) : undefined,
          until: to ? dayBoundary({ date: to, nextDay: true }) : undefined,
          type: type || undefined,
        }
        const response = await post({ path: '/diary/list', token, body, signal })
        const page: DiaryPageResult = await response.json()

        if (!signal.aborted) {
          const rows = page.entries.map((row) => ({
            ...row,
            time: new Date(row.datetime).toTimeString().slice(0, 5),
          }))
          setEntries((current) => (cursor ? [...current, ...rows] : rows))
          setNextCursor(page.nextCursor)
        }
      } catch (error) {
        if (signal.aborted) {
          return
        }

        if (error instanceof Response && error.status === 401) {
          signOut()
          return
        }

        setError('Не удалось загрузить записи.')
      } finally {
        if (!signal.aborted) {
          setLoading(false)
        }
      }
    }

    if (!cursor) {
      setEntries([])
      setNextCursor(null)
    }

    setError('')
    setLoading(true)

    if (invalidRange) {
      setLoading(false)
      return
    }

    void load()
    return () => controller.abort()
  }, [from, to, type, revision, token, signOut, invalidRange, cursor])

  function openDialog(next: NonNullable<typeof editor>) {
    setDate(next.mode === 'create' ? localDate() : localDate(new Date(next.entry.datetime)))
    setMessage('')
    setDeleteError('')
    setEditor(next)
    dialog.current?.showModal()
  }

  async function deleteEntry(entry: StoredEntry) {
    setSaving(true)
    setDeleteError('')

    try {
      await post({ path: '/diary/delete', token, body: { id: entry.id } })
    } catch (error) {
      if (error instanceof Response && error.status === 401) {
        signOut()
        return
      }

      if (!(error instanceof Response && error.status === 404)) {
        setDeleteError('Не удалось удалить запись. Попробуйте ещё раз.')
        return
      }
    } finally {
      setSaving(false)
    }

    dialog.current?.close()
    setEntries((current) => current.filter((row) => row.id !== entry.id))
    setMessage('Запись удалена.')
  }

  async function saveEntry({ time, ...entry }: DiaryEntry) {
    const sameTime =
      selected && selected.time === time && localDate(new Date(selected.datetime)) === date
    const datetime = sameTime ? selected.datetime : new Date(`${date}T${time}`).toISOString()
    const body = { ...entry, datetime }
    setSaving(true)

    try {
      if (body.type === 'MEAL' && body.photo instanceof File) {
        body.photo = await encodePhoto(body.photo)
      }

      if (selected) {
        const response = await post({
          path: '/diary/update',
          token,
          body: { ...body, id: selected.id },
        })

        if (body.type === 'MEAL') {
          const saved: { photo?: string } = await response.json()
          body.photo = saved.photo
        }
      } else {
        await post({ path: '/diary/create', token, body })
      }
    } catch (error) {
      if (error instanceof Response && error.status === 401) {
        signOut()
        return
      }

      if (body.type === 'MEAL' && body.photo instanceof File) {
        throw new Error('Не удалось обработать фото. Выберите другое изображение.')
      }

      if (error instanceof Response && error.status === 404) {
        throw new Error('Запись уже удалена. Обновите страницу.')
      }

      throw new Error('Не удалось сохранить запись. Попробуйте ещё раз.')
    } finally {
      setSaving(false)
    }

    dialog.current?.close()
    const excluded = (from && date < from) || (to && date > to) || (type && entry.type !== type)
    setMessage(
      excluded ? 'Запись сохранена. Она не подходит под выбранные фильтры.' : 'Запись сохранена.',
    )

    if (!selected) {
      reload()
      return
    }

    const updated = { ...body, id: selected.id, time }
    const outsidePage = nextCursor && isOlder({ entry: updated, boundary: nextCursor })

    if (outsidePage && !excluded) {
      setMessage('Запись сохранена. По новой дате она находится дальше в ленте.')
    }

    setEntries((current) => {
      const remaining = current.filter((row) => row.id !== selected.id)

      if (excluded || outsidePage) {
        return remaining
      }

      const index = remaining.findIndex((entry) => isOlder({ entry, boundary: updated }))
      remaining.splice(index === -1 ? remaining.length : index, 0, updated)
      return remaining
    })
  }

  return (
    <section
      className="diary-demo ym-hide-content ym-disable-clickmap"
      aria-labelledby="diary-title"
    >
      <header className="diary-demo__heading">
        <h1 id="diary-title">Дневник питания</h1>
        <button
          type="button"
          className="button button--primary"
          aria-haspopup="dialog"
          onClick={() => openDialog({ mode: 'create' })}
        >
          <span aria-hidden="true">＋</span> Добавить запись
        </button>
      </header>

      <div className="diary-filters" role="group" aria-label="Фильтры записей">
        <label className="diary-demo__field">
          Тип записи
          <select
            value={type}
            onChange={(event) => changeFilters({ ...filters, type: event.currentTarget.value })}
          >
            <option value="">Все записи</option>
            <option value="MEAL">Приём пищи</option>
            <option value="HUNGER">Уровень голода</option>
            <option value="THOUGHT">Мысли и эмоции</option>
          </select>
        </label>
        <label className="diary-demo__field">
          Дата от
          <input
            type="date"
            max={to || today}
            value={from}
            onChange={(event) => changeFilters({ ...filters, from: event.currentTarget.value })}
          />
        </label>
        <label className="diary-demo__field">
          Дата до
          <input
            type="date"
            min={from}
            max={today}
            value={to}
            onChange={(event) => changeFilters({ ...filters, to: event.currentTarget.value })}
          />
        </label>
        <button
          className="diary-demo__text-button"
          type="button"
          disabled={!filtered}
          onClick={() => changeFilters(emptyFilters)}
        >
          Сбросить
        </button>
      </div>

      <div className="diary-demo__feed-heading">
        <h2 className="diary-demo__card-title" id="diary-feed">
          {filtered ? 'Записи по фильтрам' : 'Последние записи'}
        </h2>
        {message && <p role="status">{message}</p>}
      </div>
      {invalidRange && <p role="alert">Дата начала должна быть не позже даты окончания.</p>}
      {loading && !cursor && <p role="status">Загружаем записи…</p>}
      {error && !cursor && (
        <div role="alert">
          <p>{error}</p>
          <button className="diary-demo__text-button" type="button" onClick={reload}>
            Повторить
          </button>
        </div>
      )}
      {!invalidRange && !loading && !error && !entries.length && !nextCursor && (
        <p className="diary-empty">
          {filtered ? 'По этим фильтрам записей нет.' : 'В дневнике пока нет записей.'}
        </p>
      )}
      <ul className="diary-demo__entries" aria-labelledby="diary-feed" role="list">
        {entries.map((entry) => (
          <EntryContent
            key={entry.id}
            entry={entry}
            datetime={entry.datetime}
            actions={
              <div className="diary-entry-actions">
                <button
                  aria-label="Редактировать"
                  title="Редактировать"
                  type="button"
                  aria-haspopup="dialog"
                  disabled={loading}
                  onClick={() => openDialog({ mode: 'edit', entry })}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m4 16 12-12a2.83 2.83 0 0 1 4 4L8 20l-5 1zM14 6l4 4" />
                  </svg>
                </button>
                <button
                  aria-label="Удалить"
                  title="Удалить"
                  type="button"
                  aria-haspopup="dialog"
                  disabled={loading}
                  className="diary-delete"
                  onClick={() => openDialog({ mode: 'delete', entry })}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 6h18M9 6V3h6v3M5 6l1 13a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-13M10 10v7m4-7v7" />
                  </svg>
                </button>
              </div>
            }
          />
        ))}
      </ul>

      {nextCursor && (
        <div className="diary-more">
          {error && <p role="alert">{error}</p>}
          <button
            className="button button--secondary"
            type="button"
            disabled={loading}
            onClick={() => {
              if (error) {
                setRevision((value) => value + 1)
              } else {
                setCursor(nextCursor)
              }
            }}
          >
            {loading ? 'Загружаем…' : error ? 'Повторить' : 'Показать ещё'}
          </button>
        </div>
      )}

      <dialog
        className="diary-dialog"
        ref={dialog}
        aria-labelledby="diary-action"
        onCancel={(event) => {
          if (saving) {
            event.preventDefault()
          }
        }}
        onClose={() => setEditor(undefined)}
      >
        <div className="diary-demo__card">
          <div className="diary-demo__feed-heading">
            <h2 className="diary-demo__card-title" id="diary-action">
              {editor?.mode === 'delete'
                ? 'Удалить запись?'
                : selected
                  ? 'Редактировать запись'
                  : 'Новая запись'}
            </h2>
            <button
              type="button"
              className="diary-dialog__close"
              aria-label="Закрыть"
              disabled={saving}
              onClick={() => dialog.current?.close()}
            >
              ×
            </button>
          </div>
          {editor?.mode === 'delete' ? (
            <>
              <ul className="diary-demo__entries">
                <EntryContent entry={editor.entry} datetime={editor.entry.datetime} />
              </ul>
              <p>Восстановить запись после удаления не получится.</p>
              {deleteError && <p role="alert">{deleteError}</p>}
              <div className="diary-confirm">
                <button
                  type="button"
                  className="button button--secondary"
                  disabled={saving}
                  onClick={() => dialog.current?.close()}
                >
                  Отмена
                </button>
                <button
                  type="button"
                  className="button diary-confirm__delete"
                  disabled={saving}
                  onClick={async () => await deleteEntry(editor.entry)}
                >
                  {saving ? 'Удаляем…' : 'Удалить'}
                </button>
              </div>
            </>
          ) : (
            editor && (
              <DiaryForm
                addEntry={saveEntry}
                initial={selected}
                date={{ value: date, today, onChange: setDate }}
              />
            )
          )}
        </div>
      </dialog>
    </section>
  )
}

export function DiaryPage() {
  const session = useAuthSession()
  const { token, user, error, signOut } = session
  const [loginOpen, setLoginOpen] = useState(false)

  if (token && user) {
    return <PersonalDiary key={token} token={token} signOut={signOut} />
  }

  return (
    <>
      <h1>Дневник питания</h1>
      {token ? (
        error ? (
          <div role="alert">
            <p>{error}</p>
            <button className="button button--primary" onClick={() => location.reload()}>
              Повторить
            </button>
          </div>
        ) : (
          <p role="status">Загружаем дневник…</p>
        )
      ) : (
        <div>
          <p>Войдите, чтобы вести дневник и видеть свои записи.</p>
          <button
            className="button button--primary"
            type="button"
            onClick={() => setLoginOpen(true)}
          >
            Войти
          </button>
          {loginOpen && <AuthDialog session={session} onClose={() => setLoginOpen(false)} />}
        </div>
      )}
    </>
  )
}
