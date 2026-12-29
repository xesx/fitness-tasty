import { AsyncLocalStorage } from 'node:async_hooks'

type Key = string | symbol

const storage = new AsyncLocalStorage<Map<Key, unknown>>()

export function run<T>(callback: () => T): T {
  return storage.run(new Map(), callback)
}

export function set({ key, value }: { key: Key; value: unknown }): void {
  const store = storage.getStore()

  if (!store) {
    throw new Error('Request context is unavailable')
  }

  store.set(key, value)
}

export function get<T = unknown>(key: Key): T | undefined {
  return storage.getStore()?.get(key) as T | undefined
}
