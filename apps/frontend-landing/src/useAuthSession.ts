import { useCallback, useEffect, useState } from 'react'

import { authError, clearSession, getProfile, getToken, logout, type User } from './userApi'

export function useAuthSession() {
  const [token, setToken] = useState(getToken)
  const [user, setUser] = useState<User | null>(null)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  useEffect(() => {
    let controller: AbortController | undefined

    async function restoreSession() {
      controller?.abort()
      const savedToken = getToken()

      if (savedToken !== token) {
        setUser(null)
        setToken(savedToken)
        setError('')
        return
      }

      if (!savedToken) {
        return
      }

      const request = new AbortController()
      controller = request

      try {
        const profile = await getProfile({ token: savedToken, signal: request.signal })

        if (!request.signal.aborted && savedToken === getToken()) {
          setError('')
          setUser(profile)
        }
      } catch (error) {
        if (request.signal.aborted) {
          return
        }

        if (error instanceof Response && error.status === 401) {
          setUser(null)
          clearSession(savedToken)
          setToken(null)
          return
        }

        setError(authError(error))
      }
    }

    if (!user) {
      void restoreSession()
    }

    function handlePageShow(event: PageTransitionEvent) {
      if (event.persisted) {
        void restoreSession()
      }
    }

    window.addEventListener('pageshow', handlePageShow)
    window.addEventListener('focus', restoreSession)
    window.addEventListener('storage', restoreSession)

    return () => {
      controller?.abort()
      window.removeEventListener('pageshow', handlePageShow)
      window.removeEventListener('focus', restoreSession)
      window.removeEventListener('storage', restoreSession)
    }
  }, [token, user])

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
    setUser(user)
    setToken(token)
    setError('')
  }

  return { token, user, error, pending, signIn, signOut, handleLogout }
}
