import { useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  type TextInput
} from 'react-native'

import { EmptyView } from '@components/ui/patterns/empty-view/empty-view.index'
import { FormError } from '@components/ui/patterns/form-field/form-error'
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@components/ui/patterns/form-field/form-field.index'
import { FormInput } from '@components/ui/patterns/form-field/form-input'
import { IconButton } from '@components/ui/patterns/icon-button/icon-button.index'
import { ModalHeader } from '@components/ui/patterns/modal-header/modal-header.index'
import {
  SHEET_FOOTER_SPACE,
  SheetFooter
} from '@components/ui/patterns/sheet-footer/sheet-footer.index'
import { Block } from '@components/ui/primitives/block/block.index'
import { Button } from '@components/ui/primitives/button/button.index'
import { useCategories } from '@features/categories/api'
import { CategoryPicker } from '@features/categories/components/category-picker'
import { zodResolver } from '@hookform/resolvers/zod'
import { Colors } from '@theme/colors'
import { getEmbeddedFontFamily, TABULAR_NUMS } from '@theme/fonts'
import {
  CrosshairSimpleIcon,
  CurrencyDollarIcon,
  MapPinIcon,
  TrashIcon,
  WarningCircleIcon
} from 'phosphor-react-native'
import { useForm } from 'react-hook-form'
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller'
import { SCREEN_PADDING } from 'shared/hooks/use-responsive'
import { applyServerErrors } from 'shared/utils/apply-server-errors'
import { todayISO } from 'shared/utils/date'
import {
  centsToInput,
  formatCents,
  sanitizeAmountInput
} from 'shared/utils/money'
import { useDeleteExpense, useExpense, useSaveExpense } from '../api'
import {
  type ExpenseFormValues,
  expenseFormSchema,
  LOCATION_MAX,
  NOTES_MAX,
  TITLE_MAX,
  toExpensePayload
} from '../schemas'
import type { Expense } from '../types'
import { DateField } from './date-field'
import { useCurrentLocation } from './use-current-location'

const FALLBACK_CATEGORY_ID = 'cat_food'
const NOTES_HEIGHT = 110
const LOCATE_ICON_SIZE = 18
const FOOTER_BUTTON_HEIGHT = 52
/**
 * The keyboard-aware scroll keeps the caret clear of the footer, but Notes is a tall
 * box whose caret starts at its top. While it's focused ask for a lot more room; the
 * scroll stops at the end of the form, so this just shows the whole box and its hint.
 */
const NOTES_BOTTOM_OFFSET = SHEET_FOOTER_SPACE + NOTES_HEIGHT

const SERVER_FIELDS = [
  'title',
  'amount',
  'date',
  'categoryId',
  'location',
  'notes'
] as const

function toFormValues(expense?: Expense): ExpenseFormValues {
  return {
    amount: expense ? centsToInput(expense.amount) : '',
    categoryId: expense?.category.id ?? FALLBACK_CATEGORY_ID,
    date: expense?.date ?? todayISO(),
    location: expense?.location ?? '',
    notes: expense?.notes ?? '',
    title: expense?.title ?? ''
  }
}

export type ExpenseFormProps = {
  /** Omit to create a new expense. */
  expenseId?: string
  /** A category created from this form ("New"); it gets selected. */
  newCategoryId?: string
  /** Close the sheet (after saving, deleting or discarding). */
  onClose: () => void
  /** Open the "New category" sheet on top of this one. */
  onCreateCategory: () => void
  /** Reports unsaved changes, so the sheet can refuse to be swiped away. */
  onDirtyChange: (dirty: boolean) => void
}

