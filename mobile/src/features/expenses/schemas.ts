import { todayISO } from 'shared/utils/date'
import { MAX_AMOUNT_CENTS, parseAmountToCents } from 'shared/utils/money'
import { z } from 'zod'
import type { ExpensePayload } from './types'

export const TITLE_MAX = 80
export const LOCATION_MAX = 120
export const NOTES_MAX = 500

export const expenseFormSchema = z.object({
  /** Kept as the raw text the user typed; converted to cents on submit. */
  amount: z
    .string()
    .trim()
    .min(1, 'Amount is required')
    .refine(
      (v) => parseAmountToCents(v) !== null,
      'Enter a valid amount, e.g. 12.50'
    )
    .refine(
      (v) => (parseAmountToCents(v) ?? 0) > 0,
      'Amount must be greater than 0'
    )
    .refine(
      (v) => (parseAmountToCents(v) ?? 0) <= MAX_AMOUNT_CENTS,
      'Amount is too large'
    ),
  categoryId: z.string().min(1, 'Choose a category'),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a date')
    .refine((v) => v <= todayISO(), 'Date cannot be in the future'),
  location: z
    .string()
    .trim()
    .max(LOCATION_MAX, `At most ${LOCATION_MAX} characters`),
  notes: z.string().trim().max(NOTES_MAX, `At most ${NOTES_MAX} characters`),
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .max(TITLE_MAX, `At most ${TITLE_MAX} characters`)
})

export type ExpenseFormValues = z.input<typeof expenseFormSchema>

export function toExpensePayload(values: ExpenseFormValues): ExpensePayload {
  const parsed = expenseFormSchema.parse(values)
  return {
    amount: parseAmountToCents(parsed.amount) ?? 0,
    categoryId: parsed.categoryId,
    date: parsed.date,
    location: parsed.location || null,
    notes: parsed.notes || null,
    title: parsed.title
  }
}
