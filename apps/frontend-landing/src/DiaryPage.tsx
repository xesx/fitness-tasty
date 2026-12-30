import './DiaryPage.css'

import { useEffect, useRef, useState } from 'react'

import lib from '@ft/lib/browser'

import { AccountHeader } from './AccountNavigation'
import { AuthDialog } from './AuthDialog'
import { DiaryForm, EntryContent } from './diary/Diary'
import type { DiaryEntry } from './diary/useDiaryEntries'
import { EntryActions } from './EntryActions'
import { localDate } from './localDate'
import { useAuthSession } from './useAuthSession'
import { post } from './userApi'

function dayBoundary({ date, nextDay = false }: { date: string; nextDay?: boolean }) {
  const boundary = new Date(`${date}T00:00`)

  if (nextDay) {
    boundary.setDate(boundary.getDate() + 1)
  }

  return boundary.toISOString()
}

const emptyFilters = { from: '', to: '', type: '' }

const maxPhotoBytes = 1024 * 1024

async function readPhoto(blob: Blob): Promise<string> {
  return await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

async function encodePhoto(file: File) {
  if (file.size <= maxPhotoBytes) {
    return await readPhoto(file)
  }

  const image = await createImageBitmap(file)

  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')

    if (!context) {
      throw new Error('Canvas unavailable')
    }

    let scale = Math.min(1, 4096 / Math.max(image.width, image.height))

    for (let attempt = 0; attempt < 10; attempt++) {
      canvas.width = Math.max(1, Math.round(image.width * scale))
      canvas.height = Math.max(1, Math.round(image.height * scale))
      context.fillStyle = '#fff'
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.drawImage(image, 0, 0, canvas.width, canvas.height)

      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, 'image/jpeg', 0.9)
      })

      if (!blob) {
        throw new Error('Image encoding failed')
      }

      if (blob.size <= maxPhotoBytes) {
        return await readPhoto(blob)
      }

      scale *= Math.min(0.95, Math.sqrt(maxPhotoBytes / blob.size) * 0.98)
    }
  } finally {
    image.close()
  }

  throw new Error('Image encoding failed')
}

type PersonalDiaryProps = { token: string; signOut: () => void }
type DiaryCursor = { id: number; datetime: string }
type StoredEntry = DiaryEntry & DiaryCursor
type CreationLimit = { message: string; nextAllowedAt: string }
type DiaryPageResult = {
  entries: StoredEntry[]
  nextCursor: DiaryCursor | null
  creationLimit: CreationLimit | null
}

function formatCreationLimit({ message, nextAllowedAt }: CreationLimit) {
  // Округляем вверх, чтобы показанное время уже разрешало повторную попытку.
  const date = new Date(Math.ceil(Date.parse(nextAllowedAt) / 1000) * 1000)
  const localTime = lib.date.formatDate({ date, format: 'DD.MM.YYYY в HH:mm:ss', utc: false })
  return `${message} Следующую запись можно добавить ${localTime} по местному времени.`
}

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
  const [creationLimit, setCreationLimit] = useState<CreationLimit | null>(null)
  const limitMessage = creationLimit ? formatCreationLimit(creationLimit) : ''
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
    if (!creationLimit) {
      return
    }

    const deadline = Date.parse(creationLimit.nextAllowedAt)

    function unlock() {
      if (Date.now() >= deadline) {
        setCreationLimit(null)
      }
    }

    const timer = window.setTimeout(unlock, Math.max(0, deadline - Date.now()))
    document.addEventListener('visibilitychange', unlock)

    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', unlock)
    }
  }, [creationLimit])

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
            time: lib.date.formatDate({
              date: new Date(row.datetime),
              format: 'HH:mm',
              utc: false,
            }),
          }))
          setEntries((current) => (cursor ? [...current, ...rows] : rows))
          setNextCursor(page.nextCursor)
          setCreationLimit(page.creationLimit ?? null)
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

    queueMicrotask(() => {
      if (!signal.aborted) {
        void load()
      }
    })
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

      if (error instanceof Response && error.status === 429) {
        const details = await error.json().catch(() => null)

        if (details?.code === 'DIARY_DAILY_LIMIT' && typeof details.message === 'string') {
          if (
            typeof details.nextAllowedAt === 'string' &&
            Number.isFinite(Date.parse(details.nextAllowedAt))
          ) {
            setCreationLimit(details)
            return
          }

          throw new Error(details.message)
        }

        throw new Error('Слишком много запросов. Повторите попытку через минуту.')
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
        <div className="diary-add">
          <button
            type="button"
            className="button button--primary"
            aria-haspopup="dialog"
            disabled={Boolean(creationLimit) || (loading && !cursor)}
            aria-describedby={creationLimit ? 'diary-limit' : undefined}
            onClick={() => openDialog({ mode: 'create' })}
          >
            <span aria-hidden="true">＋</span> Добавить запись
          </button>
        </div>
      </header>
      {creationLimit && (
        <p className="diary-limit" id="diary-limit" role="status">
          {limitMessage}
        </p>
      )}

      <details className="diary-filters">
        <summary>
          Фильтры
          {filtered && <span>Применены</span>}
        </summary>
        <div className="diary-filters__fields">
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
      </details>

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
              <EntryActions
                disabled={loading}
                onEdit={() => openDialog({ mode: 'edit', entry })}
                onDelete={() => openDialog({ mode: 'delete', entry })}
              />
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
                creationLimitMessage={selected ? undefined : limitMessage}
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

function DiaryContent({ session }: { session: ReturnType<typeof useAuthSession> }) {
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

export function DiaryPage() {
  const session = useAuthSession()

  return (
    <>
      <AccountHeader current="diary" firstName={session.user?.firstName} />
      <main className="container diary-page">
        <DiaryContent session={session} />
      </main>
    </>
  )
}
