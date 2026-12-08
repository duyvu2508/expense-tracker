import { createEnum } from './type'

/**
 * Route names. Kept apart from `routes.ts` (which imports every screen) so that
 * navigation helpers can use them without creating an import cycle.
 */
export const ROUTES = createEnum({
  MainTabs: 'MainTabs',
  Signin: 'Signin',
  Signup: 'Signup'
})
