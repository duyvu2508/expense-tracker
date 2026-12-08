import { z } from 'zod'

const PASSWORD_MIN = 8
const PASSWORD_MAX = 128
const NAME_MAX = 60

const email = z
  .string()
  .trim()
  .min(1, 'Email is required')
  .pipe(z.email('Enter a valid email address'))

export const signInSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required')
})

/** Mirrors the server rules so most mistakes are caught before a request is made. */
export const signUpSchema = z
  .object({
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    email,
    name: z
      .string()
      .trim()
      .min(1, 'Name is required')
      .max(NAME_MAX, `Name must be at most ${NAME_MAX} characters`),
    password: z
      .string()
      .min(PASSWORD_MIN, `Password must be at least ${PASSWORD_MIN} characters`)
      .max(PASSWORD_MAX, 'Password is too long')
      .regex(/[A-Za-z]/, 'Password must contain a letter')
      .regex(/\d/, 'Password must contain a number')
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  })

export type SignInValues = z.infer<typeof signInSchema>
export type SignUpValues = z.infer<typeof signUpSchema>
