import { useEffect, useId, useRef, useState } from 'react'

import lib from '@ft/lib/browser'

import { localDate } from '../localDate'

const shortcuts = [
  { label: 'Сейчас', minutes: 0 },
  { label: '15 мин назад', minutes: 15 },
  { label: '30 мин назад', minutes: 30 },
  { label: '1 ч назад', minutes: 60 },
  { label: '2 ч назад', minutes: 120 },
]

type MealTimeProps = {
  date: string
  time: string
  onDateChange: (date: string) => void
  onTimeChange: (time: string) => void
}

export function MealTime({ date, time, onDateChange, onTimeChange }: MealTimeProps) {
  const panelId = useId()
  const errorId = useId()
  const toggle = useRef<HTMLButtonElement>(null)
  const calendar = useRef<HTMLInputElement>(null)
  const timeInput = useRef<HTMLInputElement>(null)
  const [expanded, setExpanded] = useState(false)
  const [today, setToday] = useState(localDate)
  const previousDay = new Date(`${today}T12:00`)
  previousDay.setDate(previousDay.getDate() - 1)
  const yesterday = localDate(previousDay)
  const isToday = date === today
  const isYesterday = date === yesterday
  const formattedDate = date.split('-').reverse().join('.')
  const dayLabel = isToday ? 'Сегодня' : isYesterday ? 'Вчера' : formattedDate
  const summary = `${dayLabel || 'Выберите дату'}, ${time || '––:––'}`

  useEffect(() => {
    let timer: number

    function refreshDay() {
      const now = new Date()
      setToday(localDate(now))
      const midnight = new Date(now)
      midnight.setHours(24, 0, 0, 0)
      window.clearTimeout(timer)
      timer = window.setTimeout(refreshDay, midnight.getTime() - now.getTime())
    }

    refreshDay()
    window.addEventListener('focus', refreshDay)

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('focus', refreshDay)
    }
  }, [])

  function collapse() {
    setExpanded(false)
    toggle.current?.focus()
  }

  function finish() {
    if (!date) {
      calendar.current?.focus()
      return
    }

    if (timeInput.current?.checkValidity()) {
      collapse()
    }
  }

  function chooseShortcut(minutes: number) {
    const now = new Date()
    const instant = new Date(now.getTime() - minutes * 60_000)
    setToday(localDate(now))
    onDateChange(localDate(instant))
    onTimeChange(lib.date.formatDate({ date: instant, format: 'HH:mm', utc: false }))
    collapse()
  }

  return (
    <div
      className="diary-demo__meal-time"
      onKeyDown={(event) => {
        if (expanded && event.key === 'Escape' && !event.defaultPrevented) {
          event.preventDefault()
          event.stopPropagation()
          finish()
        }
      }}
    >
      <button
        type="button"
        ref={toggle}
        aria-expanded={expanded}
        aria-controls={panelId}
        aria-label={`Дата и время приёма пищи, ${summary}`}
        onClick={() => (expanded ? finish() : setExpanded(true))}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 6v6l4 2" />
        </svg>
        {summary}
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d={expanded ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'} />
        </svg>
      </button>
      <div id={panelId} hidden={!expanded}>
        {isToday && (
          <fieldset className="diary-demo__choice-group">
            <legend>Когда ели?</legend>
            <div className="diary-demo__chips">
              {shortcuts.map(({ label, minutes }) => (
                <button key={minutes} type="button" onClick={() => chooseShortcut(minutes)}>
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
        )}
        <fieldset className="diary-demo__choice-group">
          <legend>Дата</legend>
          <div className="diary-demo__chips">
            <button type="button" aria-pressed={isToday} onClick={() => onDateChange(today)}>
              Сегодня
            </button>
            <button
              type="button"
              aria-pressed={isYesterday}
              onClick={() => onDateChange(yesterday)}
            >
              Вчера
            </button>
            <label className="diary-demo__calendar">
              <input
                ref={calendar}
                type="date"
                name="entryDate"
                aria-label="Другая дата"
                data-selected={!isToday && !isYesterday}
                value={date}
                required
                max={today}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    event.currentTarget.click()
                  }
                }}
                onClick={(event) => {
                  const input = event.currentTarget

                  if (input.showPicker) {
                    event.preventDefault()
                    input.showPicker()
                  }
                }}
                onChange={(event) => {
                  const input = event.currentTarget

                  if (input.value && input.validity.valid) {
                    onDateChange(input.value)
                  } else {
                    input.value = date
                  }
                }}
              />
              <span>
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <rect x="3" y="5" width="18" height="16" rx="2" />
                  <path d="M7 3v4m10-4v4M3 10h18" />
                </svg>
                {isToday || isYesterday || !date ? 'Другая дата' : formattedDate}
              </span>
            </label>
          </div>
        </fieldset>
        <div className="diary-demo__chips">
          <label className="diary-demo__field">
            Время
            <input
              ref={timeInput}
              type="time"
              name="exactTime"
              step={60}
              required
              value={time}
              aria-invalid={!time}
              aria-describedby={time ? undefined : errorId}
              onChange={(event) => onTimeChange(event.currentTarget.value)}
              onInvalid={(event) => {
                event.preventDefault()
                event.currentTarget.focus()
              }}
            />
          </label>
          <button type="button" onClick={finish}>
            Готово
          </button>
        </div>
        {!time && (
          <p id={errorId} role="alert">
            Укажите время в формате ЧЧ:ММ
          </p>
        )}
      </div>
    </div>
  )
}
