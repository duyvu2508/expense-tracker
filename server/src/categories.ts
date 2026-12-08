import type { Database } from 'bun:sqlite'
import { Hono } from 'hono'
import type { AuthEnv } from './auth'
import { FALLBACK_CATEGORY_ID } from './db'
import { ApiError, parse, readJson } from './http'
import { categorySchema } from './schemas'

type CategoryRow = {
  id: string
  user_id: string | null
  name: string
  icon: string
  color: string
  created_at: string
}

export type Category = {
  id: string
  name: string
  icon: string
  color: string
  isDefault: boolean
}

export const toCategory = (row: Pick<CategoryRow, 'id' | 'user_id' | 'name' | 'icon' | 'color'>): Category => ({
  color: row.color,
  icon: row.icon,
  id: row.id,
  isDefault: row.user_id === null,
  name: row.name
})

export function categoryRoutes(db: Database) {
  const app = new Hono<AuthEnv>()

  const listVisible = db.prepare<CategoryRow, { userId: string }>(
    `SELECT * FROM categories
     WHERE user_id IS NULL OR user_id = $userId
     ORDER BY user_id IS NOT NULL, created_at, name`
  )
  const findVisible = db.prepare<CategoryRow, { id: string; userId: string }>(
    'SELECT * FROM categories WHERE id = $id AND (user_id IS NULL OR user_id = $userId)'
  )
  const findByName = db.prepare<CategoryRow, { name: string; userId: string }>(
    `SELECT * FROM categories
     WHERE name = $name COLLATE NOCASE AND (user_id IS NULL OR user_id = $userId)`
  )
  const insert = db.prepare(
    `INSERT INTO categories (id, user_id, name, icon, color, created_at)
     VALUES ($id, $userId, $name, $icon, $color, $createdAt)`
  )
  const reassignExpenses = db.prepare(
    'UPDATE expenses SET category_id = $fallback WHERE category_id = $id AND user_id = $userId'
  )
  const remove = db.prepare('DELETE FROM categories WHERE id = $id AND user_id = $userId')

  app.get('/', (c) => {
    const rows = listVisible.all({ userId: c.get('userId') })
    return c.json({ data: rows.map(toCategory) })
  })

  app.post('/', async (c) => {
    const userId = c.get('userId')
    const input = parse(categorySchema, await readJson(c))
    if (findByName.get({ name: input.name, userId })) {
      throw new ApiError(409, 'CONFLICT', 'A category with this name already exists', {
        name: 'A category with this name already exists'
      })
    }
    const id = crypto.randomUUID()
    insert.run({ ...input, createdAt: new Date().toISOString(), id, userId })
    return c.json({ data: toCategory(findVisible.get({ id, userId }) as CategoryRow) }, 201)
  })

  /** Deleting a custom category keeps its expenses: they move to "Other". */
  app.delete('/:id', (c) => {
    const userId = c.get('userId')
    const id = c.req.param('id')
    const category = findVisible.get({ id, userId })
    if (!category) {
      throw new ApiError(404, 'NOT_FOUND', 'Category not found')
    }
    if (category.user_id === null) {
      throw new ApiError(403, 'FORBIDDEN', 'Default categories cannot be deleted')
    }
    let moved = 0
    db.transaction(() => {
      moved = reassignExpenses.run({ fallback: FALLBACK_CATEGORY_ID, id, userId }).changes
      remove.run({ id, userId })
    })()
    return c.json({ data: { id, movedExpenses: moved } })
  })

  return app
}
