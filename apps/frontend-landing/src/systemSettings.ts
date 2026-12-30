import { post } from './userApi'

const settingsKey = 'ft.systemSettings'

async function loadSystemSettings() {
  try {
    const response = await post({ path: '/system-settings' })
    const settings: unknown = await response.json()

    if (Array.isArray(settings)) {
      localStorage.setItem(settingsKey, JSON.stringify(settings))
    }
  } catch {
    // При сбое сохраняем предыдущие настройки и повторяем запрос на следующей странице.
  }
}

void loadSystemSettings()
