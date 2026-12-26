import path from 'node:path'

import { config as loadEnv } from 'dotenv'
import { defineConfig } from 'prisma/config'

loadEnv({ path: path.resolve(import.meta.dirname, '../.env') })

export default defineConfig({
  schema: '.',
  migrations: {
    path: './migrations',
  },
  datasource: {
    url: process.env['DATABASE_URL'],
  },
})
