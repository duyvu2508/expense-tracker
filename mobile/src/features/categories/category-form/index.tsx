import { useState } from 'react'
import { Pressable, StyleSheet } from 'react-native'

import { FormError } from '@components/ui/patterns/form-field/form-error'
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@components/ui/patterns/form-field/form-field.index'
import { FormInput } from '@components/ui/patterns/form-field/form-input'
import { ModalHeader } from '@components/ui/patterns/modal-header/modal-header.index'
import {
  SHEET_FOOTER_SPACE,
  SheetFooter
} from '@components/ui/patterns/sheet-footer/sheet-footer.index'
import { Block } from '@components/ui/primitives/block/block.index'
import { Button } from '@components/ui/primitives/button/button.index'
import { Row } from '@components/ui/primitives/row/row.index'
import { Typography } from '@components/ui/primitives/typography/typo.index'
import { zodResolver } from '@hookform/resolvers/zod'
import { Colors } from '@theme/colors'
import { CheckIcon } from 'phosphor-react-native'
import { useForm, useWatch } from 'react-hook-form'
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller'
import { SCREEN_PADDING } from 'shared/hooks/use-responsive'
import { applyServerErrors } from 'shared/utils/apply-server-errors'
import { useCreateCategory } from '../api'
import { CategoryBadge } from '../components/category-badge'
import {
  CATEGORY_NAME_MAX,
  type CategoryFormValues,
  categoryFormSchema
} from '../schemas'
import type { Category } from '../types'
import {
  CATEGORY_COLOR_KEYS,
  CATEGORY_ICON_KEYS,
  categoryColor,
  categoryIcon,
  categoryTint
} from '../visuals'

const SWATCH_SIZE = 34
const ICON_CELL = 44
const ICON_SIZE = 22
const PREVIEW_SIZE = 44
const CHECK_SIZE = 16

type CategoryFormProps = {
  /** Close the sheet without creating anything. */
  onClose: () => void
  onCreated: (category: Category) => void
}

/** Create a custom category. Shown in a floating sheet by `FormSheets`. */
export function CategoryForm({
  onClose,
  onCreated
}: Readonly<CategoryFormProps>): React.JSX.Element {
  const createCategory = useCreateCategory()
  const [formError, setFormError] = useState<string | null>(null)

  const form = useForm<CategoryFormValues>({
    defaultValues: {
      color: CATEGORY_COLOR_KEYS[0],
      icon: CATEGORY_ICON_KEYS[0],
      name: ''
    },
    mode: 'onTouched',
    resolver: zodResolver(categoryFormSchema)
  })
  const [name, icon, color] = useWatch({
    control: form.control,
    name: ['name', 'icon', 'color']
  })

  const onSubmit = form.handleSubmit((values) => {
    setFormError(null)
    createCategory.mutate(
      {
        color: values.color,
        icon: values.icon,
        name: values.name.trim()
      },
      {
        onError: (error) => {
          if (
            !applyServerErrors(error, form.setError, ['name', 'icon', 'color'])
          ) {
            setFormError(error.message)
          }
        },
        onSuccess: onCreated
      }
    )
  })

  return (
    <Block flex={true}>
      <ModalHeader onClose={onClose} title='New category' />
      <KeyboardAwareScrollView
        bottomOffset={SHEET_FOOTER_SPACE}
        contentContainerStyle={styles.content}
        keyboardDismissMode='interactive'
        keyboardShouldPersistTaps='handled'
      >
        <Row
          accessibilityLabel={`Preview: ${name || 'Category name'}`}
          accessible={true}
          align='center'
          gap={14}
          style={styles.preview}
        >
          <CategoryBadge category={{ color, icon }} size={PREVIEW_SIZE} />
          <Typography
            color={name.trim() ? 'textPrimary' : 'textMuted'}
            flex={true}
            fontToken='font.heading.medium'
            numberOfLines={1}
          >
            {name.trim() || 'Category name'}
          </Typography>
        </Row>

        <Form {...form}>
          <FormError message={formError} />
          <FormInput
            autoCapitalize='words'
            control={form.control}
            isRequired={true}
            label='Name'
            maxLength={CATEGORY_NAME_MAX}
            name='name'
            onSubmitEditing={onSubmit}
            placeholder='e.g. Pets, Education, Gym'
            returnKeyType='done'
          />

          <FormField
            control={form.control}
            name='color'
            render={({ field }) => (
              <FormItem gap='space.100'>
                <FormLabel>Color</FormLabel>
                <Row accessibilityRole='radiogroup' gap={10} wrap={true}>
                  {CATEGORY_COLOR_KEYS.map((c) => {
                    const selected = field.value === c
                    return (
                      <Pressable
                        accessibilityLabel={c.replace('_', ' ')}
                        accessibilityRole='radio'
                        accessibilityState={{ checked: selected }}
                        key={c}
                        onPress={() => field.onChange(c)}
                        style={[
                          styles.swatch,
                          { backgroundColor: categoryColor(c) },
                          selected && [
                            styles.swatchSelected,
                            { boxShadow: `0 0 0 2px ${categoryColor(c)}` }
                          ]
                        ]}
                      >
                        {selected ? (
                          <CheckIcon
                            color='#ffffff'
                            size={CHECK_SIZE}
                            weight='bold'
                          />
                        ) : null}
                      </Pressable>
                    )
                  })}
                </Row>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='icon'
            render={({ field }) => (
              <FormItem gap='space.100'>
                <FormLabel>Icon</FormLabel>
                <Row accessibilityRole='radiogroup' gap={8} wrap={true}>
                  {CATEGORY_ICON_KEYS.map((i) => {
                    const selected = field.value === i
                    const Glyph = categoryIcon(i)
                    return (
                      <Pressable
                        accessibilityLabel={i.replace(/-/g, ' ')}
                        accessibilityRole='radio'
                        accessibilityState={{ checked: selected }}
                        key={i}
                        onPress={() => field.onChange(i)}
                        style={[
                          styles.iconCell,
                          selected && {
                            backgroundColor: categoryTint(color),
                            borderColor: categoryColor(color)
                          }
                        ]}
                      >
                        <Glyph
                          color={
                            selected
                              ? categoryColor(color)
                              : Colors.textSecondary
                          }
                          size={ICON_SIZE}
                          weight={selected ? 'fill' : 'regular'}
                        />
                      </Pressable>
                    )
                  })}
                </Row>
                <FormMessage />
              </FormItem>
            )}
          />
        </Form>
      </KeyboardAwareScrollView>
      <SheetFooter>
        <Block flex={true}>
          <Button.Primary
            onPress={onSubmit}
            state={createCategory.isPending ? 'pending' : 'idle'}
            title='Create category'
            variant={{ size: 'lg' }}
          />
        </Block>
      </SheetFooter>
    </Block>
  )
}

const styles = StyleSheet.create({
  content: {
    gap: 20,
    paddingBottom: 24,
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: 12
  },
  iconCell: {
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderCurve: 'continuous',
    borderRadius: 12,
    borderWidth: 1,
    height: ICON_CELL,
    justifyContent: 'center',
    width: ICON_CELL
  },
  preview: {
    borderBottomColor: Colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingBottom: 20
  },
  swatch: {
    alignItems: 'center',
    borderCurve: 'continuous',
    borderRadius: 10,
    height: SWATCH_SIZE,
    justifyContent: 'center',
    width: SWATCH_SIZE
  },
  swatchSelected: {
    borderColor: Colors.background,
    borderWidth: 3
  }
})
