import { useEffect, useId, useRef, useState } from 'react'

import { localDate } from '../localDate'
import { getMealTime, hours, minutes } from './mealTimeOptions'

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
  const timeField = useRef<HTMLDivElement>(null)
  const [hour, minute = ''] = time.split(':')
  const complete = Boolean(hour && minute)
  const [expanded, setExpanded] = useState(false)
  const [today, setToday] = useState(localDate)
  const previousDay = new Date(`${today}T12:00`)
  previousDay.setDate(previousDay.getDate() - 1)
  const yesterday = localDate(previousDay)
  const isToday = date === today
  const isYesterday = date === yesterday
  const formattedDate = date.split('-').reverse().join('.')
  const dayLabel = isToday ? 'Сегодня' : isYesterday ? 'Вчера' : formattedDate
  const summary = `${dayLabel || 'Выберите дату'}, ${complete ? time : '––:––'}`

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

  function finish() {
    if (!date) {
      calendar.current?.focus()
      return
    }

    if (!complete) {
      timeField.current?.querySelector<HTMLSelectElement>('select:invalid')?.focus()
      return
    }

    setExpanded(false)
    toggle.current?.focus()
  }

  function chooseShortcut(minutes: number) {
    const now = new Date()
    const instant = new Date(now.getTime() - minutes * 60_000)
    setToday(localDate(now))
    onDateChange(localDate(instant))
    onTimeChange(getMealTime(instant))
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
        <div className="diary-demo__meal-row">
          <label className="diary-demo__select-field">
            <select
              aria-label="Относительное время"
              value=""
              onChange={(event) => chooseShortcut(Number(event.currentTarget.value))}
            >
              <option value="" disabled>
                Когда?
              </option>
              {shortcuts.map(({ label, minutes }) => (
                <option key={minutes} value={minutes}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <div className="diary-demo__clock" ref={timeField} role="group" aria-label="Точное время">
            <select
              aria-label="Часы"
              required
              value={hour}
              aria-invalid={!hour}
              aria-describedby={hour ? undefined : errorId}
              onChange={(event) => onTimeChange(`${event.currentTarget.value}:${minute}`)}
            >
              <option value="" disabled hidden>
                ––
              </option>
              {hours.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
            <span aria-hidden="true">:</span>
            <select
              aria-label="Минуты"
              required
              value={minute}
              aria-invalid={!minute}
              aria-describedby={minute ? undefined : errorId}
              onChange={(event) => onTimeChange(`${hour}:${event.currentTarget.value}`)}
            >
              {!minutes.includes(minute) && (
                <option value={minute} disabled hidden>
                  {minute || '––'}
                </option>
              )}
              {minutes.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>
          <label className="diary-demo__select-field">
            <select
              aria-label="День приёма пищи"
              value={isToday ? today : isYesterday ? yesterday : ''}
              onChange={(event) => onDateChange(event.currentTarget.value)}
            >
              <option value="" disabled>
                Дата
              </option>
              <option value={today}>Сегодня</option>
              <option value={yesterday}>Вчера</option>
            </select>
          </label>
          <label className="diary-demo__calendar">
            <input
              ref={calendar}
              type="date"
              name="entryDate"
              aria-label="Точная дата"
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
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M7 3v4m10-4v4M3 10h18" />
            </svg>
            <span className="diary-demo__full-date">{formattedDate || 'Дата'}</span>
            <span className="diary-demo__short-date">
              {formattedDate.replace(/\d{2}(\d{2})$/, '$1') || 'Дата'}
            </span>
          </label>
        </div>
        {!complete && (
          <p id={errorId} role="alert">
            Укажите время в формате ЧЧ:ММ
          </p>
        )}
      </div>
    </div>
  )
}
