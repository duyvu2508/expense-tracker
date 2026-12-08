import type { TextInput } from 'react-native'

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@components/ui/patterns/form-field/form-field.index'
import { Input } from '@components/ui/primitives/input/input.index'
import type { InputProps } from '@components/ui/primitives/input/input.type'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'

type FormInputProps<T extends FieldValues> = Omit<
  InputProps,
  'value' | 'onChangeText' | 'onBlur' | 'error'
> & {
  control: Control<T>
  name: FieldPath<T>
  label: string
  isRequired?: boolean
  description?: string
  /** Transform text before it reaches the form (e.g. amount sanitising). */
  transform?: (text: string) => string
  inputRef?: React.Ref<TextInput>
}

/**
 * Label + Input + error message bound to react-hook-form, built from the
 * boilerplate's `FormField` primitives so every field looks and behaves the same.
 */
export function FormInput<T extends FieldValues>({
  control,
  name,
  label,
  isRequired,
  description,
  transform,
  inputRef,
  ...inputProps
}: FormInputProps<T>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormItem>
          <FormLabel isRequired={isRequired}>{label}</FormLabel>
          <FormControl>
            <Input
              accessibilityLabel={label}
              error={!!fieldState.error}
              focusColor='primary'
              onBlur={field.onBlur}
              onChangeText={(text) =>
                field.onChange(transform ? transform(text) : text)
              }
              ref={inputRef}
              value={field.value ?? ''}
              {...inputProps}
            />
          </FormControl>
          {fieldState.error ? (
            <FormMessage />
          ) : (
            <FormDescription>{description}</FormDescription>
          )}
        </FormItem>
      )}
    />
  )
}