/** Add or edit an expense. Shown in a floating sheet by `FormSheets`. */
export function ExpenseForm({
  expenseId,
  ...props
}: Readonly<ExpenseFormProps>): React.JSX.Element {
  const isEdit = !!expenseId
  const expenseQuery = useExpense(expenseId)

  if (isEdit && !expenseQuery.data) {
    return (
      <Block flex={true}>
        <ModalHeader onClose={props.onClose} title='Edit expense' />
        <Block flex={true} justify='center' padding={24}>
          {expenseQuery.isError ? (
            <EmptyView
              action={
                <Button.Bordered
                  onPress={() => expenseQuery.refetch()}
                  style={styles.retry}
                  title='Try again'
                />
              }
              description={expenseQuery.error.message}
              icon={WarningCircleIcon}
              title="Couldn't load this expense"
              tone='danger'
            />
          ) : (
            <ActivityIndicator color={Colors.primary} />
          )}
        </Block>
      </Block>
    )
  }

  return <ExpenseFormContent expense={expenseQuery.data} {...props} />
}

function ExpenseFormContent({
  expense,
  newCategoryId,
  onClose,
  onCreateCategory,
  onDirtyChange
}: Readonly<Omit<ExpenseFormProps, 'expenseId'> & { expense?: Expense }>) {
  const isEdit = !!expense

  const form = useForm<ExpenseFormValues>({
    defaultValues: toFormValues(expense),
    mode: 'onTouched',
    resolver: zodResolver(expenseFormSchema)
  })
  const categoriesQuery = useCategories()
  const saveExpense = useSaveExpense(expense?.id)
  const deleteExpense = useDeleteExpense()
  const [formError, setFormError] = useState<string | null>(null)
  const [notesFocused, setNotesFocused] = useState(false)

  const amountRef = useRef<TextInput>(null)
  const locationRef = useRef<TextInput>(null)
  const notesRef = useRef<TextInput>(null)

  const { isLocating, locate } = useCurrentLocation((text) =>
    form.setValue('location', text.slice(0, LOCATION_MAX), {
      shouldDirty: true,
      shouldValidate: true
    })
  )

  // Coming back from "New category": select the category that was just created.
  useEffect(() => {
    if (newCategoryId) {
      form.setValue('categoryId', newCategoryId, {
        shouldDirty: true,
        shouldValidate: true
      })
    }
  }, [newCategoryId, form])

  const { isDirty } = form.formState

  // With unsaved changes the sheet can't be swiped or tapped away; the close button
  // asks first. (A native swipe can't be vetoed once it has happened.)
  useEffect(() => {
    onDirtyChange(isDirty)
  }, [onDirtyChange, isDirty])

  const leave = onClose

  const requestClose = () => {
    if (!isDirty) {
      leave()
      return
    }
    Alert.alert(
      'Discard changes?',
      'Your changes to this expense will be lost.',
      [
        { style: 'cancel', text: 'Keep editing' },
        { onPress: leave, style: 'destructive', text: 'Discard' }
      ]
    )
  }

  const onSubmit = form.handleSubmit((values) => {
    setFormError(null)
    saveExpense.mutate(toExpensePayload(values), {
      onError: (error) => {
        if (!applyServerErrors(error, form.setError, SERVER_FIELDS)) {
          setFormError(error.message)
        }
      },
      onSuccess: leave
    })
  })

  const onDelete = () => {
    if (!expense) {
      return
    }
    Alert.alert(
      'Delete expense?',
      `"${expense.title}" (${formatCents(expense.amount)}) will be permanently removed.`,
      [
        { style: 'cancel', text: 'Cancel' },
        {
          onPress: () => deleteExpense.mutate(expense, { onSuccess: leave }),
          style: 'destructive',
          text: 'Delete'
        }
      ]
    )
  }

  return (
    <Block flex={true}>
      <ModalHeader
        onClose={requestClose}
        title={isEdit ? 'Edit expense' : 'New expense'}
      />
      <KeyboardAwareScrollView
        bottomOffset={notesFocused ? NOTES_BOTTOM_OFFSET : SHEET_FOOTER_SPACE}
        contentContainerStyle={styles.content}
        keyboardDismissMode='interactive'
        keyboardShouldPersistTaps='handled'
      >
        <Form {...form}>
          <FormError message={formError} />

          <FormInput
            control={form.control}
            description='e.g. 12.50'
            inputRef={amountRef}
            inputStyle={styles.amountInput}
            isRequired={true}
            keyboardType='decimal-pad'
            label='Amount (USD)'
            leftIcon={
              <CurrencyDollarIcon
                color={Colors.textMuted}
                size={20}
                weight='bold'
              />
            }
            name='amount'
            placeholder='0.00'
            transform={sanitizeAmountInput}
          />

          <FormInput
            autoCapitalize='sentences'
            control={form.control}
            isRequired={true}
            label='Title'
            maxLength={TITLE_MAX}
            name='title'
            onSubmitEditing={() => locationRef.current?.focus()}
            placeholder='What did you spend on?'
            returnKeyType='next'
            submitBehavior='submit'
          />

          <FormField
            control={form.control}
            name='date'
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel isRequired={true}>Date</FormLabel>
                <DateField
                  accessibilityLabel='Date'
                  error={!!fieldState.error}
                  onChange={field.onChange}
                  value={field.value}
                />
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='categoryId'
            render={({ field }) => (
              <FormItem gap='space.100'>
                <FormLabel isRequired={true}>Category</FormLabel>
                <CategoryPicker
                  categories={categoriesQuery.data}
                  isError={categoriesQuery.isError}
                  isLoading={categoriesQuery.isPending}
                  onChange={field.onChange}
                  onCreateNew={onCreateCategory}
                  onRetry={() => categoriesQuery.refetch()}
                  value={field.value}
                />
                <FormMessage />
              </FormItem>
            )}
          />

          <FormInput
            control={form.control}
            inputRef={locationRef}
            label='Location'
            leftIcon={
              <MapPinIcon color={Colors.textMuted} size={LOCATE_ICON_SIZE} />
            }
            maxLength={LOCATION_MAX}
            name='location'
            onSubmitEditing={() => notesRef.current?.focus()}
            placeholder='Where? (optional)'
            returnKeyType='next'
            rightIcon={
              isLocating ? (
                <ActivityIndicator color={Colors.primary} size='small' />
              ) : (
                <Pressable
                  accessibilityLabel='Use my current location'
                  accessibilityRole='button'
                  hitSlop={10}
                  onPress={locate}
                >
                  <CrosshairSimpleIcon
                    color={Colors.primary}
                    size={20}
                    weight='bold'
                  />
                </Pressable>
              )
            }
            submitBehavior='submit'
          />

          <FormInput
            autoCapitalize='sentences'
            control={form.control}
            description={`Optional · up to ${NOTES_MAX} characters`}
            inputRef={notesRef}
            inputStyle={styles.notesInput}
            label='Notes'
            maxLength={NOTES_MAX}
            multiline={true}
            name='notes'
            onEndEditing={() => setNotesFocused(false)}
            onFocus={() => setNotesFocused(true)}
            placeholder='Anything worth remembering'
            style={styles.notesContainer}
          />
        </Form>
      </KeyboardAwareScrollView>
      <SheetFooter>
        {isEdit ? (
          <IconButton
            accessibilityLabel='Delete expense'
            color={Colors.danger}
            disabled={deleteExpense.isPending}
            icon={TrashIcon}
            onPress={onDelete}
            size={FOOTER_BUTTON_HEIGHT}
          />
        ) : null}
        <Block flex={true}>
          <Button.Primary
            onPress={onSubmit}
            state={saveExpense.isPending ? 'pending' : 'idle'}
            title={isEdit ? 'Save changes' : 'Add expense'}
            variant={{ size: 'lg' }}
          />
        </Block>
      </SheetFooter>
    </Block>
  )
}

const styles = StyleSheet.create({
  amountInput: {
    fontFamily: getEmbeddedFontFamily('DMSans_600SemiBold'),
    fontSize: 22,
    ...TABULAR_NUMS
  },
  content: {
    gap: 20,
    paddingBottom: 24,
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: 12
  },
  notesContainer: {
    alignItems: 'flex-start',
    height: NOTES_HEIGHT,
    paddingVertical: 10
  },
  notesInput: {
    textAlignVertical: 'top'
  },
  retry: {
    paddingHorizontal: 20,
    width: 'auto'
  }
})
