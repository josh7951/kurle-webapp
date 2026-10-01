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
      if (generation !== generationRef.current) {
        return;
      }

      // `fetchCurrentUser` reserves null for a real 401, so reaching here means the session is
      // unknown rather than absent. Keep whoever is already loaded and let the UI offer a retry.
      setStatus((current) => (current === 'authenticated' ? current : 'unavailable'));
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

    // Only the server can clear an HttpOnly cookie, so clearing locally after a failed request
    // would claim a sign-out that never happened and a reload would restore the session.
    await logoutRequest();

    if (generation === generationRef.current) {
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
