import type {
  EventMapBase,
  NavigationState,
  NavigatorScreenParams,
  ParamListBase,
  RouteConfig
} from '@react-navigation/native'
import type { NativeStackNavigationOptions } from '@react-navigation/native-stack'

export type BottomTabParamList = {
  Expenses: undefined
  Categories: undefined
  Profile: undefined
}

export type RootStackRoutes = {
  // Auth routes
  Signin: undefined
  Signup: undefined
  // Signed-in routes
  MainTabs: NavigatorScreenParams<BottomTabParamList> | undefined
}

declare global {
  // biome-ignore lint/style/noNamespace: React Navigation's documented way to type useNavigation() globally.
  namespace ReactNavigation {
    interface RootParamList extends RootStackRoutes {}
  }
}

export type RouteNames = keyof RootStackRoutes

export type NavigationParams<T extends RouteNames> =
  RootStackRoutes[T] extends undefined ? never : RootStackRoutes[T]

type ScreenOptions<T extends ParamListBase, K extends object> = {
  [screenName: string]: RouteConfig<
    T,
    keyof T,
    NavigationState,
    K,
    EventMapBase,
    unknown
  >['options']
}

export function createEnum<T extends { [P in keyof T]: P }>(o: T): T {
  return o
}

/** Per-screen options for the signed-out native stack. */
export const screenOptions: ScreenOptions<
  RootStackRoutes,
  NativeStackNavigationOptions
> = {}
