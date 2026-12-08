import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type ApiError, api } from 'shared/utils/api'
import { STALE } from 'shared/utils/helper'
import { showToast } from 'store/use-toast.store'
import type { Category, CategoryInput } from './types'

export const categoryKeys = {
  all: ['categories'] as const
}

export function useCategories() {
  return useQuery({
    queryFn: ({ signal }) =>
      api<{ data: Category[] }>({ signal, url: 'categories' }).then(
        (r) => r.data
      ),
    queryKey: categoryKeys.all,
    staleTime: STALE.MINUTES.FIVE
  })
}

export function useCreateCategory() {
  const queryClient = useQueryClient()
  return useMutation<Category, ApiError, CategoryInput>({
    mutationFn: (input) =>
      api<{ data: Category }>({
        data: input,
        method: 'post',
        url: 'categories'
      }).then((r) => r.data),
    onSuccess: (category) => {
      queryClient.setQueryData<Category[]>(categoryKeys.all, (old) =>
        old ? [...old, category] : [category]
      )
      showToast(`Category "${category.name}" created`, 'success')
    }
  })
}

export function useDeleteCategory() {
  const queryClient = useQueryClient()
  return useMutation<{ id: string; movedExpenses: number }, ApiError, Category>(
    {
      mutationFn: (category) =>
        api<{ data: { id: string; movedExpenses: number } }>({
          method: 'delete',
          url: `categories/${category.id}`
        }).then((r) => r.data),
      onError: (error) => showToast(error.message, 'error'),
      onSuccess: (result, category) => {
        queryClient.setQueryData<Category[]>(categoryKeys.all, (old) =>
          old?.filter((c) => c.id !== result.id)
        )
        // Expenses that used it now belong to "Other".
        if (result.movedExpenses > 0) {
          queryClient.invalidateQueries({ queryKey: ['expenses'] })
        }
        showToast(`Category "${category.name}" deleted`, 'success')
      }
    }
  )
}
