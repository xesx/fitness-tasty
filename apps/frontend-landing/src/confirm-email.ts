import './index.css'
import './AuthDialog.css'

import { confirmEmail } from './userApi'

const token = window.location.hash.slice(1)
window.history.replaceState(null, '', window.location.pathname)

async function confirm() {
  const status = document.querySelector<HTMLElement>('[role="status"]')!

  try {
    if (/^[A-Za-z0-9_-]{43}$/.test(token)) {
      const confirmed = await confirmEmail(token)

      if (confirmed) {
        status.textContent = 'Почта подтверждена. Теперь можно вернуться в личный кабинет.'
        return
      }
    }
  } catch (error) {
    if (!(error instanceof Response && error.status === 400)) {
      status.textContent = 'Не удалось проверить адрес. Откройте ссылку из письма ещё раз.'
      return
    }
  }

  status.textContent =
    'Ссылка недействительна или уже использована. Если почта ещё не подтверждена, запросите новое письмо в личном кабинете.'
}

void confirm()
