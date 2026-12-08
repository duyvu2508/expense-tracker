/**
 * Creates a demo account with a custom category and a few weeks of sample expenses,
 * so the app has something to show right after setup.
 *
 *   bun run seed            # demo@example.com / demo1234
 *
 * It goes through the API's own routes (validation, password hashing), writing to the
 * same SQLite file as the server (DATABASE_PATH), so it works whether or not the
 * server is running. If the account already exists, nothing is changed.
 */
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { createApp } from '../src/app'
import { openDatabase } from '../src/db'

const DEMO = { email: 'demo@example.com', name: 'Alex Nguyen', password: 'demo1234' }

/** `daysAgo` is relative to today, so the list always has "Today" and "Yesterday". */
const EXPENSES = [
  { amount: 420, categoryId: 'cat_transport', daysAgo: 0, location: 'Hoan Kiem', title: 'Grab to office' },
  { amount: 650, categoryId: 'cat_food', daysAgo: 0, location: 'Highlands Coffee, Hanoi', notes: 'Morning meeting', title: 'Coffee & croissant' },
  { amount: 1800, categoryId: 'cat_entertainment', daysAgo: 1, location: 'CGV Vincom', title: 'Movie tickets' },
  { amount: 2350, categoryId: 'cat_food', daysAgo: 1, location: 'Pho 10 Ly Quoc Su', notes: 'Team lunch, split 4 ways', title: 'Lunch with team' },
  { amount: 6420, categoryId: 'cat_utilities', daysAgo: 2, notes: 'November', title: 'Electricity bill' },
  { amount: 3299, categoryId: 'books', daysAgo: 3, location: 'Fahasa', notes: 'Book club pick', title: 'Clean Code' },
  { amount: 4875, categoryId: 'cat_shopping', daysAgo: 5, location: 'WinMart', title: 'Groceries' },
  { amount: 1290, categoryId: 'cat_health', daysAgo: 8, location: 'Long Chau', title: 'Pharmacy' },
  { amount: 7500, categoryId: 'cat_entertainment', daysAgo: 12, location: 'Hanoi Opera House', title: 'Concert' },
  { amount: 2500, categoryId: 'cat_utilities', daysAgo: 20, notes: 'Monthly fiber plan', title: 'Internet' },
  { amount: 5400, categoryId: 'cat_transport', daysAgo: 34, location: 'Hanoi Station', notes: 'Weekend trip', title: 'Train ticket' }
]

function isoDaysAgo(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() - days)
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

const dbPath = process.env.DATABASE_PATH ?? 'data/expense-tracker.sqlite'
mkdirSync(dirname(dbPath), { recursive: true })
// The secret only signs the token this script uses; it never leaves the process.
const app = createApp({ db: openDatabase(dbPath), jwtSecret: crypto.randomUUID() })

async function call<T>(method: string, path: string, body: unknown, token?: string): Promise<T> {
  const res = await app.request(path, {
    body: JSON.stringify(body),
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {})
    },
    method
  })
  const json = (await res.json()) as T & { error?: { code: string; message: string } }
  if (!res.ok) {
    throw Object.assign(new Error(json.error?.message ?? res.statusText), { code: json.error?.code })
  }
  return json
}

try {
  const { token } = await call<{ token: string }>('POST', '/auth/register', DEMO)
  const books = await call<{ data: { id: string } }>(
    'POST',
    '/categories',
    { color: 'teal_500', icon: 'book', name: 'Books' },
    token
  )
  for (const { daysAgo, categoryId, ...expense } of EXPENSES) {
    await call(
      'POST',
      '/expenses',
      { ...expense, categoryId: categoryId === 'books' ? books.data.id : categoryId, date: isoDaysAgo(daysAgo) },
      token
    )
  }
  console.info(`✅ Demo account ready: ${DEMO.email} / ${DEMO.password} (${EXPENSES.length} expenses)`)
} catch (error) {
  if ((error as { code?: string }).code === 'EMAIL_TAKEN') {
    console.info(`ℹ️  ${DEMO.email} already exists, nothing to do. Sign in with password ${DEMO.password}.`)
  } else {
    console.error('❌ Seeding failed:', (error as Error).message)
    process.exit(1)
  }
}
