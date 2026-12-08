import dayjs from 'dayjs'

/** Local calendar day as `YYYY-MM-DD` (what the API stores). */
export function toISODate(date: Date): string {
  return dayjs(date).format('YYYY-MM-DD')
}

/** `YYYY-MM-DD` -> local Date at midnight (avoids the UTC shift of `new Date('2026-01-01')`). */
export function fromISODate(value: string): Date {
  const [y, m, d] = value.split('-').map(Number)
  const [year = 1970, month = 1, day = 1] = [y, m, d]
  return new Date(year, month - 1, day)
}

export function todayISO(): string {
  return toISODate(new Date())
}

/** "Today", "Yesterday", "Mon, 5 Jan" or "5 Jan 2025" for other years. */
export function formatDayLabel(value: string, now = new Date()): string {
  const day = dayjs(fromISODate(value))
  const today = dayjs(now).startOf('day')
  if (day.isSame(today, 'day')) {
    return 'Today'
  }
  if (day.isSame(today.subtract(1, 'day'), 'day')) {
    return 'Yesterday'
  }
  return day.isSame(today, 'year')
    ? day.format('ddd, D MMM')
    : day.format('D MMM YYYY')
}

/** "5 Jan 2026" */
export function formatLongDate(value: string): string {
  return dayjs(fromISODate(value)).format('D MMM YYYY')
}

const LAST_30_DAYS = 30

export type DateRangePreset =
  | 'all'
  | 'thisMonth'
  | 'lastMonth'
  | 'last30'
  | 'thisYear'

export const DATE_RANGE_LABELS: Record<DateRangePreset, string> = {
  all: 'All time',
  last30: 'Last 30 days',
  lastMonth: 'Last month',
  thisMonth: 'This month',
  thisYear: 'This year'
}

export function dateRangeFor(
  preset: DateRangePreset,
  now = new Date()
): { from?: string; to?: string } {
  const today = dayjs(now)
  switch (preset) {
    case 'thisMonth':
      return {
        from: today.startOf('month').format('YYYY-MM-DD'),
        to: today.format('YYYY-MM-DD')
      }
    case 'lastMonth': {
      const last = today.subtract(1, 'month')
      return {
        from: last.startOf('month').format('YYYY-MM-DD'),
        to: last.endOf('month').format('YYYY-MM-DD')
      }
    }
    case 'last30':
      return {
        from: today.subtract(LAST_30_DAYS - 1, 'day').format('YYYY-MM-DD'),
        to: today.format('YYYY-MM-DD')
      }
    case 'thisYear':
      return {
        from: today.startOf('year').format('YYYY-MM-DD'),
        to: today.format('YYYY-MM-DD')
      }
    default:
      return {}
  }
}
