import { formatDayLabel } from 'shared/utils/date'
import type { Expense, ExpenseFilters } from './types'
import { DEFAULT_FILTERS } from './types'

export type ExpenseRow =
  | { type: 'header'; key: string; label: string; total: number }
  | { type: 'expense'; key: string; expense: Expense }

/**
 * Flattens expenses into list rows. When the list is sorted by date, a header with
 * the day's total is inserted before each day; other sorts are a plain list.
 */
export function buildExpenseRows(
  expenses: Expense[],
  groupByDate: boolean,
  now = new Date()
): ExpenseRow[] {
  if (!groupByDate) {
    return expenses.map((expense) => ({
      expense,
      key: expense.id,
      type: 'expense'
    }))
  }

  const rows: ExpenseRow[] = []
  let currentHeader: Extract<ExpenseRow, { type: 'header' }> | null = null
  for (const expense of expenses) {
    if (currentHeader?.key !== `h-${expense.date}`) {
      currentHeader = {
        key: `h-${expense.date}`,
        label: formatDayLabel(expense.date, now),
        total: 0,
        type: 'header'
      }
      rows.push(currentHeader)
    }
    currentHeader.total += expense.amount
    rows.push({ expense, key: expense.id, type: 'expense' })
  }
  return rows
}

export function hasActiveFilters(filters: ExpenseFilters): boolean {
  return (
    filters.search.trim() !== '' ||
    filters.categoryIds.length > 0 ||
    filters.range !== DEFAULT_FILTERS.range
  )
}
