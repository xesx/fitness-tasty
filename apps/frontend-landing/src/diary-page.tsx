import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Diary } from './diary/Diary'
import './index.css'
import './DiaryPage.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <main className="container diary-page">
      <a className="text-link" href={`${import.meta.env.BASE_URL}#diary-demo`}>
        Вернуться на сайт
      </a>
      <Diary headingAs="h1" title="Дневник питания" />
    </main>
  </StrictMode>,
)
