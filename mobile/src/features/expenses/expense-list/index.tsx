import { useState } from 'react'
import { Alert, RefreshControl, StyleSheet } from 'react-native'

import { EmptyView } from '@components/ui/patterns/empty-view/empty-view.index'
import { IconButton } from '@components/ui/patterns/icon-button/icon-button.index'
import { GROUP_ROW_PADDING } from '@components/ui/patterns/inset-group/inset-group.index'
import { PageHeader } from '@components/ui/patterns/page-header/page-header.index'
import { Block } from '@components/ui/primitives/block/block.index'
import { Button } from '@components/ui/primitives/button/button.index'
import { Row } from '@components/ui/primitives/row/row.index'
import { Skeleton } from '@components/ui/primitives/skeleton/skeleton.index'
import { Typography } from '@components/ui/primitives/typography/typo.index'
import { useCategories } from '@features/categories/api'
import { FlashList } from '@shopify/flash-list'
import { Colors } from '@theme/colors'
import { TABULAR_NUMS } from '@theme/fonts'
import dayjs from 'dayjs'
import {
  MagnifyingGlassIcon,
  PlusIcon,
  ReceiptIcon,
  WarningCircleIcon
} from 'phosphor-react-native'
import { useDebounce } from 'shared/hooks/use-debounce'
import { CONTENT_MAX_WIDTH, useResponsive } from 'shared/hooks/use-responsive'
import { DATE_RANGE_LABELS } from 'shared/utils/date'
import { formatCents } from 'shared/utils/money'
import { openExpenseForm } from 'store/use-form-sheets.store'
import { useDeleteExpense, useExpenses } from '../api'
import { DEFAULT_FILTERS, type Expense, type ExpenseFilters } from '../types'
import { buildExpenseRows, type ExpenseRow, hasActiveFilters } from '../utils'
import { ExpenseItem } from './expense-item'
import { FilterBar } from './filter-bar'
import { SummaryCard } from './summary-card'

const SEARCH_DEBOUNCE_MS = 300
const SKELETON_ROWS = 5
const SKELETON_HEIGHT = 52
const LIST_BOTTOM_SPACE = 32

function confirmDelete(expense: Expense, onConfirm: () => void) {
  Alert.alert(
    'Delete expense?',
    `"${expense.title}" (${formatCents(expense.amount)}) will be permanently removed.`,
    [
      { style: 'cancel', text: 'Cancel' },
      { onPress: onConfirm, style: 'destructive', text: 'Delete' }
    ]
  )
}

function ListSkeleton() {
  return (
    <Block gap='space.100'>
      {Array.from({ length: SKELETON_ROWS }, (_, i) => `skeleton-${i}`).map(
        (key) => (
          <Skeleton
            key={key}
            radius={10}
            size={{ height: SKELETON_HEIGHT, width: '100%' }}
          />
        )
      )}
    </Block>
  )
}

