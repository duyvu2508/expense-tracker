import { signInSchema, signUpSchema } from '@features/auth/schemas'
import { expenseFormSchema, toExpensePayload } from '@features/expenses/schemas'
import { todayISO } from 'shared/utils/date'

const validExpense = {
  amount: '12.50',
  categoryId: 'cat_food',
  date: '2026-01-15',
  location: '  Hanoi  ',
  notes: '',
  title: ' Lunch '
}

const firstError = (result: {
  success: boolean
  error?: { issues: { message: string }[] }
}) => result.error?.issues[0]?.message

describe('expenseFormSchema', () => {
  it('accepts a valid expense and builds the API payload', () => {
    expect(toExpensePayload(validExpense)).toEqual({
      amount: 1250,
      categoryId: 'cat_food',
      date: '2026-01-15',
      location: 'Hanoi',
      notes: null,
      title: 'Lunch'
    })
  })

  it.each([
    ['empty amount', { amount: '' }, 'Amount is required'],
    ['zero amount', { amount: '0' }, 'Amount must be greater than 0'],
    ['three decimals', { amount: '1.234' }, 'Enter a valid amount, e.g. 12.50'],
    ['huge amount', { amount: '99999999999' }, 'Amount is too large'],
    ['blank title', { title: '   ' }, 'Title is required'],
    ['long title', { title: 'x'.repeat(81) }, 'At most 80 characters'],
    ['no category', { categoryId: '' }, 'Choose a category'],
    ['future date', { date: '2999-01-01' }, 'Date cannot be in the future'],
    ['long notes', { notes: 'x'.repeat(501) }, 'At most 500 characters']
  ])('rejects %s', (_, override, message) => {
    expect(
      firstError(expenseFormSchema.safeParse({ ...validExpense, ...override }))
    ).toBe(message)
  })

  it('accepts today', () => {
    expect(
      expenseFormSchema.safeParse({ ...validExpense, date: todayISO() }).success
    ).toBe(true)
  })
})

describe('auth schemas', () => {
  it('validates sign in', () => {
    expect(
      signInSchema.safeParse({ email: 'a@b.co', password: 'x' }).success
    ).toBe(true)
    expect(
      firstError(signInSchema.safeParse({ email: 'nope', password: 'x' }))
    ).toBe('Enter a valid email address')
  })

  const signUp = {
    confirmPassword: 'secret123',
    email: 'jane@example.com',
    name: 'Jane',
    password: 'secret123'
  }

  it('accepts a valid sign up', () => {
    expect(signUpSchema.safeParse(signUp).success).toBe(true)
  })

  it.each([
    [
      'short password',
      { confirmPassword: 'a1', password: 'a1' },
      'Password must be at least 8 characters'
    ],
    [
      'no number',
      { confirmPassword: 'abcdefgh', password: 'abcdefgh' },
      'Password must contain a number'
    ],
    ['mismatch', { confirmPassword: 'secret124' }, 'Passwords do not match'],
    ['blank name', { name: ' ' }, 'Name is required']
  ])('rejects %s', (_, override, message) => {
    expect(firstError(signUpSchema.safeParse({ ...signUp, ...override }))).toBe(
      message
    )
  })
})
