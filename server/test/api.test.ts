import { beforeEach, describe, expect, test } from 'bun:test'
import { createApp } from '../src/app'
import { openDatabase } from '../src/db'

let app: ReturnType<typeof createApp>

beforeEach(() => {
  app = createApp({ db: openDatabase(':memory:'), jwtSecret: 'test-secret' })
})

async function call(method: string, path: string, body?: unknown, token?: string) {
  const res = await app.request(path, {
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    method
  })
  return { body: (await res.json()) as any, status: res.status }
}

async function signUp(email = 'jane@example.com') {
  const res = await call('POST', '/auth/register', { email, name: 'Jane', password: 'secret123' })
  expect(res.status).toBe(201)
  return res.body.token as string
}

const today = () => new Date().toISOString().slice(0, 10)

const validExpense = (overrides: Record<string, unknown> = {}) => ({
  amount: 1250,
  categoryId: 'cat_food',
  date: '2026-01-15',
  location: 'Hanoi',
  notes: 'Lunch with team',
  title: 'Pho',
  ...overrides
})

describe('auth', () => {
  test('registers, logs in and returns the current user', async () => {
    await signUp('Jane@Example.com ')
    const login = await call('POST', '/auth/login', { email: 'jane@example.com', password: 'secret123' })
    expect(login.status).toBe(200)
    expect(login.body.user).toMatchObject({ email: 'jane@example.com', name: 'Jane' })
    expect(login.body.user.password_hash).toBeUndefined()

    const me = await call('GET', '/auth/me', undefined, login.body.token)
    expect(me.status).toBe(200)
    expect(me.body.user.email).toBe('jane@example.com')
  })

  test('rejects duplicate emails case-insensitively', async () => {
    await signUp('jane@example.com')
    const res = await call('POST', '/auth/register', { email: 'JANE@example.com', name: 'J', password: 'secret123' })
    expect(res.status).toBe(409)
    expect(res.body.error.code).toBe('EMAIL_TAKEN')
  })

  test('validates email and password strength', async () => {
    const res = await call('POST', '/auth/register', { email: 'nope', name: '', password: 'short' })
    expect(res.status).toBe(400)
    expect(Object.keys(res.body.error.details).sort()).toEqual(['email', 'name', 'password'])
  })

  test('returns the same error for unknown email and wrong password', async () => {
    await signUp()
    const wrongPassword = await call('POST', '/auth/login', { email: 'jane@example.com', password: 'nope12345' })
    const unknownEmail = await call('POST', '/auth/login', { email: 'who@example.com', password: 'secret123' })
    expect(wrongPassword.status).toBe(401)
    expect(unknownEmail.body).toEqual(wrongPassword.body)
  })

  test('protects routes and rejects bad tokens', async () => {
    expect((await call('GET', '/expenses')).status).toBe(401)
    expect((await call('GET', '/categories', undefined, 'garbage')).status).toBe(401)
  })

  test('rejects malformed JSON', async () => {
    const res = await app.request('/auth/login', { body: '{oops', method: 'POST' })
    expect(res.status).toBe(400)
  })
})

describe('categories', () => {
  test('lists defaults and lets users add their own', async () => {
    const token = await signUp()
    const list = await call('GET', '/categories', undefined, token)
    expect(list.body.data.map((c: any) => c.name)).toContain('Food')
    expect(list.body.data.every((c: any) => c.isDefault)).toBe(true)

    const created = await call('POST', '/categories', { color: 'teal_500', icon: 'book', name: 'Books' }, token)
    expect(created.status).toBe(201)
    expect(created.body.data).toMatchObject({ isDefault: false, name: 'Books' })

    const dup = await call('POST', '/categories', { color: 'teal_500', icon: 'book', name: 'food' }, token)
    expect(dup.status).toBe(409)
  })

  test('custom categories are private to their owner', async () => {
    const a = await signUp('a@example.com')
    const b = await signUp('b@example.com')
    const created = await call('POST', '/categories', { color: 'teal_500', icon: 'book', name: 'Books' }, a)
    const listB = await call('GET', '/categories', undefined, b)
    expect(listB.body.data.find((c: any) => c.id === created.body.data.id)).toBeUndefined()
    const useIt = await call('POST', '/expenses', validExpense({ categoryId: created.body.data.id }), b)
    expect(useIt.status).toBe(400)
  })

  test('deleting a custom category moves its expenses to Other', async () => {
    const token = await signUp()
    const cat = await call('POST', '/categories', { color: 'teal_500', icon: 'book', name: 'Books' }, token)
    const exp = await call('POST', '/expenses', validExpense({ categoryId: cat.body.data.id }), token)

    const del = await call('DELETE', `/categories/${cat.body.data.id}`, undefined, token)
    expect(del.body.data.movedExpenses).toBe(1)
    const after = await call('GET', `/expenses/${exp.body.data.id}`, undefined, token)
    expect(after.body.data.category.id).toBe('cat_other')
  })

  test('default categories cannot be deleted', async () => {
    const token = await signUp()
    expect((await call('DELETE', '/categories/cat_food', undefined, token)).status).toBe(403)
  })
})

