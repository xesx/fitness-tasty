import { resolve } from 'node:path'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  envDir: resolve(import.meta.dirname, '../..'),
  envPrefix: 'VITE_ADMIN_',
  plugins: [react(), tailwindcss()],
})
