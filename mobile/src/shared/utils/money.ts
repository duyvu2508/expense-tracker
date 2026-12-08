/** Largest amount the API accepts, in cents (= 1,000,000,000.00). */
export const MAX_AMOUNT_CENTS = 100_000_000_000
const CENTS_PER_UNIT = 100
const DECIMALS = 2
const MAX_INTEGER_DIGITS = 10

const currencyFormatter = new Intl.NumberFormat('en-US', {
  currency: 'USD',
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
  style: 'currency'
})

/** 123456 -> "$1,234.56" */
export function formatCents(cents: number): string {
  return currencyFormatter.format(cents / CENTS_PER_UNIT)
}

/**
 * Keeps what a user types into an amount field sane while they type:
 * digits only, a single decimal separator (`,` is accepted as `.`),
 * at most two decimals and no leading zeros ("007" -> "7").
 */
export function sanitizeAmountInput(text: string): string {
  const normalized = text.replace(/,/g, '.').replace(/[^\d.]/g, '')
  const [rawInt = '', ...rest] = normalized.split('.')
  const hasDot = normalized.includes('.')
  const decimals = rest.join('').slice(0, DECIMALS)
  const intPart = rawInt.replace(/^0+(?=\d)/, '').slice(0, MAX_INTEGER_DIGITS)
  if (!hasDot) {
    return intPart
  }
  return `${intPart || '0'}.${decimals}`
}

/** "12.5" -> 1250. Returns `null` for anything that is not a valid amount string. */
export function parseAmountToCents(text: string): number | null {
  const value = text.trim()
  if (!/^\d+(\.\d{0,2})?$/.test(value)) {
    return null
  }
  const [intPart = '0', decimals = ''] = value.split('.')
  return (
    Number(intPart) * CENTS_PER_UNIT + Number(decimals.padEnd(DECIMALS, '0'))
  )
}

/** 1250 -> "12.50", 1200 -> "12" (for pre-filling the edit form). */
export function centsToInput(cents: number): string {
  const int = Math.floor(cents / CENTS_PER_UNIT)
  const rest = cents % CENTS_PER_UNIT
  return rest === 0
    ? String(int)
    : `${int}.${String(rest).padStart(DECIMALS, '0')}`
}
