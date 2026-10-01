import type { UserResponse } from '../../../types/auth';

/**
 * Loads the account behind the current session cookie.
 *
 * A signed-out visitor is a normal state rather than a failure, so a 401 resolves to null instead
 * of throwing; only unexpected responses surface as errors.
 */
export async function fetchCurrentUser(): Promise<UserResponse | null> {
  const response = await fetch('/api/auth/me', { credentials: 'include' });

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error('Unable to load your session.');
  }

  return (await response.json()) as UserResponse;
}

export async function logout(): Promise<void> {
  const response = await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });

  // 401 means the session had already ended, which is the outcome the caller asked for.
  if (!response.ok && response.status !== 401) {
    throw new Error('Unable to sign you out.');
  }
}
