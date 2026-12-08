import {
  centsToInput,
  formatCents,
  parseAmountToCents,
  sanitizeAmountInput
} from 'shared/utils/money'

describe('sanitizeAmountInput', () => {
  it.each([
    ['12', '12'],
    ['12.5', '12.5'],
    ['12,5', '12.5'],
    ['12.567', '12.56'],
    ['1.2.3', '1.23'],
    ['abc12', '12'],
    ['-5', '5'],
    ['007', '7'],
    ['.5', '0.5'],
    ['', '']
  ])('%p -> %p', (input, expected) => {
    expect(sanitizeAmountInput(input)).toBe(expected)
  })
})

describe('parseAmountToCents', () => {
  it.each([
    ['12', 1200],
    ['12.5', 1250],
    ['12.05', 1205],
    ['0.01', 1],
    ['12.', 1200]
  ])('%p -> %p', (input, expected) => {
    expect(parseAmountToCents(input)).toBe(expected)
  })

  it.each(['', 'abc', '1.234', '-1', '1,5'])('rejects %p', (input) => {
    expect(parseAmountToCents(input)).toBeNull()
  })

  it('avoids floating point errors', () => {
    // 0.1 + 0.2 style bugs would give 29 or 1.0000000000000002
    expect(parseAmountToCents('0.29')).toBe(29)
    expect(parseAmountToCents('1.10')).toBe(110)
  })
})

describe('centsToInput / formatCents', () => {
  it('round-trips with parseAmountToCents', () => {
    for (const cents of [1, 99, 100, 1205, 123_456]) {
      expect(parseAmountToCents(centsToInput(cents))).toBe(cents)
    }
  })

  it('formats as currency', () => {
    expect(formatCents(123_456)).toBe('$1,234.56')
    expect(formatCents(5)).toBe('$0.05')
  })
})
