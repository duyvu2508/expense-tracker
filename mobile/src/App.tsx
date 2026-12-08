import { GestureHandlerRootView } from 'react-native-gesture-handler'

import { useEffect } from 'react'

import * as Font from 'expo-font'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { OfflineBanner } from '@components/ui/patterns/offline-banner/offline-banner.index'
import { Toaster } from '@components/ui/patterns/toaster/toaster.index'
import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
  DMSans_700Bold
} from '@expo-google-fonts/dm-sans'
import { MainNavigation } from '@navigation/scenes'
import { useMMKVDevTools } from '@rozenite/mmkv-plugin'
import { useNetworkActivityDevTools } from '@rozenite/network-activity-plugin'
import { useTanStackQueryDevTools } from '@rozenite/tanstack-query-plugin'
import { QueryClientProvider } from '@tanstack/react-query'
import { Icons } from 'assets/icons'
import { I18nProvider } from 'locale/i18n-provider'
import { KeyboardProvider } from 'react-native-keyboard-controller'
import {
  initialWindowMetrics,
  SafeAreaProvider
} from 'react-native-safe-area-context'
import { useExpoUpdate } from 'shared/hooks/use-expo-updates'
import { appLanguageStorage } from 'shared/utils/persisted-state'
import { queryClient } from 'shared/utils/query-client'
import { restoreSession } from 'store/use-auth.store'

SplashScreen.preventAutoHideAsync().catch(() => {
  // already hidden (fast refresh)
})

/** Restore the session and load the fonts before the first frame is shown. */
async function bootstrap() {
  try {
    await Promise.all([
      restoreSession(),
      Font.loadAsync({
        ...Icons.feather.font,
        DMSans_400Regular,
        DMSans_500Medium,
        DMSans_600SemiBold,
        DMSans_700Bold
      })
    ])
  } catch (error) {
    console.warn('[bootstrap]', error)
  } finally {
    await SplashScreen.hideAsync().catch(() => undefined)
  }
}

export function App(): React.JSX.Element {
  useExpoUpdate()
  useTanStackQueryDevTools(queryClient)
  useNetworkActivityDevTools()
  useMMKVDevTools({ storages: { language: appLanguageStorage } })

  useEffect(() => {
    bootstrap()
  }, [])

  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <KeyboardProvider>
          <SafeAreaProvider initialMetrics={initialWindowMetrics}>
            <GestureHandlerRootView style={{ flex: 1 }}>
              <StatusBar style='dark' />
              <MainNavigation />
              <OfflineBanner />
              <Toaster />
            </GestureHandlerRootView>
          </SafeAreaProvider>
        </KeyboardProvider>
      </I18nProvider>
    </QueryClientProvider>
  )
}
