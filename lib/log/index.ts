import * as als from '../als/index.js'

type Level = 'debug' | 'info' | 'warn' | 'error'
type Digit = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
type LogArgs = [marker: `${string}_${Digit}${Digit}`, data?: Record<string, unknown>]

// eslint-disable-next-line local/named-arguments -- Сигнатуру задаёт JSON.stringify.
function serialize(_key: string, value: unknown) {
  if (value instanceof Error) {
    return { name: value.name, message: value.message, stack: value.stack }
  }

  return value
}

function createLogger(level: Level) {
  return (...[marker, data]: LogArgs) => {
    const entry = {
      marker,
      timestamp: new Date().toISOString(),
      level,
      requestId: als.get<string>('requestId'),
      userId: als.get<number>('userId'),
    }

    let line: string

    try {
      line = JSON.stringify({ ...entry, data }, serialize)
    } catch {
      line = JSON.stringify({ ...entry, serializationError: true })
    }

    console[level](line)
  }
}

export const debug = createLogger('debug')
export const info = createLogger('info')
export const warn = createLogger('warn')
export const error = createLogger('error')
