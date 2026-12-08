import * as SecureStore from 'expo-secure-store'
import { configureApiAuth } from 'shared/utils/api'
import { queryClient } from 'shared/utils/query-client'
import { create } from 'zustand'

export type User = {
  id: string
  email: string
  name: string
  createdAt: string
}

export type AuthStatus = 'restoring' | 'signedOut' | 'signedIn'

type AuthState = {
  status: AuthStatus
  token: string | null
  user: User | null
}

// The session lives in the Keychain (iOS) / Keystore-backed storage (Android),
// never in plain AsyncStorage/MMKV.
const SESSION_KEY = 'expense-tracker.session'

const useAuthStore = create<AuthState>()(() => ({
  status: 'restoring',
  token: null,
  user: null
}))

async function persistSession(session: { token: string; user: User } | null) {
  try {
    if (session) {
      await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session))
    } else {
      await SecureStore.deleteItemAsync(SESSION_KEY)
    }
  } catch (error) {
    console.warn('[auth] could not persist session', error)
  }
}

export async function signIn(token: string, user: User) {
  useAuthStore.setState({ status: 'signedIn', token, user })
  await persistSession({ token, user })
}

export async function signOut() {
  useAuthStore.setState({ status: 'signedOut', token: null, user: null })
  queryClient.clear()
  await persistSession(null)
}

export function updateUser(user: User) {
  const { token } = useAuthStore.getState()
  useAuthStore.setState({ user })
  if (token) {
    persistSession({ token, user })
  }
}

/** Reads the saved session on app start. Validation against the API happens in `useSessionCheck`. */
export async function restoreSession() {
  try {
    const raw = await SecureStore.getItemAsync(SESSION_KEY)
    const session = raw
      ? (JSON.parse(raw) as { token: string; user: User })
      : null
    if (session?.token && session.user) {
      useAuthStore.setState({ status: 'signedIn', ...session })
      return
    }
  } catch (error) {
    console.warn('[auth] could not restore session', error)
  }
  useAuthStore.setState({ status: 'signedOut', token: null, user: null })
}

configureApiAuth({
  getToken: () => useAuthStore.getState().token,
  onUnauthorized: () => {
    signOut()
  }
})

export const useAuthStatus = () => useAuthStore((s) => s.status)
export const useCurrentUser = () => useAuthStore((s) => s.user)
