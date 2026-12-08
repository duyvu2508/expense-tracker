import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { createApp } from './app'
import { openDatabase } from './db'

const DEV_SECRET = 'dev-only-secret-change-me'

const port = Number(process.env.PORT ?? 3000)
const dbPath = process.env.DATABASE_PATH ?? 'data/expense-tracker.sqlite'
const jwtSecret = process.env.JWT_SECRET ?? DEV_SECRET

if (jwtSecret === DEV_SECRET) {
  console.warn('⚠️  JWT_SECRET is not set, using an insecure development secret.')
}

mkdirSync(dirname(dbPath), { recursive: true })

const app = createApp({ db: openDatabase(dbPath), jwtSecret, log: true })

const server = Bun.serve({ fetch: app.fetch, hostname: '0.0.0.0', port })

console.info(`🚀 Expense Tracker API running on http://localhost:${server.port}`)
