import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import type { UserResponse } from '../../../types/auth';

import { AuthContext, type AuthContextValue, type AuthStatus } from './AuthContext';
import { RequireAuth } from './RequireAuth';
import { RequireRole } from './RequireRole';
import { RoleHomeRedirect } from './RoleHomeRedirect';
import { homePathForRole, normalizeRole } from './roleRoutes';

function makeUser(role: UserResponse['role']): UserResponse {
  return {
    id: '11111111-1111-1111-1111-111111111111',
    email: 'user@example.com',
    fullName: 'Test User',
    role,
    isEmailVerified: true,
    createdAt: '2026-01-01T00:00:00Z',
  };
}

function renderWithSession(
  status: AuthStatus,
  user: UserResponse | null,
  initialPath: string,
  children: ReactNode,
) {
  const value: AuthContextValue = {
    status,
    user,
    signIn: vi.fn(),
    signOut: vi.fn(),
    refresh: vi.fn(),
  };

  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    </MemoryRouter>,
  );
}

const protectedRoutes = (
  <Routes>
    <Route element={<RequireAuth />}>
      <Route path="/home" element={<RoleHomeRedirect />} />
      <Route element={<RequireRole allow={['client']} />}>
        <Route path="/client" element={<p>Client home</p>} />
      </Route>
      <Route element={<RequireRole allow={['stylist']} />}>
        <Route path="/stylist" element={<p>Stylist home</p>} />
      </Route>
    </Route>
    <Route path="/login" element={<p>Login page</p>} />
  </Routes>
);

describe('normalizeRole', () => {
  it('maps the enum ordinals the API sends by default', () => {
    expect(normalizeRole(0)).toBe('client');
    expect(normalizeRole(1)).toBe('stylist');
    expect(normalizeRole(2)).toBe('admin');
  });

  it('maps the enum names regardless of casing', () => {
    expect(normalizeRole('Client')).toBe('client');
    expect(normalizeRole('STYLIST')).toBe('stylist');
    expect(normalizeRole(' admin ')).toBe('admin');
  });

  it('falls back to the least privileged role for anything unrecognized', () => {
    expect(normalizeRole(99)).toBe('client');
    expect(normalizeRole('superuser')).toBe('client');
  });

  it('routes each role to its own home', () => {
    expect(homePathForRole('client')).toBe('/client');
    expect(homePathForRole('stylist')).toBe('/stylist');
    expect(homePathForRole('admin')).toBe('/admin');
  });
});

describe('RequireAuth', () => {
  it('renders neither the page nor the login redirect while the session is loading', () => {
    renderWithSession('loading', null, '/client', protectedRoutes);

    expect(screen.queryByText('Client home')).not.toBeInTheDocument();
    expect(screen.queryByText('Login page')).not.toBeInTheDocument();
  });

  it('redirects to login once the session is known to be absent', () => {
    renderWithSession('anonymous', null, '/client', protectedRoutes);

    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('offers a retry instead of the login page when the session could not be read', () => {
    renderWithSession('unavailable', null, '/client', protectedRoutes);

    // A failed probe is not a sign-out; redirecting here would discard a valid cookie.
    expect(screen.queryByText('Login page')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('renders the page for a signed-in user', () => {
    renderWithSession('authenticated', makeUser(0), '/client', protectedRoutes);

    expect(screen.getByText('Client home')).toBeInTheDocument();
  });
});

describe('RequireRole', () => {
  it('sends a client who visits the stylist route back to their own home', () => {
    renderWithSession('authenticated', makeUser(0), '/stylist', protectedRoutes);

    expect(screen.getByText('Client home')).toBeInTheDocument();
  });

  it('sends a stylist who visits the client route back to their own home', () => {
    renderWithSession('authenticated', makeUser(1), '/client', protectedRoutes);

    expect(screen.getByText('Stylist home')).toBeInTheDocument();
  });
});

describe('RoleHomeRedirect', () => {
  it('resolves /home to the signed-in role', () => {
    renderWithSession('authenticated', makeUser(1), '/home', protectedRoutes);

    expect(screen.getByText('Stylist home')).toBeInTheDocument();
  });
});
