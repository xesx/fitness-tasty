import dayjs from 'dayjs'
import utcPlugin from 'dayjs/plugin/utc.js'

dayjs.extend(utcPlugin)

type FormatDateParams = { date?: Date; format: string; utc?: boolean }

export function formatDate({ date = new Date(), format, utc = true }: FormatDateParams): string {
  const value = utc ? dayjs.utc(date) : dayjs(date)

  return value.format(format)
}
