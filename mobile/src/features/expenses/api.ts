import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient
} from '@tanstack/react-query'
import { type ApiError, api } from 'shared/utils/api'
import { dateRangeFor } from 'shared/utils/date'
import { showToast } from 'store/use-toast.store'
import {
  type Expense,
  type ExpenseFilters,
  type ExpenseListResponse,
  type ExpensePayload,
  SORT_PARAMS
} from './types'

export const expenseKeys = {
  all: ['expenses'] as const,
  detail: (id: string) => ['expenses', 'detail', id] as const,
  list: (filters: ExpenseFilters) => ['expenses', 'list', filters] as const
}

export function toSearchParams(filters: ExpenseFilters) {
  const { from, to } = dateRangeFor(filters.range)
  const { sort, order } = SORT_PARAMS[filters.sort]
  return {
    categoryId: filters.categoryIds.join(','),
    from,
    order,
    q: filters.search.trim(),
    sort,
    to
  }
}

export function useExpenses(filters: ExpenseFilters) {
  return useQuery({
    // Keep showing the previous results while a new filter loads: no flashing skeletons.
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) =>
      api<ExpenseListResponse>({
        searchParams: toSearchParams(filters),
        signal,
        url: 'expenses'
      }),
    queryKey: expenseKeys.list(filters),
    // The app-wide default skips refetching on mount. A list that a save or delete
    // marked stale while its screen wasn't showing (e.g. Profile's "this month") must
    // refresh when it shows again, or it keeps the old totals.
    refetchOnMount: true
  })
}

/**
 * A cached list with a deleted expense taken out. Lists that don't contain it (other
 * filters, or a cache older than the expense) are returned unchanged, so their totals
 * aren't reduced by an amount they never included.
 */
export function withoutExpense(
  list: ExpenseListResponse | undefined,
  expense: Pick<Expense, 'id' | 'amount'>
): ExpenseListResponse | undefined {
  if (!list?.data.some((e) => e.id === expense.id)) {
    return list
  }
  return {
    data: list.data.filter((e) => e.id !== expense.id),
    summary: {
      count: list.summary.count - 1,
      total: list.summary.total - expense.amount
    }
  }
}

export function useExpense(id: string | undefined) {
  const queryClient = useQueryClient()
  return useQuery({
    enabled: !!id,
    // Seed from any list already in the cache so the edit form opens instantly.
    initialData: () => {
      const lists = queryClient.getQueriesData<ExpenseListResponse>({
        queryKey: ['expenses', 'list']
      })
      for (const [, list] of lists) {
        const found = list?.data.find((e) => e.id === id)
        if (found) {
          return found
        }
      }
      return undefined
    },
    queryFn: ({ signal }) =>
      api<{ data: Expense }>({ signal, url: `expenses/${id}` }).then(
        (r) => r.data
      ),
    queryKey: expenseKeys.detail(id ?? '')
  })
}

export function useSaveExpense(id?: string) {
  const queryClient = useQueryClient()
  return useMutation<Expense, ApiError, ExpensePayload>({
    mutationFn: (payload) =>
      api<{ data: Expense }>({
        data: payload,
        method: id ? 'put' : 'post',
        url: id ? `expenses/${id}` : 'expenses'
      }).then((r) => r.data),
    onSuccess: (expense) => {
      queryClient.setQueryData(expenseKeys.detail(expense.id), expense)
      queryClient.invalidateQueries({ queryKey: ['expenses', 'list'] })
      showToast(id ? 'Expense updated' : 'Expense added', 'success')
    }
  })
}

export function useDeleteExpense() {
  const queryClient = useQueryClient()
  return useMutation<unknown, ApiError, Expense>({
    mutationFn: (expense) =>
      api({ method: 'delete', url: `expenses/${expense.id}` }),
    onError: (error) => showToast(error.message, 'error'),
    onSuccess: (_, expense) => {
      // Take it out of the cached lists right away, then refetch them from the server.
      queryClient.setQueriesData<ExpenseListResponse>(
        { queryKey: ['expenses', 'list'] },
        (old) => withoutExpense(old, expense)
      )
      queryClient.removeQueries({ queryKey: expenseKeys.detail(expense.id) })
      queryClient.invalidateQueries({ queryKey: ['expenses', 'list'] })
      showToast(`"${expense.title}" deleted`, 'success')
    }
  })
}
