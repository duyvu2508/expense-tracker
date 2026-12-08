import type { Database } from 'bun:sqlite'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { HTTPException } from 'hono/http-exception'
import { logger } from 'hono/logger'
import { type AuthEnv, authRoutes, requireAuth } from './auth'
import { categoryRoutes } from './categories'
import { expenseRoutes } from './expenses'
import { ApiError, errorBody } from './http'

export type AppOptions = { db: Database; jwtSecret: string; log?: boolean }

export function createApp({ db, jwtSecret, log = false }: AppOptions) {
  const app = new Hono<AuthEnv>()

  if (log) {
    app.use(logger())
  }
  app.use(cors())

  app.get('/health', (c) => c.json({ ok: true }))

  app.route('/auth', authRoutes(db, jwtSecret))

  app.use('/categories/*', requireAuth(db, jwtSecret))
  app.route('/categories', categoryRoutes(db))

  app.use('/expenses/*', requireAuth(db, jwtSecret))
  app.route('/expenses', expenseRoutes(db))

  app.notFound((c) => c.json(errorBody('NOT_FOUND', 'Route not found'), 404))

  app.onError((err, c) => {
    if (err instanceof ApiError) {
      return c.json(errorBody(err.code, err.message, err.details), err.status)
    }
    if (err instanceof HTTPException) {
      return c.json(errorBody('INTERNAL_ERROR', err.message), err.status)
    }
    console.error(err)
    return c.json(errorBody('INTERNAL_ERROR', 'Something went wrong, please try again'), 500)
  })

  return app
}
