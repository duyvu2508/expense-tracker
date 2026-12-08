import {
  dateRangeFor,
  formatDayLabel,
  fromISODate,
  toISODate
} from 'shared/utils/date'

const NOW = new Date(2026, 11, 7, 15, 30) // 7 Dec 2026, local time

describe('ISO date helpers', () => {
  it('round-trips without a timezone shift', () => {
    expect(toISODate(fromISODate('2026-03-01'))).toBe('2026-03-01')
    expect(fromISODate('2026-03-01').getDate()).toBe(1)
  })
})

describe('formatDayLabel', () => {
  it('uses relative labels for recent days', () => {
    expect(formatDayLabel('2026-12-07', NOW)).toBe('Today')
    expect(formatDayLabel('2026-12-06', NOW)).toBe('Yesterday')
  })

  it('includes the year only for other years', () => {
    expect(formatDayLabel('2026-11-02', NOW)).toBe('Mon, 2 Nov')
    expect(formatDayLabel('2025-11-02', NOW)).toBe('2 Nov 2025')
  })
})

describe('dateRangeFor', () => {
  it.each([
    ['all', {}],
    ['thisMonth', { from: '2026-12-01', to: '2026-12-07' }],
    ['lastMonth', { from: '2026-11-01', to: '2026-11-30' }],
    ['last30', { from: '2026-11-08', to: '2026-12-07' }],
    ['thisYear', { from: '2026-01-01', to: '2026-12-07' }]
  ] as const)('%s', (preset, expected) => {
    expect(dateRangeFor(preset, NOW)).toEqual(expected)
  })
})
