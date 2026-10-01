import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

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

  // The login and signup forms stay usable while the startup probe is in flight, so its reply can
  // arrive after a newer sign-in. Every state change takes a ticket, and a result applies only
  // while its ticket is still the latest; otherwise a stale 401 would sign the user straight out.
  const generationRef = useRef(0);

  const refresh = useCallback(async () => {
    const generation = ++generationRef.current;

    try {
      const currentUser = await fetchCurrentUser();

      if (generation !== generationRef.current) {
        return;
      }

      setUser(currentUser);
      setStatus(currentUser ? 'authenticated' : 'anonymous');
    } catch {
      // A failed probe must not strand the app on the loading state.
      if (generation !== generationRef.current) {
        return;
      }

      setUser(null);
      setStatus('anonymous');
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const signIn = useCallback((nextUser: UserResponse) => {
    generationRef.current += 1;
    setUser(nextUser);
    setStatus('authenticated');
  }, []);

  const signOut = useCallback(async () => {
    const generation = ++generationRef.current;

    try {
      await logoutRequest();
    } finally {
      // Clear locally even if the request failed, so the UI never claims a session the user ended.
      if (generation === generationRef.current) {
        setUser(null);
        setStatus('anonymous');
      }
    }
  }, []);

  const value = useMemo(
    () => ({ status, user, signIn, signOut, refresh }),
    [status, user, signIn, signOut, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
