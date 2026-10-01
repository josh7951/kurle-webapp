import { createContext } from 'react';

import type { UserResponse } from '../../../types/auth';

/**
 * `anonymous` means the server confirmed there is no session. A probe that fails for any other
 * reason resolves to `unavailable` instead: it says nothing about the cookie, and treating it as a
 * sign-out would bounce a perfectly valid session to the login screen.
 */
export type AuthStatus = 'loading' | 'authenticated' | 'anonymous' | 'unavailable';

export type AuthContextValue = {
  status: AuthStatus;
  user: UserResponse | null;
  signIn: (user: UserResponse) => void;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);
