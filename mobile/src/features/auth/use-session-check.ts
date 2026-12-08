import { useEffect } from 'react'

import { updateUser } from 'store/use-auth.store'
import { fetchMe } from './api'

/**
 * The saved session is trusted on start-up (so the app opens instantly and works
 * with a flaky network). Once signed in we confirm it with the API: a 401 signs the
 * user out through the API client; a network error simply keeps the cached session.
 */
export function useSessionCheck() {
  useEffect(() => {
    fetchMe()
      .then(updateUser)
      .catch(() => {
        // handled by the API client (401 => sign out); otherwise stay signed in
      })
  }, [])
}
