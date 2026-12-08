import { Alert, RefreshControl, ScrollView, StyleSheet } from 'react-native'

import { EmptyView } from '@components/ui/patterns/empty-view/empty-view.index'
import { IconButton } from '@components/ui/patterns/icon-button/icon-button.index'
import {
  GROUP_ROW_PADDING,
  InsetGroup
} from '@components/ui/patterns/inset-group/inset-group.index'
import { PageHeader } from '@components/ui/patterns/page-header/page-header.index'
import { Block } from '@components/ui/primitives/block/block.index'
import { Button } from '@components/ui/primitives/button/button.index'
import { Row } from '@components/ui/primitives/row/row.index'
import { Skeleton } from '@components/ui/primitives/skeleton/skeleton.index'
import { Typography } from '@components/ui/primitives/typography/typo.index'
import { Colors } from '@theme/colors'
import { PlusIcon, TrashIcon, WarningCircleIcon } from 'phosphor-react-native'
import { CONTENT_MAX_WIDTH, useResponsive } from 'shared/hooks/use-responsive'
import { openCategoryForm } from 'store/use-form-sheets.store'
import { useCategories, useDeleteCategory } from '../api'
import { CategoryBadge } from '../components/category-badge'
import type { Category } from '../types'

const SKELETON_ROWS = 6
const ROW_HEIGHT = 56
const SKELETON_HEIGHT = 44
const DELETE_SIZE = 36
const BADGE_SIZE = 34
const ROW_GAP = 12
const SEPARATOR_INSET = GROUP_ROW_PADDING + BADGE_SIZE + ROW_GAP

function CategoryRow({
  category,
  onDelete
}: Readonly<{ category: Category; onDelete?: (c: Category) => void }>) {
  return (
    <Row align='center' gap={ROW_GAP} style={styles.row}>
      <CategoryBadge category={category} size={BADGE_SIZE} />
      <Typography
        color='textPrimary'
        flex={true}
        fontToken='font.body.large.medium'
        numberOfLines={1}
      >
        {category.name}
      </Typography>
      {onDelete ? (
        <IconButton
          accessibilityLabel={`Delete ${category.name}`}
          color={Colors.textMuted}
          icon={TrashIcon}
          onPress={() => onDelete(category)}
          size={DELETE_SIZE}
          variant='plain'
          weight='regular'
        />
      ) : null}
    </Row>
  )
}

export function CategoryList(): React.JSX.Element {
  const { sidePadding } = useResponsive()
  const categoriesQuery = useCategories()
  const deleteCategory = useDeleteCategory()

  const horizontal = sidePadding(CONTENT_MAX_WIDTH)
  const defaults = categoriesQuery.data?.filter((c) => c.isDefault) ?? []
  const custom = categoriesQuery.data?.filter((c) => !c.isDefault) ?? []
  const openNew = () => openCategoryForm()

  const confirmDelete = (category: Category) =>
    Alert.alert(
      `Delete "${category.name}"?`,
      'Expenses in this category will be moved to "Other".',
      [
        { style: 'cancel', text: 'Cancel' },
        {
          onPress: () => deleteCategory.mutate(category),
          style: 'destructive',
          text: 'Delete'
        }
      ]
    )

  const renderBody = () => {
    if (categoriesQuery.isPending) {
      return (
        <Block gap='space.100' padding={{ top: 16 }}>
          {Array.from({ length: SKELETON_ROWS }, (_, i) => `sk-${i}`).map(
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
    if (categoriesQuery.isError) {
      return (
        <EmptyView
          action={
            <Button.Bordered
              onPress={() => categoriesQuery.refetch()}
              style={styles.action}
              title='Try again'
            />
          }
          description={categoriesQuery.error.message}
          icon={WarningCircleIcon}
          title="Couldn't load categories"
          tone='danger'
        />
      )
    }
    return (
      <Block gap='space.300'>
        {custom.length === 0 ? (
          <InsetGroup title='Yours'>
            <Block gap='space.150' style={styles.emptyCustom}>
              <Typography color='textSecondary' fontToken='font.body.large'>
                Add your own categories for the things the defaults don't cover.
              </Typography>
              <Block alignSelf='flex-start'>
                <Button.Bordered
                  onPress={openNew}
                  style={styles.action}
                  title='New category'
                />
              </Block>
            </Block>
          </InsetGroup>
        ) : (
          <InsetGroup
            separatorInset={SEPARATOR_INSET}
            title='Yours'
            trailing={String(custom.length)}
          >
            {custom.map((c) => (
              <CategoryRow category={c} key={c.id} onDelete={confirmDelete} />
            ))}
          </InsetGroup>
        )}
        <InsetGroup
          separatorInset={SEPARATOR_INSET}
          title='Built in'
          trailing={String(defaults.length)}
        >
          {defaults.map((c) => (
            <CategoryRow category={c} key={c.id} />
          ))}
        </InsetGroup>
      </Block>
    )
  }

  return (
    <Block backgroundColor='background' flex={true}>
      <PageHeader
        right={
          <IconButton
            accessibilityLabel='New category'
            icon={PlusIcon}
            onPress={openNew}
            variant='primary'
          />
        }
        title='Categories'
      />
      <ScrollView
        contentContainerStyle={{
          paddingBottom: 32,
          paddingHorizontal: horizontal,
          paddingTop: 8
        }}
        // iOS: the glass tab bar floats over the content; keep the end reachable above it.
        contentInsetAdjustmentBehavior='automatic'
        refreshControl={
          <RefreshControl
            colors={[Colors.primary]}
            onRefresh={() => categoriesQuery.refetch()}
            refreshing={categoriesQuery.isRefetching}
            tintColor={Colors.primary}
          />
        }
      >
        {renderBody()}
      </ScrollView>
    </Block>
  )
}

const styles = StyleSheet.create({
  action: {
    paddingHorizontal: 20,
    width: 'auto'
  },
  emptyCustom: {
    padding: GROUP_ROW_PADDING
  },
  row: {
    minHeight: ROW_HEIGHT,
    paddingLeft: GROUP_ROW_PADDING,
    paddingRight: 6,
    paddingVertical: 10
  }
})
