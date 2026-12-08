import { useRef, useState } from 'react'
import type { TextInput } from 'react-native'

import { FormError } from '@components/ui/patterns/form-field/form-error'
import { Form } from '@components/ui/patterns/form-field/form-field.index'
import { FormInput } from '@components/ui/patterns/form-field/form-input'
import { Button } from '@components/ui/primitives/button/button.index'
import { Row } from '@components/ui/primitives/row/row.index'
import { TextLink } from '@components/ui/primitives/text-link/text-link.index'
import { Typography } from '@components/ui/primitives/typography/typo.index'
import { zodResolver } from '@hookform/resolvers/zod'
import { goBack } from '@navigation/config/navigation-services'
import { useForm } from 'react-hook-form'
import { applyServerErrors } from 'shared/utils/apply-server-errors'
import { useSignUp } from '../api'
import { AuthLayout } from '../components/auth-layout'
import { type SignUpValues, signUpSchema } from '../schemas'

export function Signup(): React.JSX.Element {
  const form = useForm<SignUpValues>({
    defaultValues: { confirmPassword: '', email: '', name: '', password: '' },
    mode: 'onTouched',
    resolver: zodResolver(signUpSchema)
  })
  const signUpMutation = useSignUp()
  const [formError, setFormError] = useState<string | null>(null)
  const emailRef = useRef<TextInput>(null)
  const passwordRef = useRef<TextInput>(null)
  const confirmRef = useRef<TextInput>(null)

  const onSubmit = form.handleSubmit((values) => {
    setFormError(null)
    signUpMutation.mutate(values, {
      onError: (error) => {
        if (
          !applyServerErrors(error, form.setError, [
            'name',
            'email',
            'password'
          ])
        ) {
          setFormError(error.message)
        }
      }
    })
  })

  return (
    <AuthLayout
      footer={
        <Row align='center' gap={6}>
          <Typography color='textSecondary' fontToken='font.body.large'>
            Already have an account?
          </Typography>
          <TextLink fontToken='font.body.large.bold' onPress={goBack}>
            Sign in
          </TextLink>
        </Row>
      }
      subtitle='Track every expense in one place.'
      title='Create account'
    >
      <Form {...form}>
        <FormError message={formError} />
        <FormInput
          autoComplete='name'
          control={form.control}
          label='Name'
          name='name'
          onSubmitEditing={() => emailRef.current?.focus()}
          placeholder='Jane Doe'
          returnKeyType='next'
          submitBehavior='submit'
          textContentType='name'
        />
        <FormInput
          autoComplete='email'
          control={form.control}
          inputMode='email'
          inputRef={emailRef}
          keyboardType='email-address'
          label='Email'
          name='email'
          onSubmitEditing={() => passwordRef.current?.focus()}
          placeholder='you@example.com'
          returnKeyType='next'
          submitBehavior='submit'
          textContentType='emailAddress'
        />
        <FormInput
          autoComplete='new-password'
          control={form.control}
          description='At least 8 characters, with a letter and a number'
          inputRef={passwordRef}
          label='Password'
          name='password'
          onSubmitEditing={() => confirmRef.current?.focus()}
          placeholder='Create a password'
          returnKeyType='next'
          secureTextEntry={true}
          submitBehavior='submit'
          textContentType='newPassword'
        />
        <FormInput
          autoComplete='new-password'
          control={form.control}
          inputRef={confirmRef}
          label='Confirm password'
          name='confirmPassword'
          onSubmitEditing={onSubmit}
          placeholder='Repeat your password'
          returnKeyType='go'
          secureTextEntry={true}
          textContentType='newPassword'
        />
        <Button.Primary
          onPress={onSubmit}
          state={signUpMutation.isPending ? 'pending' : 'idle'}
          title='Create account'
          variant={{ size: 'lg' }}
        />
      </Form>
    </AuthLayout>
  )
}
