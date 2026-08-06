import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import type { User, UserRole } from '../../types';
import { MOCK_USER } from '../../mocks/userData';
import { MOCK_BARBER_USER } from '../../mocks/barberData';

export type SocialProvider = 'Google' | 'Apple' | 'Facebook';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  login: (provider: SocialProvider) => void;
  logout: () => void;
  /** Mock role switching so the barber console can be demoed. */
  switchRole: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_KEY = 'kurle.mockAuth';

function userForRole(role: UserRole): User {
  return role === 'BARBER' ? MOCK_BARBER_USER : MOCK_USER;
}

function readStoredUser(): User | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  // Legacy sessions stored the literal string '1' (client-only).
  if (raw === '1') return MOCK_USER;
  try {
    const parsed = JSON.parse(raw) as { role?: UserRole };
    return userForRole(parsed.role ?? 'CLIENT');
  } catch {
    return MOCK_USER;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(readStoredUser);

  const login = useCallback((_provider: SocialProvider) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ role: 'CLIENT' }));
    setUser(MOCK_USER);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  const switchRole = useCallback((role: UserRole) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ role }));
    setUser(userForRole(role));
  }, []);

  const value = useMemo(
    () => ({ user, isAuthenticated: user !== null, login, logout, switchRole }),
    [user, login, logout, switchRole],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
