import './index.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { DiaryPage } from './DiaryPage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DiaryPage />
  </StrictMode>,
)
