import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      input: {
        landing: resolve(import.meta.dirname, 'index.html'),
        diary: resolve(import.meta.dirname, 'diary/index.html'),
        offer: resolve(import.meta.dirname, 'offer/index.html'),
        privacy: resolve(import.meta.dirname, 'privacy/index.html'),
        personalDataConsent: resolve(import.meta.dirname, 'consents/personal-data/index.html'),
        newsletterConsent: resolve(import.meta.dirname, 'consents/newsletter/index.html'),
        reviewConsent: resolve(import.meta.dirname, 'consents/reviews/index.html'),
      },
    },
  },
})
