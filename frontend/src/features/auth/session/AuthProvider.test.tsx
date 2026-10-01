import { act, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { UserResponse } from '../../../types/auth';

import { AuthProvider } from './AuthProvider';
import { useAuth } from './useAuth';

const fetchCurrentUser = vi.hoisted(() => vi.fn());
const logout = vi.hoisted(() => vi.fn());

vi.mock('./sessionApi', () => ({ fetchCurrentUser, logout }));

const USER: UserResponse = {
  id: '11111111-1111-1111-1111-111111111111',
  email: 'client@example.com',
  fullName: 'Jane Doe',
  role: 0,
  isEmailVerified: true,
  createdAt: '2026-01-01T00:00:00Z',
};

let auth: ReturnType<typeof useAuth>;

function Probe() {
  auth = useAuth();
  return <p data-testid="status">{auth.status}</p>;
}

function renderProvider() {
  return render(
    <AuthProvider>
      <Probe />
    </AuthProvider>,
  );
}

/** Lets a test resolve the in-flight `/me` request at a chosen moment. */
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
}

describe('AuthProvider startup race', () => {
  it('ignores a startup probe that resolves after the user signs in', async () => {
    const probe = deferred<UserResponse | null>();
    fetchCurrentUser.mockReturnValue(probe.promise);

    renderProvider();
    expect(screen.getByTestId('status')).toHaveTextContent('loading');

    // The login form stays usable while the probe is pending.
    act(() => auth.signIn(USER));
    expect(screen.getByTestId('status')).toHaveTextContent('authenticated');

    // The probe was issued before the cookie existed, so it reports no session.
    await act(async () => {
      probe.resolve(null);
      await probe.promise;
    });

    expect(screen.getByTestId('status')).toHaveTextContent('authenticated');
    expect(auth.user).toEqual(USER);
  });

  it('ignores a startup probe that rejects after the user signs in', async () => {
    const probe = deferred<UserResponse | null>();
    fetchCurrentUser.mockReturnValue(probe.promise);

    renderProvider();

    act(() => auth.signIn(USER));

    await act(async () => {
      probe.reject(new Error('network'));
      await probe.promise.catch(() => undefined);
    });

    expect(screen.getByTestId('status')).toHaveTextContent('authenticated');
  });

  it('ignores a logout response that arrives after a newer sign-in', async () => {
    fetchCurrentUser.mockResolvedValue(null);
    const pendingLogout = deferred<void>();
    logout.mockReturnValue(pendingLogout.promise);

    renderProvider();
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('anonymous'));

    act(() => {
      void auth.signOut();
    });
    act(() => auth.signIn(USER));

    await act(async () => {
      pendingLogout.resolve();
      await pendingLogout.promise;
    });

    expect(screen.getByTestId('status')).toHaveTextContent('authenticated');
  });

  it('still applies the newest probe when no sign-in intervenes', async () => {
    fetchCurrentUser.mockResolvedValue(USER);

    renderProvider();

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'));
    expect(auth.user).toEqual(USER);
  });
});

describe('AuthProvider transient failures', () => {
  it('reports an unreadable session as unavailable rather than signed out', async () => {
    fetchCurrentUser.mockRejectedValue(new Error('network'));

    renderProvider();

    // `fetchCurrentUser` returns null for a real 401, so a throw says nothing about the cookie.
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('unavailable'));
    expect(auth.user).toBeNull();
  });

  it('keeps a signed-in user signed in when a later refresh fails', async () => {
    fetchCurrentUser.mockResolvedValueOnce(USER);

    renderProvider();
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'));

    fetchCurrentUser.mockRejectedValueOnce(new Error('503'));
    await act(async () => {
      await auth.refresh();
    });

    expect(screen.getByTestId('status')).toHaveTextContent('authenticated');
    expect(auth.user).toEqual(USER);
  });

  it('recovers once a retried probe succeeds', async () => {
    fetchCurrentUser.mockRejectedValueOnce(new Error('network'));

    renderProvider();
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('unavailable'));

    fetchCurrentUser.mockResolvedValueOnce(USER);
    await act(async () => {
      await auth.refresh();
    });

    expect(screen.getByTestId('status')).toHaveTextContent('authenticated');
  });

  it('does not claim a sign-out the server never performed', async () => {
    fetchCurrentUser.mockResolvedValue(USER);
    logout.mockRejectedValue(new Error('500'));

    renderProvider();
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'));

    // The cookie is HttpOnly, so only the server can end the session; the UI must not pretend.
    await expect(auth.signOut()).rejects.toThrow();

    expect(screen.getByTestId('status')).toHaveTextContent('authenticated');
    expect(auth.user).toEqual(USER);
  });
});
