import { Signin } from '@features/auth/sign-in'
import { Signup } from '@features/auth/sign-up'
import { MainTabs } from '@navigation/scenes/bottom-tab-scenes'

/**
 * Common screens
 */
export const commonScreens = {}

/**
 * Screens when user logged in. The forms (expense, category) are floating sheets
 * opened from `store/use-form-sheets.store`, not routes.
 */
export const userScreens = {
  MainTabs
}

/**
 * Screens when user not logged in
 */
export const notLoggedInScreens = {
  Signin,
  Signup
}

/**
 * Modal
 */
export const notLoggedInModalSlides = {}
export const userModalSlides = {}
export const commonModalSlides = {}

/**
 * Dev screens
 */
export const devScreens = {}
