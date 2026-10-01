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
  await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
}
