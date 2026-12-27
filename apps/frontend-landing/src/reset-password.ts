import './index.css'
import './AuthDialog.css'

import { authError, resetPassword } from './userApi'

const token = window.location.hash.slice(1)
window.history.replaceState(null, '', window.location.pathname)

const form = document.querySelector('form')!
const status = document.querySelector<HTMLElement>('[role="status"]')!
const errorMessage = form.querySelector<HTMLElement>('[role="alert"]')!
const submit = form.querySelector('button')!

function invalidLink() {
  form.hidden = true
  status.textContent =
    'Ссылка недействительна или истекла. На главной странице выберите «Войти», затем «Забыли пароль?» и запросите новое письмо.'
}

if (/^[A-Za-z0-9_-]{43}$/.test(token)) {
  form.hidden = false
  status.textContent = 'После смены пароля нужно будет войти заново на всех устройствах.'
} else {
  invalidLink()
}

form.addEventListener('submit', async (event) => {
  event.preventDefault()

  if (submit.disabled) {
    return
  }

  const data = new FormData(form)
  const password = String(data.get('password'))

  if (password !== data.get('repeat')) {
    errorMessage.textContent = 'Пароли не совпадают. Повторите новый пароль.'
    return
  }

  errorMessage.textContent = ''
  submit.disabled = true

  try {
    await resetPassword({ token, password })
    form.reset()
    form.hidden = true
    status.textContent = 'Пароль изменён. Перейдите на главную страницу и войдите с новым паролем.'
  } catch (error) {
    if (error instanceof Response && error.status === 400) {
      invalidLink()
      return
    }

    errorMessage.textContent = authError(error)
  } finally {
    submit.disabled = false
  }
})
