import { Platform } from 'react-native'

import { useSessionCheck } from '@features/auth/use-session-check'
import { CategoryList } from '@features/categories/category-list'
import { ExpenseList } from '@features/expenses/expense-list'
import { FormSheets } from '@features/form-sheets'
import { Profile } from '@features/profile'
import type { BottomTabParamList } from '@navigation/config/type'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createNativeBottomTabNavigator } from '@react-navigation/bottom-tabs/unstable'
import { Colors } from '@theme/colors'
import { getEmbeddedFontFamily } from '@theme/fonts'
import {
  type Icon,
  ReceiptIcon,
  SquaresFourIcon,
  UserCircleIcon
} from 'phosphor-react-native'

type TabName = keyof BottomTabParamList

const TAB_ICON_SIZE = 24
const TAB_LABEL_SIZE = 11
const TAB_LABEL_STYLE = {
  fontFamily: getEmbeddedFontFamily('DMSans_500Medium'),
  fontSize: TAB_LABEL_SIZE
}

/**
 * iOS: the system tab bar (UITabBarController), which iOS 26 draws as Liquid Glass
 * floating over the content. Its items take SF Symbols (outline, filled when selected).
 */
const NativeTab = createNativeBottomTabNavigator<BottomTabParamList>()

const SF_SYMBOLS = {
  Categories: { filled: 'square.grid.2x2.fill', outline: 'square.grid.2x2' },
  Expenses: {
    filled: 'list.bullet.rectangle.portrait.fill',
    outline: 'list.bullet.rectangle.portrait'
  },
  Profile: { filled: 'person.crop.circle.fill', outline: 'person.crop.circle' }
} as const satisfies Record<TabName, { filled: string; outline: string }>

function NativeTabs() {
  return (
    <NativeTab.Navigator
      screenOptions={({ route }) => {
        const symbols = SF_SYMBOLS[route.name]
        return {
          tabBarActiveTintColor: Colors.primary,
          tabBarIcon: ({ focused }) => ({
            name: focused ? symbols.filled : symbols.outline,
            type: 'sfSymbol'
          }),
          tabBarInactiveTintColor: Colors.textMuted,
          tabBarLabelStyle: TAB_LABEL_STYLE
        }
      }}
    >
      <NativeTab.Screen component={ExpenseList} name='Expenses' />
      <NativeTab.Screen component={CategoryList} name='Categories' />
      <NativeTab.Screen component={Profile} name='Profile' />
    </NativeTab.Navigator>
  )
}

/** Android: a flat tab bar in the app's own style (Material has no glass). */
const Tab = createBottomTabNavigator<BottomTabParamList>()

const TAB_ICONS: Record<TabName, Icon> = {
  Categories: SquaresFourIcon,
  Expenses: ReceiptIcon,
  Profile: UserCircleIcon
}

function JsTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => {
        const TabIcon = TAB_ICONS[route.name]
        return {
          headerShown: false,
          sceneStyle: { backgroundColor: Colors.background },
          tabBarActiveTintColor: Colors.primary,
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              color={color}
              size={TAB_ICON_SIZE}
              weight={focused ? 'fill' : 'regular'}
            />
          ),
          tabBarInactiveTintColor: Colors.textMuted,
          tabBarLabelStyle: TAB_LABEL_STYLE,
          tabBarStyle: {
            backgroundColor: Colors.background,
            borderTopColor: Colors.border,
            elevation: 0
          }
        }
      }}
    >
      <Tab.Screen component={ExpenseList} name='Expenses' />
      <Tab.Screen component={CategoryList} name='Categories' />
      <Tab.Screen component={Profile} name='Profile' />
    </Tab.Navigator>
  )
}

export function MainTabs(): React.JSX.Element {
  useSessionCheck()

  return (
    <>
      {Platform.OS === 'ios' ? <NativeTabs /> : <JsTabs />}
      <FormSheets />
    </>
  )
}
