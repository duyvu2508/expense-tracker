import type { LinkingOptions } from '@react-navigation/native'

export const linking: LinkingOptions<ReactNavigation.RootParamList> = {
  config: {
    screens: {
      MainTabs: {
        screens: {
          Categories: 'categories',
          Expenses: 'expenses',
          Profile: 'profile'
        }
      },
      Signin: 'login',
      Signup: 'register'
    }
  },
  prefixes: ['expensetracker://']
}
