import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { User } from '../../types'
import { MOCK_USER } from '../../mocks/userData'

export type SocialProvider = 'Google' | 'Apple' | 'Facebook'

interface AuthContextValue {
  user: User | null
  isAuthenticated: boolean
  login: (provider: SocialProvider) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

const STORAGE_KEY = 'kurle.mockAuth'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() =>
    localStorage.getItem(STORAGE_KEY) ? MOCK_USER : null,
  )

  const login = useCallback((_provider: SocialProvider) => {
    localStorage.setItem(STORAGE_KEY, '1')
    setUser(MOCK_USER)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, isAuthenticated: user !== null, login, logout }),
    [user, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