export function ExpenseList(): React.JSX.Element {
  const { sidePadding } = useResponsive()
  const [searchText, setSearchText] = useState('')
  const [filters, setFilters] = useState<ExpenseFilters>(DEFAULT_FILTERS)
  const search = useDebounce(searchText, { wait: SEARCH_DEBOUNCE_MS })
  const activeFilters: ExpenseFilters = { ...filters, search }

  const expensesQuery = useExpenses(activeFilters)
  const categoriesQuery = useCategories()
  const deleteExpense = useDeleteExpense()

  const filtered = hasActiveFilters(activeFilters)
  const expenses = expensesQuery.data?.data ?? []
  const rows = buildExpenseRows(
    expenses,
    activeFilters.sort === 'newest' || activeFilters.sort === 'oldest'
  )

  const updateFilters = (patch: Partial<ExpenseFilters>) =>
    setFilters((f) => ({ ...f, ...patch }))
  const clearFilters = () => {
    setSearchText('')
    setFilters(DEFAULT_FILTERS)
  }
  const openExpense = (expense: Expense) => openExpenseForm(expense.id)
  const addExpense = () => openExpenseForm()
  const requestDelete = (expense: Expense) =>
    confirmDelete(expense, () => deleteExpense.mutate(expense))

  const renderEmpty = () => {
    if (expensesQuery.isPending) {
      return <ListSkeleton />
    }
    if (expensesQuery.isError) {
      return (
        <EmptyView
          action={
            <Button.Bordered
              onPress={() => expensesQuery.refetch()}
              style={styles.emptyAction}
              title='Try again'
            />
          }
          description={expensesQuery.error.message}
          icon={WarningCircleIcon}
          title="Couldn't load expenses"
          tone='danger'
        />
      )
    }
    if (filtered) {
      return (
        <EmptyView
          action={
            <Button.Bordered
              onPress={clearFilters}
              style={styles.emptyAction}
              title='Clear filters'
            />
          }
          description='Try a different search, category or period.'
          icon={MagnifyingGlassIcon}
          title='Nothing matches'
        />
      )
    }
    return (
      <EmptyView
        action={
          <Button.Primary
            onPress={addExpense}
            style={styles.emptyAction}
            title='Add an expense'
          />
        }
        description='Log what you spend and it will show up here, grouped by day.'
        icon={ReceiptIcon}
        title='No expenses yet'
      />
    )
  }

  const renderRow = ({ item, index }: { item: ExpenseRow; index: number }) => {
    if (item.type === 'header') {
      return (
        <Row
          align='center'
          between={true}
          padding={{ bottom: 8, horizontal: GROUP_ROW_PADDING, top: 22 }}
        >
          <Typography
            accessibilityRole='header'
            color='textMuted'
            fontToken='font.body.small.bold'
            style={styles.dayLabel}
          >
            {item.label}
          </Typography>
          <Typography
            color='textMuted'
            fontToken='font.body.small.medium'
            style={TABULAR_NUMS}
          >
            {formatCents(item.total)}
          </Typography>
        </Row>
      )
    }
    return (
      <ExpenseItem
        expense={item.expense}
        first={rows[index - 1]?.type !== 'expense'}
        last={rows[index + 1]?.type !== 'expense'}
        onDelete={requestDelete}
        onPress={openExpense}
      />
    )
  }

  const horizontalPadding = sidePadding(CONTENT_MAX_WIDTH)

  return (
    <Block backgroundColor='background' flex={true}>
      <PageHeader
        eyebrow={dayjs().format('dddd, D MMMM')}
        right={
          <IconButton
            accessibilityLabel='Add expense'
            icon={PlusIcon}
            onPress={addExpense}
            variant='primary'
          />
        }
        title='Expenses'
      />
      <FlashList
        contentContainerStyle={{
          paddingBottom: LIST_BOTTOM_SPACE,
          paddingHorizontal: horizontalPadding
        }}
        // iOS: the glass tab bar floats over the content; keep the end reachable above it.
        contentInsetAdjustmentBehavior='automatic'
        data={rows}
        getItemType={(item) => item.type}
        keyboardDismissMode='on-drag'
        keyboardShouldPersistTaps='handled'
        keyExtractor={(item) => item.key}
        ListEmptyComponent={
          <Block padding={{ top: 16 }}>{renderEmpty()}</Block>
        }
        ListHeaderComponent={
          <Block gap='space.200' padding={{ bottom: 8, top: 4 }}>
            <SummaryCard
              count={expensesQuery.data?.summary.count ?? 0}
              expenses={expenses}
              filtered={filtered}
              periodLabel={DATE_RANGE_LABELS[filters.range]}
              total={expensesQuery.data?.summary.total ?? 0}
            />
            <FilterBar
              bleed={horizontalPadding}
              categories={categoriesQuery.data ?? []}
              filters={filters}
              onChange={updateFilters}
              onSearchTextChange={setSearchText}
              searchText={searchText}
            />
          </Block>
        }
        // FlashList keeps the row you were looking at in view when the data changes;
        // after a new sort or filter the list should start from the top instead.
        maintainVisibleContentPosition={{ disabled: true }}
        refreshControl={
          <RefreshControl
            colors={[Colors.primary]}
            onRefresh={() => {
              expensesQuery.refetch()
              categoriesQuery.refetch()
            }}
            refreshing={
              expensesQuery.isRefetching && !expensesQuery.isPlaceholderData
            }
            tintColor={Colors.primary}
          />
        }
        renderItem={renderRow}
        showsVerticalScrollIndicator={false}
      />
    </Block>
  )
}

const styles = StyleSheet.create({
  dayLabel: {
    letterSpacing: 0.8,
    textTransform: 'uppercase'
  },
  emptyAction: {
    marginTop: 4,
    paddingHorizontal: 20,
    width: 'auto'
  }
})
