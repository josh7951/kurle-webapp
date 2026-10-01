import { createContext } from 'react';

import type { UserResponse } from '../../../types/auth';

/**
 * Three states, not a boolean: until `/api/auth/me` resolves, "signed in" is unknown. Collapsing
 * `loading` into `anonymous` would bounce every refresh on a protected page to the login screen.
 */
export type AuthStatus = 'loading' | 'authenticated' | 'anonymous';

export type AuthContextValue = {
  status: AuthStatus;
  user: UserResponse | null;
  signIn: (user: UserResponse) => void;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);
