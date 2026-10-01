import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { UserResponse } from '../../../types/auth';

import { AuthContext, type AuthStatus } from './AuthContext';
import { fetchCurrentUser, logout as logoutRequest } from './sessionApi';

/**
 * Holds the signed-in user for the whole app and restores the session on startup.
 *
 * The session itself lives in an HttpOnly cookie the browser attaches automatically, so this only
 * mirrors who that cookie resolves to; it never holds a credential.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<UserResponse | null>(null);

  const refresh = useCallback(async () => {
    try {
      const currentUser = await fetchCurrentUser();
      setUser(currentUser);
      setStatus(currentUser ? 'authenticated' : 'anonymous');
    } catch {
      // A failed probe must not strand the app on the loading state.
      setUser(null);
      setStatus('anonymous');
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const signIn = useCallback((nextUser: UserResponse) => {
    setUser(nextUser);
    setStatus('authenticated');
  }, []);

  const signOut = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      // Clear locally even if the request failed, so the UI never claims a session the user ended.
      setUser(null);
      setStatus('anonymous');
    }
  }, []);

  const value = useMemo(
    () => ({ status, user, signIn, signOut, refresh }),
    [status, user, signIn, signOut, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
