import { Platform } from 'react-native'

import Constants from 'expo-constants'

const API_PORT = 3000

/**
 * Where the Expense Tracker API lives.
 *
 * 1. `EXPO_PUBLIC_API_URL` wins when set (see `.env.example`).
 * 2. In development, reuse the host Metro is served from, so a physical device on the
 *    same Wi-Fi reaches the API on the developer's machine without any config.
 * 3. Otherwise fall back to the simulator / emulator loopback address.
 */
function resolveBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL
  if (fromEnv) {
    return fromEnv.replace(/\/+$/, '')
  }

  const metroHost = Constants.expoConfig?.hostUri?.split(':')[0]
  if (
    __DEV__ &&
    metroHost &&
    metroHost !== 'localhost' &&
    metroHost !== '127.0.0.1'
  ) {
    return `http://${metroHost}:${API_PORT}`
  }

  // Android emulators reach the host machine through 10.0.2.2.
  const loopback = Platform.OS === 'android' ? '10.0.2.2' : 'localhost'
  return `http://${loopback}:${API_PORT}`
}

export const API_CONFIG = {
  baseURL: resolveBaseUrl(),
  timeoutMs: 15_000
} as const
