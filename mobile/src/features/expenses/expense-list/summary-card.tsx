import { StyleSheet, View } from 'react-native'

import { Block } from '@components/ui/primitives/block/block.index'
import { Row } from '@components/ui/primitives/row/row.index'
import { Typography } from '@components/ui/primitives/typography/typo.index'
import { categoryColor } from '@features/categories/visuals'
import { Colors } from '@theme/colors'
import { TABULAR_NUMS } from '@theme/fonts'
import { formatCents } from 'shared/utils/money'
import type { Expense } from '../types'

const MAX_SEGMENTS = 4
const PERCENT = 100
const BAR_HEIGHT = 6
const SWATCH_SIZE = 8

type Segment = { key: string; label: string; color: string; total: number }

/** Spending per category, biggest first; the tail is folded into "Other". */
export function buildBreakdown(expenses: Expense[]): Segment[] {
  const byCategory = new Map<string, Segment>()
  for (const expense of expenses) {
    const { category } = expense
    const segment = byCategory.get(category.id) ?? {
      color: categoryColor(category.color),
      key: category.id,
      label: category.name,
      total: 0
    }
    segment.total += expense.amount
    byCategory.set(category.id, segment)
  }
  const sorted = [...byCategory.values()].sort((a, b) => b.total - a.total)
  if (sorted.length <= MAX_SEGMENTS) {
    return sorted
  }
  const head = sorted.slice(0, MAX_SEGMENTS - 1)
  const rest = sorted.slice(MAX_SEGMENTS - 1)
  return [
    ...head,
    {
      color: Colors.borderStrong,
      key: 'rest',
      label: `${rest.length} more`,
      total: rest.reduce((sum, s) => sum + s.total, 0)
    }
  ]
}

type SummaryCardProps = {
  total: number
  count: number
  periodLabel: string
  filtered: boolean
  expenses: Expense[]
}

/** Total for whatever the list shows, set as a big tabular figure with a category split. */
export function SummaryCard({
  total,
  count,
  periodLabel,
  filtered,
  expenses
}: Readonly<SummaryCardProps>) {
  const segments = total > 0 ? buildBreakdown(expenses) : []
  const share = (value: number) => Math.round((value / total) * PERCENT)

  return (
    <Block
      accessibilityLabel={`Total spent ${periodLabel}: ${formatCents(total)}, ${count} expenses`}
      accessible={true}
      gap='space.150'
      padding={{ bottom: 8, top: 4 }}
    >
      <Block gap='space.050'>
        <Typography
          color='textMuted'
          fontToken='font.body.small.bold'
          style={styles.eyebrow}
        >
          {filtered ? 'Filtered total' : 'Spent'} · {periodLabel}
        </Typography>
        <Row align='flex-end' gap={10}>
          <Typography
            adjustsFontSizeToFit={true}
            color='textPrimary'
            fontToken='font.metric.xlarge'
            numberOfLines={1}
            style={[styles.total, TABULAR_NUMS]}
          >
            {formatCents(total)}
          </Typography>
          <Typography
            color='textSecondary'
            fontToken='font.body.medium'
            style={styles.count}
          >
            {count} {count === 1 ? 'entry' : 'entries'}
          </Typography>
        </Row>
      </Block>

      {segments.length > 0 ? (
        <Block gap='space.100'>
          <View style={styles.bar}>
            {segments.map((s) => (
              <View
                key={s.key}
                style={{ backgroundColor: s.color, flex: s.total }}
              />
            ))}
          </View>
          <Row gap={14} style={styles.legend}>
            {segments.map((s) => (
              <Row align='center' gap={6} key={s.key}>
                <View style={[styles.swatch, { backgroundColor: s.color }]} />
                <Typography color='textSecondary' fontToken='font.body.small'>
                  {s.label}
                </Typography>
                <Typography
                  color='textPrimary'
                  fontToken='font.body.small.medium'
                  style={TABULAR_NUMS}
                >
                  {share(s.total)}%
                </Typography>
              </Row>
            ))}
          </Row>
        </Block>
      ) : null}
    </Block>
  )
}

const styles = StyleSheet.create({
  bar: {
    borderRadius: BAR_HEIGHT / 2,
    flexDirection: 'row',
    gap: 2,
    height: BAR_HEIGHT,
    overflow: 'hidden'
  },
  count: {
    marginBottom: 6
  },
  eyebrow: {
    letterSpacing: 0.8,
    textTransform: 'uppercase'
  },
  legend: {
    flexWrap: 'wrap',
    rowGap: 6
  },
  swatch: {
    borderRadius: SWATCH_SIZE / 2,
    height: SWATCH_SIZE,
    width: SWATCH_SIZE
  },
  total: {
    flexShrink: 1,
    letterSpacing: -1.2
  }
})
