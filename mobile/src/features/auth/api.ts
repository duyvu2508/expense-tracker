import { useMutation } from '@tanstack/react-query'
import { type ApiError, api } from 'shared/utils/api'
import { signIn, type User } from 'store/use-auth.store'
import type { SignInValues, SignUpValues } from './schemas'

type AuthResponse = { token: string; user: User }

export function useSignIn() {
  return useMutation<AuthResponse, ApiError, SignInValues>({
    mutationFn: (values) =>
      api<AuthResponse>({ data: values, method: 'post', url: 'auth/login' }),
    onSuccess: ({ token, user }) => signIn(token, user)
  })
}

export function useSignUp() {
  return useMutation<AuthResponse, ApiError, SignUpValues>({
    mutationFn: ({ name, email, password }) =>
      api<AuthResponse>({
        data: { email, name, password },
        method: 'post',
        url: 'auth/register'
      }),
    onSuccess: ({ token, user }) => signIn(token, user)
  })
}

export function fetchMe() {
  return api<{ user: User }>({ url: 'auth/me' }).then((r) => r.user)
}
