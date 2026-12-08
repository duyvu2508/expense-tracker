import type { Database } from 'bun:sqlite'
import { Hono } from 'hono'
import { createMiddleware } from 'hono/factory'
import { sign, verify } from 'hono/jwt'
import { ApiError, parse, readJson } from './http'
import { loginSchema, registerSchema } from './schemas'

const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7 // 7 days

export type AuthEnv = { Variables: { userId: string } }

type UserRow = { id: string; email: string; name: string; password_hash: string; created_at: string }

export type PublicUser = { id: string; email: string; name: string; createdAt: string }

const toPublicUser = (row: UserRow): PublicUser => ({
  createdAt: row.created_at,
  email: row.email,
  id: row.id,
  name: row.name
})

// Verified against when the email does not exist, so a wrong email and a wrong
// password take the same time and cannot be told apart.
const DUMMY_HASH = await Bun.password.hash('dummy-password-for-timing')

async function issueToken(userId: string, secret: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000)
  return sign({ exp: now + TOKEN_TTL_SECONDS, iat: now, sub: userId }, secret, 'HS256')
}

export function requireAuth(db: Database, secret: string) {
  const userExists = db.prepare<{ id: string }, { id: string }>('SELECT id FROM users WHERE id = $id')

  return createMiddleware<AuthEnv>(async (c, next) => {
    const header = c.req.header('Authorization') ?? ''
    const [scheme, token] = header.split(' ')
    if (scheme !== 'Bearer' || !token) {
      throw new ApiError(401, 'UNAUTHORIZED', 'Missing access token')
    }
    let sub: unknown
    try {
      ;({ sub } = await verify(token, secret, 'HS256'))
    } catch {
      throw new ApiError(401, 'UNAUTHORIZED', 'Session expired, please sign in again')
    }
    if (typeof sub !== 'string' || !userExists.get({ id: sub })) {
      throw new ApiError(401, 'UNAUTHORIZED', 'Session expired, please sign in again')
    }
    c.set('userId', sub)
    await next()
  })
}

export function authRoutes(db: Database, secret: string) {
  const app = new Hono<AuthEnv>()
  const findByEmail = db.prepare<UserRow, { email: string }>('SELECT * FROM users WHERE email = $email')
  const findById = db.prepare<UserRow, { id: string }>('SELECT * FROM users WHERE id = $id')
  const insertUser = db.prepare(
    `INSERT INTO users (id, email, name, password_hash, created_at)
     VALUES ($id, $email, $name, $passwordHash, $createdAt)`
  )

  app.post('/register', async (c) => {
    const input = parse(registerSchema, await readJson(c))
    if (findByEmail.get({ email: input.email })) {
      throw new ApiError(409, 'EMAIL_TAKEN', 'An account with this email already exists', {
        email: 'An account with this email already exists'
      })
    }
    const id = crypto.randomUUID()
    insertUser.run({
      createdAt: new Date().toISOString(),
      email: input.email,
      id,
      name: input.name,
      passwordHash: await Bun.password.hash(input.password)
    })
    const user = findById.get({ id }) as UserRow
    return c.json({ token: await issueToken(id, secret), user: toPublicUser(user) }, 201)
  })

  app.post('/login', async (c) => {
    const input = parse(loginSchema, await readJson(c))
    const user = findByEmail.get({ email: input.email })
    const valid = await Bun.password.verify(input.password, user?.password_hash ?? DUMMY_HASH)
    if (!user || !valid) {
      throw new ApiError(401, 'INVALID_CREDENTIALS', 'Incorrect email or password')
    }
    return c.json({ token: await issueToken(user.id, secret), user: toPublicUser(user) })
  })

  app.get('/me', requireAuth(db, secret), (c) => {
    const user = findById.get({ id: c.get('userId') }) as UserRow
    return c.json({ user: toPublicUser(user) })
  })

  return app
}
