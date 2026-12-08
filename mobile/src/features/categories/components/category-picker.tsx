import { StyleSheet } from 'react-native'

import { Chip } from '@components/ui/primitives/chip/chip.index'
import { Row } from '@components/ui/primitives/row/row.index'
import { Skeleton } from '@components/ui/primitives/skeleton/skeleton.index'
import { TextLink } from '@components/ui/primitives/text-link/text-link.index'
import { Typography } from '@components/ui/primitives/typography/typo.index'
import { PlusIcon } from 'phosphor-react-native'
import type { Category } from '../types'
import { categoryColor } from '../visuals'

const SKELETON_COUNT = 4
const SKELETON_WIDTH = 96
const CHIP_HEIGHT = 34

type CategoryPickerProps = {
  categories: Category[] | undefined
  isLoading: boolean
  isError: boolean
  onRetry: () => void
  value: string
  onChange: (id: string) => void
  onCreateNew: () => void
}

/** Wrapping grid of category chips plus a "New" chip to create a custom one. */
export function CategoryPicker({
  categories,
  isLoading,
  isError,
  onRetry,
  value,
  onChange,
  onCreateNew
}: Readonly<CategoryPickerProps>) {
  if (isLoading) {
    return (
      <Row gap={8} wrap={true}>
        {Array.from({ length: SKELETON_COUNT }, (_, i) => `sk-${i}`).map(
          (key) => (
            <Skeleton
              key={key}
              radius={8}
              size={{ height: CHIP_HEIGHT, width: SKELETON_WIDTH }}
            />
          )
        )}
      </Row>
    )
  }

  if (isError) {
    return (
      <Row align='center' gap={6} style={styles.retry}>
        <Typography color='danger'>Couldn't load categories.</Typography>
        <TextLink onPress={onRetry}>Retry</TextLink>
      </Row>
    )
  }

  return (
    <Row accessibilityRole='radiogroup' gap={8} wrap={true}>
      {categories?.map((category) => (
        <Chip
          key={category.id}
          label={category.name}
          onPress={() => onChange(category.id)}
          selected={value === category.id}
          swatch={categoryColor(category.color)}
        />
      ))}
      <Chip
        accessibilityHint='Create a custom category'
        icon={PlusIcon}
        label='New'
        onPress={onCreateNew}
      />
    </Row>
  )
}

const styles = StyleSheet.create({
  retry: {
    paddingVertical: 8
  }
})
