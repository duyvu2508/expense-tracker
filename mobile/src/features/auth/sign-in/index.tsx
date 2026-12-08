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
import { navigate } from '@navigation/config/navigation-services'
import { useForm } from 'react-hook-form'
import { applyServerErrors } from 'shared/utils/apply-server-errors'
import { useSignIn } from '../api'
import { AuthLayout } from '../components/auth-layout'
import { type SignInValues, signInSchema } from '../schemas'

export function Signin(): React.JSX.Element {
  const form = useForm<SignInValues>({
    defaultValues: { email: '', password: '' },
    mode: 'onTouched',
    resolver: zodResolver(signInSchema)
  })
  const signInMutation = useSignIn()
  const [formError, setFormError] = useState<string | null>(null)
  const passwordRef = useRef<TextInput>(null)

  const onSubmit = form.handleSubmit((values) => {
    setFormError(null)
    signInMutation.mutate(values, {
      onError: (error) => {
        if (!applyServerErrors(error, form.setError, ['email', 'password'])) {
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
            Don't have an account?
          </Typography>
          <TextLink
            fontToken='font.body.large.bold'
            onPress={() => navigate('Signup')}
          >
            Sign up
          </TextLink>
        </Row>
      }
      subtitle='Pick up where you left off.'
      title='Sign in'
    >
      <Form {...form}>
        <FormError message={formError} />
        <FormInput
          autoComplete='email'
          control={form.control}
          inputMode='email'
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
          autoComplete='current-password'
          control={form.control}
          inputRef={passwordRef}
          label='Password'
          name='password'
          onSubmitEditing={onSubmit}
          placeholder='Your password'
          returnKeyType='go'
          secureTextEntry={true}
          textContentType='password'
        />
        <Button.Primary
          onPress={onSubmit}
          state={signInMutation.isPending ? 'pending' : 'idle'}
          title='Sign in'
          variant={{ size: 'lg' }}
        />
      </Form>
    </AuthLayout>
  )
}
