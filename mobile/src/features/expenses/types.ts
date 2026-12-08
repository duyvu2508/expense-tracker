import type { Category } from '@features/categories/types'
import type { DateRangePreset } from 'shared/utils/date'

export type Expense = {
  id: string
  title: string
  /** In cents. */
  amount: number
  /** `YYYY-MM-DD` */
  date: string
  location: string | null
  notes: string | null
  category: Category
  createdAt: string
  updatedAt: string
}

export type ExpensePayload = {
  title: string
  amount: number
  date: string
  categoryId: string
  location: string | null
  notes: string | null
}

export type SortOption = 'newest' | 'oldest' | 'highest' | 'lowest'

export const SORT_LABELS: Record<SortOption, string> = {
  highest: 'Highest amount',
  lowest: 'Lowest amount',
  newest: 'Newest first',
  oldest: 'Oldest first'
}

export const SORT_PARAMS: Record<
  SortOption,
  { sort: 'date' | 'amount'; order: 'asc' | 'desc' }
> = {
  highest: { order: 'desc', sort: 'amount' },
  lowest: { order: 'asc', sort: 'amount' },
  newest: { order: 'desc', sort: 'date' },
  oldest: { order: 'asc', sort: 'date' }
}

export type ExpenseFilters = {
  search: string
  categoryIds: string[]
  range: DateRangePreset
  sort: SortOption
}

export const DEFAULT_FILTERS: ExpenseFilters = {
  categoryIds: [],
  range: 'all',
  search: '',
  sort: 'newest'
}

export type ExpenseListResponse = {
  data: Expense[]
  summary: { count: number; total: number }
}
