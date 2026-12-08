import type { Database } from 'bun:sqlite'
import { Hono } from 'hono'
import type { AuthEnv } from './auth'
import { type Category, toCategory } from './categories'
import { ApiError, parse, readJson } from './http'
import { type ExpenseInput, type ExpenseQuery, expenseQuerySchema, expenseSchema } from './schemas'

type ExpenseRow = {
  id: string
  title: string
  amount: number
  date: string
  location: string | null
  notes: string | null
  created_at: string
  updated_at: string
  category_id: string
  category_user_id: string | null
  category_name: string
  category_icon: string
  category_color: string
}

export type Expense = {
  id: string
  title: string
  /** In cents. */
  amount: number
  date: string
  location: string | null
  notes: string | null
  category: Category
  createdAt: string
  updatedAt: string
}

const SELECT_EXPENSE = `
  SELECT e.id, e.title, e.amount, e.date, e.location, e.notes, e.created_at, e.updated_at,
         c.id AS category_id, c.user_id AS category_user_id, c.name AS category_name,
         c.icon AS category_icon, c.color AS category_color
  FROM expenses e
  JOIN categories c ON c.id = e.category_id`

const toExpense = (row: ExpenseRow): Expense => ({
  amount: row.amount,
  category: toCategory({
    color: row.category_color,
    icon: row.category_icon,
    id: row.category_id,
    name: row.category_name,
    user_id: row.category_user_id
  }),
  createdAt: row.created_at,
  date: row.date,
  id: row.id,
  location: row.location,
  notes: row.notes,
  title: row.title,
  updatedAt: row.updated_at
})

// Whitelisted ORDER BY clauses; never interpolate user input into SQL.
const ORDER_BY: Record<ExpenseQuery['sort'], Record<ExpenseQuery['order'], string>> = {
  amount: { asc: 'e.amount ASC, e.date DESC', desc: 'e.amount DESC, e.date DESC' },
  date: { asc: 'e.date ASC, e.created_at ASC', desc: 'e.date DESC, e.created_at DESC' },
  title: { asc: 'e.title COLLATE NOCASE ASC', desc: 'e.title COLLATE NOCASE DESC' }
}

export function expenseRoutes(db: Database) {
  const app = new Hono<AuthEnv>()

  const findOne = db.prepare<ExpenseRow, { id: string; userId: string }>(
    `${SELECT_EXPENSE} WHERE e.id = $id AND e.user_id = $userId`
  )
  const categoryVisible = db.prepare<{ id: string }, { id: string; userId: string }>(
    'SELECT id FROM categories WHERE id = $id AND (user_id IS NULL OR user_id = $userId)'
  )
  const insert = db.prepare(
    `INSERT INTO expenses (id, user_id, category_id, title, amount, date, location, notes, created_at, updated_at)
     VALUES ($id, $userId, $categoryId, $title, $amount, $date, $location, $notes, $now, $now)`
  )
  const update = db.prepare(
    `UPDATE expenses
     SET category_id = $categoryId, title = $title, amount = $amount, date = $date,
         location = $location, notes = $notes, updated_at = $now
     WHERE id = $id AND user_id = $userId`
  )
  const remove = db.prepare('DELETE FROM expenses WHERE id = $id AND user_id = $userId')

  const assertCategory = (categoryId: string, userId: string) => {
    if (!categoryVisible.get({ id: categoryId, userId })) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Selected category does not exist', {
        categoryId: 'Selected category does not exist'
      })
    }
  }

  const getOr404 = (id: string, userId: string): ExpenseRow => {
    const row = findOne.get({ id, userId })
    if (!row) {
      throw new ApiError(404, 'NOT_FOUND', 'Expense not found')
    }
    return row
  }

  app.get('/', (c) => {
    const userId = c.get('userId')
    const query = parse(expenseQuerySchema, c.req.query())
    if (query.from && query.to && query.from > query.to) {
      throw new ApiError(400, 'VALIDATION_ERROR', '"From" date must be before "To" date')
    }

    const where = ['e.user_id = ?']
    const params: (string | number)[] = [userId]
    if (query.categoryId.length > 0) {
      where.push(`e.category_id IN (${query.categoryId.map(() => '?').join(', ')})`)
      params.push(...query.categoryId)
    }
    if (query.from) {
      where.push('e.date >= ?')
      params.push(query.from)
    }
    if (query.to) {
      where.push('e.date <= ?')
      params.push(query.to)
    }
    if (query.q) {
      where.push("(e.title LIKE ? ESCAPE '\\' OR e.notes LIKE ? ESCAPE '\\' OR e.location LIKE ? ESCAPE '\\')")
      const like = `%${query.q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`
      params.push(like, like, like)
    }

    // Prepared per request: the WHERE clause depends on which filters are set.
    // `strict` mode on the Database only affects named parameters, so positional `?` binds work here.
    const rows = db
      .query<ExpenseRow, (string | number)[]>(
        `${SELECT_EXPENSE} WHERE ${where.join(' AND ')} ORDER BY ${ORDER_BY[query.sort][query.order]}`
      )
      .all(...params)

    const data = rows.map(toExpense)
    const total = data.reduce((sum, e) => sum + e.amount, 0)
    return c.json({ data, summary: { count: data.length, total } })
  })

  app.get('/:id', (c) => {
    return c.json({ data: toExpense(getOr404(c.req.param('id'), c.get('userId'))) })
  })

  app.post('/', async (c) => {
    const userId = c.get('userId')
    const input: ExpenseInput = parse(expenseSchema, await readJson(c))
    assertCategory(input.categoryId, userId)
    const id = crypto.randomUUID()
    insert.run({ ...input, id, now: new Date().toISOString(), userId })
    return c.json({ data: toExpense(getOr404(id, userId)) }, 201)
  })

  app.put('/:id', async (c) => {
    const userId = c.get('userId')
    const id = c.req.param('id')
    getOr404(id, userId)
    const input: ExpenseInput = parse(expenseSchema, await readJson(c))
    assertCategory(input.categoryId, userId)
    update.run({ ...input, id, now: new Date().toISOString(), userId })
    return c.json({ data: toExpense(getOr404(id, userId)) })
  })

  app.delete('/:id', (c) => {
    const userId = c.get('userId')
    const id = c.req.param('id')
    getOr404(id, userId)
    remove.run({ id, userId })
    return c.json({ data: { id } })
  })

  return app
}
