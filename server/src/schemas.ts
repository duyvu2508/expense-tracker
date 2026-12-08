import { z } from 'zod'

/** Largest amount accepted, in cents (= 1,000,000,000.00). */
export const MAX_AMOUNT_CENTS = 100_000_000_000

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

const trimmed = (max: number) => z.string().trim().max(max)

const optionalText = (max: number) =>
  trimmed(max)
    .optional()
    .nullable()
    .transform((v) => (v ? v : null))

export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email('Invalid email address')).pipe(z.string().max(254)),
  name: trimmed(60).min(1, 'Name is required'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password is too long')
    .regex(/[A-Za-z]/, 'Password must contain a letter')
    .regex(/\d/, 'Password must contain a number')
})

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1, 'Email is required'),
  password: z.string().min(1, 'Password is required')
})

/** `YYYY-MM-DD`, a real calendar day, not later than tomorrow (UTC; covers every timezone). */
export const isoDate = z
  .string()
  .regex(ISO_DATE, 'Date must be in YYYY-MM-DD format')
  .refine((value) => {
    const d = new Date(`${value}T00:00:00Z`)
    return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(value)
  }, 'Invalid date')

export const expenseSchema = z.object({
  amount: z
    .number('Amount must be a number')
    .int('Amount must be in cents')
    .positive('Amount must be greater than 0')
    .max(MAX_AMOUNT_CENTS, 'Amount is too large'),
  categoryId: z.string().min(1, 'Category is required'),
  date: isoDate.refine((value) => {
    const tomorrow = new Date()
    tomorrow.setUTCDate(tomorrow.getUTCDate() + 1)
    return value <= tomorrow.toISOString().slice(0, 10)
  }, 'Date cannot be in the future'),
  location: optionalText(120),
  notes: optionalText(500),
  title: trimmed(80).min(1, 'Title is required')
})

export const categorySchema = z.object({
  color: z.string().regex(/^[a-zA-Z]+_\d{2,3}$/, 'Invalid color'),
  icon: z.string().trim().min(1, 'Icon is required').max(40),
  name: trimmed(30).min(1, 'Name is required')
})

export const SORT_FIELDS = ['date', 'amount', 'title'] as const

export const expenseQuerySchema = z.object({
  categoryId: z
    .string()
    .optional()
    .transform((v) => (v ? v.split(',').filter(Boolean) : [])),
  from: isoDate.optional(),
  order: z.enum(['asc', 'desc']).default('desc'),
  q: z.string().trim().max(80).optional(),
  sort: z.enum(SORT_FIELDS).default('date'),
  to: isoDate.optional()
})

export type ExpenseInput = z.infer<typeof expenseSchema>
export type CategoryInput = z.infer<typeof categorySchema>
export type ExpenseQuery = z.infer<typeof expenseQuerySchema>