describe('expenses', () => {
  test('full CRUD', async () => {
    const token = await signUp()
    const created = await call('POST', '/expenses', validExpense(), token)
    expect(created.status).toBe(201)
    expect(created.body.data).toMatchObject({ amount: 1250, category: { name: 'Food' }, title: 'Pho' })
    const id = created.body.data.id

    const updated = await call('PUT', `/expenses/${id}`, validExpense({ amount: 999, title: 'Bun cha' }), token)
    expect(updated.body.data).toMatchObject({ amount: 999, title: 'Bun cha' })

    expect((await call('DELETE', `/expenses/${id}`, undefined, token)).status).toBe(200)
    expect((await call('GET', `/expenses/${id}`, undefined, token)).status).toBe(404)
  })

  test.each([
    ['zero amount', { amount: 0 }],
    ['negative amount', { amount: -5 }],
    ['fractional cents', { amount: 10.5 }],
    ['string amount', { amount: '12' }],
    ['huge amount', { amount: 1e15 }],
    ['blank title', { title: '   ' }],
    ['bad date format', { date: '15/01/2026' }],
    ['impossible date', { date: '2026-02-30' }],
    ['future date', { date: '2999-01-01' }],
    ['unknown category', { categoryId: 'nope' }],
    ['notes too long', { notes: 'x'.repeat(501) }]
  ])('rejects %s', async (_, overrides) => {
    const token = await signUp()
    const res = await call('POST', '/expenses', validExpense(overrides), token)
    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('VALIDATION_ERROR')
  })

  test('accepts today and trims optional fields to null', async () => {
    const token = await signUp()
    const res = await call('POST', '/expenses', validExpense({ date: today(), location: '  ', notes: undefined }), token)
    expect(res.status).toBe(201)
    expect(res.body.data).toMatchObject({ location: null, notes: null })
  })

  test('users cannot see or touch each other’s expenses', async () => {
    const a = await signUp('a@example.com')
    const b = await signUp('b@example.com')
    const { body } = await call('POST', '/expenses', validExpense(), a)
    expect((await call('GET', `/expenses/${body.data.id}`, undefined, b)).status).toBe(404)
    expect((await call('PUT', `/expenses/${body.data.id}`, validExpense(), b)).status).toBe(404)
    expect((await call('DELETE', `/expenses/${body.data.id}`, undefined, b)).status).toBe(404)
    expect((await call('GET', '/expenses', undefined, b)).body.data).toHaveLength(0)
  })

  test('filters, searches and sorts', async () => {
    const token = await signUp()
    await call('POST', '/expenses', validExpense({ amount: 500, date: '2026-01-01', title: 'Coffee' }), token)
    await call('POST', '/expenses', validExpense({ amount: 3000, categoryId: 'cat_transport', date: '2026-01-10', title: 'Taxi' }), token)
    await call('POST', '/expenses', validExpense({ amount: 1500, date: '2026-01-20', title: 'Dinner 100%' }), token)

    const byDate = await call('GET', '/expenses', undefined, token)
    expect(byDate.body.data.map((e: any) => e.title)).toEqual(['Dinner 100%', 'Taxi', 'Coffee'])
    expect(byDate.body.summary).toEqual({ count: 3, total: 5000 })

    const byAmountAsc = await call('GET', '/expenses?sort=amount&order=asc', undefined, token)
    expect(byAmountAsc.body.data.map((e: any) => e.amount)).toEqual([500, 1500, 3000])

    const food = await call('GET', '/expenses?categoryId=cat_food', undefined, token)
    expect(food.body.data).toHaveLength(2)

    const multi = await call('GET', '/expenses?categoryId=cat_food,cat_transport', undefined, token)
    expect(multi.body.data).toHaveLength(3)

    const range = await call('GET', '/expenses?from=2026-01-05&to=2026-01-15', undefined, token)
    expect(range.body.data.map((e: any) => e.title)).toEqual(['Taxi'])

    const search = await call('GET', '/expenses?q=%25', undefined, token)
    expect(search.body.data.map((e: any) => e.title)).toEqual(['Dinner 100%'])

    const badRange = await call('GET', '/expenses?from=2026-02-01&to=2026-01-01', undefined, token)
    expect(badRange.status).toBe(400)

    const badSort = await call('GET', '/expenses?sort=password_hash', undefined, token)
    expect(badSort.status).toBe(400)
  })
})
