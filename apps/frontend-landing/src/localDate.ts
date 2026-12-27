import lib from '@ft/lib/browser'

export function localDate(date = new Date()) {
  return lib.date.formatDate({ date, format: 'YYYY-MM-DD', utc: false })
}
