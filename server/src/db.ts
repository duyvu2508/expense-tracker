import { Database } from 'bun:sqlite'

/**
 * Predefined categories, shared by every user (user_id IS NULL).
 * Ids are stable so the mobile app and tests can rely on them.
 */
export const DEFAULT_CATEGORIES = [
  { id: 'cat_food', name: 'Food', icon: 'coffee', color: 'orange_500' },
  { id: 'cat_transport', name: 'Transportation', icon: 'truck', color: 'blue_500' },
  { id: 'cat_entertainment', name: 'Entertainment', icon: 'film', color: 'purple_500' },
  { id: 'cat_utilities', name: 'Utilities', icon: 'zap', color: 'yellow_600' },
  { id: 'cat_shopping', name: 'Shopping', icon: 'shopping-bag', color: 'pink_500' },
  { id: 'cat_health', name: 'Health', icon: 'heart', color: 'red_500' },
  { id: 'cat_other', name: 'Other', icon: 'grid', color: 'gray_500' }
] as const

export const FALLBACK_CATEGORY_ID = 'cat_other'

export function openDatabase(path = ':memory:'): Database {
  const db = new Database(path, { create: true, strict: true })
  db.exec('PRAGMA journal_mode = WAL;')
  db.exec('PRAGMA foreign_keys = ON;')
  migrate(db)
  seed(db)
  return db
}

function migrate(db: Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id            TEXT PRIMARY KEY,
      email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
      name          TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at    TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS categories (
      id         TEXT PRIMARY KEY,
      user_id    TEXT REFERENCES users(id) ON DELETE CASCADE,
      name       TEXT NOT NULL,
      icon       TEXT NOT NULL,
      color      TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_categories_user ON categories(user_id);

    CREATE TABLE IF NOT EXISTS expenses (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      category_id TEXT NOT NULL REFERENCES categories(id),
      title       TEXT NOT NULL,
      amount      INTEGER NOT NULL CHECK (amount > 0),
      date        TEXT NOT NULL,
      location    TEXT,
      notes       TEXT,
      created_at  TEXT NOT NULL,
      updated_at  TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_expenses_user_date ON expenses(user_id, date);
  `)
}

function seed(db: Database): void {
  const insert = db.prepare(
    `INSERT OR IGNORE INTO categories (id, user_id, name, icon, color, created_at)
     VALUES ($id, NULL, $name, $icon, $color, $createdAt)`
  )
  const now = new Date(0).toISOString()
  for (const c of DEFAULT_CATEGORIES) {
    insert.run({ ...c, createdAt: now })
  }
}
