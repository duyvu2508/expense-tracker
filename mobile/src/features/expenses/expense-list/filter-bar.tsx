import { useState } from 'react'
import { ScrollView, StyleSheet } from 'react-native'

import { ActionSheet } from '@components/ui/patterns/action-sheet/action-sheet.index'
import { Block } from '@components/ui/primitives/block/block.index'
import { Chip } from '@components/ui/primitives/chip/chip.index'
import { Input } from '@components/ui/primitives/input/input.index'
import type { Category } from '@features/categories/types'
import { categoryColor } from '@features/categories/visuals'
import { Colors } from '@theme/colors'
import { MagnifyingGlassIcon } from 'phosphor-react-native'
import { DATE_RANGE_LABELS, type DateRangePreset } from 'shared/utils/date'
import { type ExpenseFilters, SORT_LABELS, type SortOption } from '../types'

const CHIP_ROW_HEIGHT = 40

// Explicit menu order (object keys are kept alphabetical by the linter).
const RANGE_ORDER: DateRangePreset[] = [
  'thisMonth',
  'lastMonth',
  'last30',
  'thisYear',
  'all'
]
const SORT_ORDER: SortOption[] = ['newest', 'oldest', 'highest', 'lowest']

const RANGE_OPTIONS = RANGE_ORDER.map((value) => ({
  label: DATE_RANGE_LABELS[value],
  value
}))
const SORT_OPTIONS = SORT_ORDER.map((value) => ({
  label: SORT_LABELS[value],
  value
}))

type FilterBarProps = {
  filters: ExpenseFilters
  searchText: string
  onSearchTextChange: (text: string) => void
  onChange: (patch: Partial<ExpenseFilters>) => void
  categories: Category[]
  /** The list's side padding: the chip row scrolls out to the screen edges. */
  bleed: number
}

export function FilterBar({
  filters,
  searchText,
  onSearchTextChange,
  onChange,
  categories,
  bleed
}: Readonly<FilterBarProps>) {
  const [sortOpen, setSortOpen] = useState(false)
  const [rangeOpen, setRangeOpen] = useState(false)

  const toggleCategory = (id: string) => {
    const selected = filters.categoryIds.includes(id)
    onChange({
      categoryIds: selected
        ? filters.categoryIds.filter((c) => c !== id)
        : [...filters.categoryIds, id]
    })
  }

  return (
    <Block gap='space.150'>
      <Input
        accessibilityLabel='Search expenses'
        clearable={true}
        leftIcon={
          <MagnifyingGlassIcon
            color={Colors.textMuted}
            size={18}
            weight='bold'
          />
        }
        onChangeText={onSearchTextChange}
        placeholder='Search title, notes, location'
        returnKeyType='search'
        value={searchText}
      />

      <ScrollView
        contentContainerStyle={[styles.chips, { paddingHorizontal: bleed }]}
        horizontal={true}
        keyboardShouldPersistTaps='handled'
        showsHorizontalScrollIndicator={false}
        style={[styles.chipRow, { marginHorizontal: -bleed }]}
      >
        <Chip
          accessibilityHint='Choose the period to show'
          caret={true}
          label={DATE_RANGE_LABELS[filters.range]}
          onPress={() => setRangeOpen(true)}
          selected={filters.range !== 'all'}
        />
        <Chip
          accessibilityHint='Choose how to sort expenses'
          caret={true}
          label={SORT_LABELS[filters.sort]}
          onPress={() => setSortOpen(true)}
          selected={filters.sort !== 'newest'}
        />
        <Block backgroundColor='border' style={styles.separator} />
        <Chip
          label='All'
          onPress={() => onChange({ categoryIds: [] })}
          selected={filters.categoryIds.length === 0}
        />
        {categories.map((category) => (
          <Chip
            key={category.id}
            label={category.name}
            onPress={() => toggleCategory(category.id)}
            selected={filters.categoryIds.includes(category.id)}
            swatch={categoryColor(category.color)}
          />
        ))}
      </ScrollView>

      <ActionSheet
        onClose={() => setSortOpen(false)}
        onSelect={(sort) => onChange({ sort })}
        options={SORT_OPTIONS}
        selected={filters.sort}
        title='Sort by'
        visible={sortOpen}
      />
      <ActionSheet
        onClose={() => setRangeOpen(false)}
        onSelect={(range) => onChange({ range })}
        options={RANGE_OPTIONS}
        selected={filters.range}
        title='Show expenses from'
        visible={rangeOpen}
      />
    </Block>
  )
}

const styles = StyleSheet.create({
  // An explicit height: inside the list header the horizontal ScrollView can otherwise
  // measure 0 tall, which leaves the chips visible but untappable on iOS.
  chipRow: {
    flexGrow: 0,
    height: CHIP_ROW_HEIGHT
  },
  chips: {
    alignItems: 'center',
    gap: 8
  },
  separator: {
    height: 24,
    width: 1
  }
})
