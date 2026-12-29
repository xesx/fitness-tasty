import { useCallback, useEffect, useState } from 'react'

import {
  authError,
  cacheProfile,
  clearProfileCache,
  clearSession,
  getProfile,
  getProfileVersion,
  getToken,
  invalidateProfile,
  logout,
  readProfile,
  type User,
} from './userApi'

export function useAuthSession() {
  const [token, setToken] = useState(getToken)
  const [user, setUser] = useState(() => readProfile(token))
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    let loading = false
    let version = getProfileVersion()

    async function restoreSession() {
      if (signal.aborted) {
        return
      }

      const savedToken = getToken()

      if (savedToken !== token) {
        clearProfileCache()
        setUser(readProfile(savedToken))
        setToken(savedToken)
        setError('')
        return
      }

      if (!savedToken || loading) {
        return
      }

      loading = true
      version = getProfileVersion()

      try {
        const profile = await getProfile({ token: savedToken, signal })

        if (!signal.aborted && savedToken === getToken()) {
          if (version !== getProfileVersion()) {
            queueMicrotask(restoreSession)
            return
          }

          cacheProfile({ token: savedToken, user: profile })
          setError('')
          setUser(profile)
        }
      } catch (error) {
        if (signal.aborted || savedToken !== getToken()) {
          return
        }

        if (error instanceof Response && error.status === 401) {
          setUser(null)
          clearSession(savedToken)
          setToken(null)
          return
        }

        setError(authError(error))
      } finally {
        loading = false
      }
    }

    if (!user && !error) {
      queueMicrotask(restoreSession)
    }

    function syncSession() {
      if (getToken() !== token || getProfileVersion() !== version || (!user && error)) {
        void restoreSession()
      }
    }

    window.addEventListener('pageshow', syncSession)
    window.addEventListener('focus', syncSession)
    window.addEventListener('storage', syncSession)

    return () => {
      controller.abort()
      window.removeEventListener('pageshow', syncSession)
      window.removeEventListener('focus', syncSession)
      window.removeEventListener('storage', syncSession)
    }
  }, [token, user, error])

  const signOut = useCallback(() => {
    if (token) {
      clearSession(token)
    }

    setToken(null)
    setUser(null)
    setError('')
  }, [token])

  async function handleLogout() {
    if (!token) {
      return
    }

    setPending(true)
    setError('')

    try {
      const response = await logout(token)

      if (response.ok) {
        signOut()
      }
    } catch (error) {
      if (error instanceof Response && error.status === 401) {
        signOut()
      } else {
        setError(authError(error))
      }
    } finally {
      setPending(false)
    }
  }

  function signIn({ user, token }: { user: User; token: string }) {
    invalidateProfile()
    cacheProfile({ token, user })
    setUser(user)
    setToken(token)
    setError('')
  }

  return { token, user, error, pending, signIn, signOut, handleLogout }
}
