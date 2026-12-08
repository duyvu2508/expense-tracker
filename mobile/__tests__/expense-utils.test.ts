import { toSearchParams, withoutExpense } from '@features/expenses/api'
import { DEFAULT_FILTERS, type Expense } from '@features/expenses/types'
import { buildExpenseRows, hasActiveFilters } from '@features/expenses/utils'

jest.mock('shared/utils/api', () => ({ api: jest.fn() }))
jest.mock('store/use-toast.store', () => ({ showToast: jest.fn() }))

const NOW = new Date(2026, 11, 7)

const expense = (id: string, date: string, amount: number): Expense => ({
  amount,
  category: {
    color: 'orange_500',
    icon: 'coffee',
    id: 'cat_food',
    isDefault: true,
    name: 'Food'
  },
  createdAt: '',
  date,
  id,
  location: null,
  notes: null,
  title: id,
  updatedAt: ''
})

describe('buildExpenseRows', () => {
  const list = [
    expense('a', '2026-12-07', 100),
    expense('b', '2026-12-07', 250),
    expense('c', '2026-12-05', 400)
  ]

  it('groups by day with a daily total when sorted by date', () => {
    const rows = buildExpenseRows(list, true, NOW)
    expect(
      rows.map((r) => (r.type === 'header' ? `${r.label}:${r.total}` : r.key))
    ).toEqual(['Today:350', 'a', 'b', 'Sat, 5 Dec:400', 'c'])
  })

  it('is a flat list for other sorts', () => {
    expect(
      buildExpenseRows(list, false, NOW).every((r) => r.type === 'expense')
    ).toBe(true)
  })
})

describe('filters', () => {
  it('detects active filters', () => {
    expect(hasActiveFilters(DEFAULT_FILTERS)).toBe(false)
    expect(hasActiveFilters({ ...DEFAULT_FILTERS, search: '  ' })).toBe(false)
    expect(hasActiveFilters({ ...DEFAULT_FILTERS, search: 'pho' })).toBe(true)
    expect(
      hasActiveFilters({ ...DEFAULT_FILTERS, categoryIds: ['cat_food'] })
    ).toBe(true)
    // Sorting alone does not hide anything.
    expect(hasActiveFilters({ ...DEFAULT_FILTERS, sort: 'highest' })).toBe(
      false
    )
  })

  it('maps UI filters to API query params', () => {
    expect(
      toSearchParams({
        categoryIds: ['cat_food', 'cat_transport'],
        range: 'all',
        search: ' pho ',
        sort: 'highest'
      })
    ).toEqual({
      categoryId: 'cat_food,cat_transport',
      from: undefined,
      order: 'desc',
      q: 'pho',
      sort: 'amount',
      to: undefined
    })
  })
})

describe('withoutExpense', () => {
  const lunch = expense('lunch', '2026-12-06', 2350)
  const coffee = expense('coffee', '2026-12-07', 650)
  const list = { data: [lunch, coffee], summary: { count: 2, total: 3000 } }

  it('removes the expense and its amount from a list that contains it', () => {
    expect(withoutExpense(list, coffee)).toEqual({
      data: [lunch],
      summary: { count: 1, total: 2350 }
    })
  })

  it('leaves a list that never contained it untouched', () => {
    const other = expense('bun-cha', '2026-12-07', 1250)
    expect(withoutExpense(list, other)).toBe(list)
  })

  it('handles a list that is not cached yet', () => {
    expect(withoutExpense(undefined, coffee)).toBeUndefined()
  })
})
