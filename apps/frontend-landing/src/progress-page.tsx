import './index.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { ProgressPage } from './ProgressPage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProgressPage />
  </StrictMode>,
)
