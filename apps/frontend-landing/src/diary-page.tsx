import './index.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { AccountHeader } from './AccountNavigation'
import { DiaryPage } from './DiaryPage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AccountHeader current="diary" />
    <main className="container diary-page">
      <DiaryPage />
    </main>
  </StrictMode>,
)
