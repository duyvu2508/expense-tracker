import { useRef } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

import {
  GROUP_ROW_PADDING,
  GroupSeparator,
  groupRowStyle
} from '@components/ui/patterns/inset-group/inset-group.index'
import { Block } from '@components/ui/primitives/block/block.index'
import { Typography } from '@components/ui/primitives/typography/typo.index'
import { CategoryBadge } from '@features/categories/components/category-badge'
import { Colors } from '@theme/colors'
import { TABULAR_NUMS } from '@theme/fonts'
import { TrashIcon } from 'phosphor-react-native'
import ReanimatedSwipeable, {
  type SwipeableMethods
} from 'react-native-gesture-handler/ReanimatedSwipeable'
import { formatCents } from 'shared/utils/money'
import type { Expense } from '../types'

const DELETE_ACTION_WIDTH = 84
const DELETE_ICON_SIZE = 20
const BADGE_SIZE = 36
const ROW_GAP = 12
const SEPARATOR_INSET = GROUP_ROW_PADDING + BADGE_SIZE + ROW_GAP

type ExpenseItemProps = {
  expense: Expense
  onPress: (expense: Expense) => void
  onDelete: (expense: Expense) => void
  /** Position in its day's group: the first and last rows round the group's corners. */
  first: boolean
  last: boolean
}

/** One ledger line: badge, title + meta, amount. Swipe left to reveal Delete. */
export function ExpenseItem({
  expense,
  onPress,
  onDelete,
  first,
  last
}: Readonly<ExpenseItemProps>) {
  const swipeableRef = useRef<SwipeableMethods>(null)
  const meta = [expense.category.name, expense.location]
    .filter(Boolean)
    .join(' · ')

  return (
    <View style={groupRowStyle(first, last)}>
      <ReanimatedSwipeable
        friction={2}
        overshootRight={false}
        ref={swipeableRef}
        renderRightActions={() => (
          <Pressable
            accessibilityLabel={`Delete ${expense.title}`}
            accessibilityRole='button'
            onPress={() => {
              swipeableRef.current?.close()
              onDelete(expense)
            }}
            style={styles.deleteAction}
          >
            <TrashIcon color='#ffffff' size={DELETE_ICON_SIZE} weight='bold' />
            <Typography color='white' fontToken='font.body.small.medium'>
              Delete
            </Typography>
          </Pressable>
        )}
        rightThreshold={DELETE_ACTION_WIDTH / 2}
      >
        <Pressable
          accessibilityActions={[{ label: 'Delete', name: 'delete' }]}
          accessibilityHint='Opens the expense to edit it'
          accessibilityLabel={`${expense.title}, ${formatCents(expense.amount)}, ${meta}`}
          accessibilityRole='button'
          onAccessibilityAction={(event) => {
            if (event.nativeEvent.actionName === 'delete') {
              onDelete(expense)
            }
          }}
          onPress={() => onPress(expense)}
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        >
          <CategoryBadge category={expense.category} size={BADGE_SIZE} />
          <Block flex={true} gap='space.025'>
            <Typography
              color='textPrimary'
              fontToken='font.body.large.medium'
              numberOfLines={1}
            >
              {expense.title}
            </Typography>
            <Typography
              color='textMuted'
              fontToken='font.body.small'
              numberOfLines={1}
            >
              {meta}
            </Typography>
          </Block>
          <Typography
            color='textPrimary'
            fontToken='font.body.large.medium'
            style={TABULAR_NUMS}
          >
            {formatCents(expense.amount)}
          </Typography>
        </Pressable>
      </ReanimatedSwipeable>
      {last ? null : <GroupSeparator inset={SEPARATOR_INSET} />}
    </View>
  )
}

const styles = StyleSheet.create({
  deleteAction: {
    alignItems: 'center',
    backgroundColor: Colors.danger,
    gap: 2,
    justifyContent: 'center',
    width: DELETE_ACTION_WIDTH
  },
  pressed: {
    backgroundColor: Colors.surfaceSunken
  },
  row: {
    alignItems: 'center',
    backgroundColor: Colors.surface,
    flexDirection: 'row',
    gap: ROW_GAP,
    minHeight: 64,
    paddingHorizontal: GROUP_ROW_PADDING,
    paddingVertical: 12
  }
})
